import { json, errorJson, readJson, isResponse } from "../http";
import { getDb, queryOne } from "../db";
import {
  fetchDoctors,
  fetchDoctor,
  fetchServices,
  fetchService,
  fetchFaqs,
  fetchFaq,
  fetchClinicInfo,
  fetchClinicHours,
  fetchAdminStats,
  fetchAppointmentsPage,
} from "../content";
import { asString, asBool, asInt } from "../http";
import { requireLoopback } from "../guards";

export async function handleGetOverview(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const stats = await fetchAdminStats();
  const doctors = await fetchDoctors();
  const services = await fetchServices();
  const faqs = await fetchFaqs();
  const clinicInfo = await fetchClinicInfo();
  const clinicHours = await fetchClinicHours();

  return json({
    stats,
    doctorCount: doctors.length,
    activeDoctorCount: doctors.filter((d) => d.active).length,
    serviceCount: services.length,
    activeServiceCount: services.filter((s) => s.active).length,
    faqCount: faqs.length,
    clinic: clinicInfo,
    hours: clinicHours,
    doctors,
    services,
    faqs,
  });
}

export async function handleGetAppointments(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const url = new URL(request.url);
  return json(fetchAppointmentsPage({
    page: asInt(url.searchParams.get("page"), 1),
    limit: asInt(url.searchParams.get("limit"), 20),
    status: url.searchParams.get("status") ?? undefined,
    doctorId: url.searchParams.get("doctorId") ?? undefined,
  }));
}

export async function handleGetAppointmentDetail(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const reference = request.url.split("/api/admin/appointments/")[1].split("?")[0] ?? "";
  const database = getDb();

  const row = queryOne("SELECT * FROM appointments WHERE reference = ?", [reference]) as any;

  if (!row) return errorJson("Appointment not found.", 404);

  const doctor = await fetchDoctor(row.doctor_id);
  const service = row.service_id ? await fetchService(row.service_id) : null;

  return json({
    reference: row.reference,
    doctor: {
      id: doctor?.id,
      name_en: doctor?.name_en,
      name_hi: doctor?.name_hi,
      specialty: doctor?.specialty,
    },
    service: service
      ? {
          id: service.id,
          name_en: service.name_en,
          name_hi: service.name_hi,
          price_en: service.price_en,
          price_hi: service.price_hi,
          duration_minutes: service.duration_minutes,
        }
      : null,
    patient_name: row.patient_name,
    patient_phone: row.patient_phone,
    patient_email: row.patient_email,
    date: row.date,
    time: row.time,
    status: row.status,
    admin_note: row.admin_note,
    created_at: row.created_at,
    updated_at: row.updated_at,
  });
}

export async function handlePostConfirm(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const reference = request.url.split("/api/admin/appointments/")[1].split("/")[0] ?? "";
  const body = await readJson(request);
  if (isResponse(body)) return body;

  const validStatuses = ["requested", "confirmed", "rejected", "cancelled", "completed"];
  if (!validStatuses.includes(body.status as string)) {
    return errorJson("Invalid status.", 400);
  }

  queryOne(
    "UPDATE appointments SET status = ?, admin_note = ?, updated_at = datetime('now') WHERE reference = ?",
    [body.status as string, body.adminNote as string | "", reference]
  );

  queryOne(
    "INSERT INTO appointment_events (appointment_reference, event_type, event_detail) VALUES (?, 'status_changed', ?)",
    [reference, "Status updated to " + (body.status as string) + " via admin API"]
  );

  return json({ reference, status: body.status });
}

export async function handlePostReject(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const reference = request.url.split("/api/admin/appointments/")[1].split("/")[0] ?? "";
  const body = await readJson(request);
  if (isResponse(body)) return body;

  queryOne(
    "UPDATE appointments SET status = 'rejected', admin_note = ?, updated_at = datetime('now') WHERE reference = ?",
    [body.adminNote as string | "", reference]
  );

  queryOne(
    "INSERT INTO appointment_events (appointment_reference, event_type, event_detail) VALUES (?, 'status_rejected', 'Appointment rejected via admin API')",
    [reference]
  );

  return json({ reference, status: "rejected" });
}

export async function handlePostReschedule(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const reference = request.url.split("/api/admin/appointments/")[1].split("/")[0] ?? "";
  const body = await readJson(request);
  if (isResponse(body)) return body;

  const newDate = asString(body.newDate);
  const newTime = asString(body.newTime);

  if (!newDate || !newTime) {
    return errorJson("newDate and newTime are required.", 400);
  }

  const conflict = queryOne(
    "SELECT COUNT(*) AS count FROM appointments WHERE doctor_id = ? AND date = ? AND time = ? AND status IN ('requested', 'confirmed') AND id != (SELECT id FROM appointments WHERE reference = ?)",
    [body.doctorId, newDate, newTime, reference]
  ) as any;

  if (conflict?.count && conflict.count > 0) {
    return errorJson("New time slot is already booked for this doctor.", 409);
  }

  queryOne(
    "UPDATE appointments SET date = ?, time = ?, updated_at = datetime('now') WHERE reference = ?",
    [newDate, newTime, reference]
  );

  queryOne(
    "INSERT INTO appointment_events (appointment_reference, event_type, event_detail) VALUES (?, 'rescheduled', ?)",
    [reference, "Appointment rescheduled to " + newDate + " at " + newTime + " via admin API"]
  );

  return json({ reference, date: newDate, time: newTime });
}

export async function handleGetDoctors(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  return json(await fetchDoctors());
}

export async function handlePostDoctor(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const body = await readJson(request);
  if (isResponse(body)) return body;
  const database = getDb();

  const id = asString(body.id);
  const name_en = asString(body.name_en);
  const name_hi = asString(body.name_hi);
  const specialty = asString(body.specialty);
  const photo_path = asString(body.photo_path ?? "");
  const bio_en = asString(body.bio_en ?? "");
  const bio_hi = asString(body.bio_hi ?? "");
  const active = asBool(body.active ?? true);

  if (!id || !name_en || !specialty) {
    return errorJson("Missing required fields: id, name_en, specialty.", 400);
  }

  const exists = queryOne("SELECT COUNT(*) AS count FROM doctors WHERE id = ?", [id]) as any;

  if ((exists?.count ?? 0) === 0) {
    queryOne(
      "INSERT INTO doctors (id, name_en, name_hi, specialty, photo_path, bio_en, bio_hi, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))",
      [id, name_en, name_hi, specialty, photo_path, bio_en, bio_hi, active ? 1 : 0]
    );
  } else {
    queryOne(
      "UPDATE doctors SET name_en = ?, name_hi = ?, specialty = ?, photo_path = ?, bio_en = ?, bio_hi = ?, active = ?, updated_at = datetime('now') WHERE id = ?",
      [name_en, name_hi, specialty, photo_path, bio_en, bio_hi, active ? 1 : 0, id]
    );
  }

  return json({ id, name_en, active });
}

export async function handleDeleteDoctor(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const id = request.url.split("/api/admin/doctors/")[1].split("?")[0] ?? "";
  const database = getDb();

  const hasAppointments = queryOne(
    "SELECT COUNT(*) AS count FROM appointments WHERE doctor_id = ? AND status IN ('requested', 'confirmed')",
    [id]
  ) as any;

  if ((hasAppointments?.count ?? 0) > 0) {
    return errorJson(
      "Cannot deactivate doctor with existing active appointments. Please cancel or reschedule appointments first.",
      409
    );
  }

  queryOne(
    "UPDATE doctors SET active = 0, updated_at = datetime('now') WHERE id = ?",
    [id]
  );

  return json({ id, active: false });
}

export async function handleGetServices(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  return json(await fetchServices());
}

export async function handlePostService(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const body = await readJson(request);
  if (isResponse(body)) return body;
  const database = getDb();

  const id = asString(body.id);
  const name_en = asString(body.name_en);
  const name_hi = asString(body.name_hi);
  const description_en = asString(body.description_en ?? "");
  const description_hi = asString(body.description_hi ?? "");
  const price_en = asString(body.price_en ?? "");
  const price_hi = asString(body.price_hi ?? "");
  const duration_minutes = asInt(body.duration_minutes, 30);
  const active = asBool(body.active ?? true);

  if (!id || !name_en) {
    return errorJson("Missing required fields: id, name_en.", 400);
  }

  const exists = queryOne("SELECT COUNT(*) AS count FROM services WHERE id = ?", [id]) as any;

  if ((exists?.count ?? 0) === 0) {
    queryOne(
      "INSERT INTO services (id, name_en, name_hi, description_en, description_hi, price_en, price_hi, duration_minutes, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))",
      [id, name_en, name_hi, description_en, description_hi, price_en, price_hi, duration_minutes, active ? 1 : 0]
    );
  } else {
    queryOne(
      "UPDATE services SET name_en = ?, name_hi = ?, description_en = ?, description_hi = ?, price_en = ?, price_hi = ?, duration_minutes = ?, active = ?, updated_at = datetime('now') WHERE id = ?",
      [name_en, name_hi, description_en, description_hi, price_en, price_hi, duration_minutes, active ? 1 : 0, id]
    );
  }

  return json({ id, name_en, active });
}

export async function handleGetFaqs(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  return json(await fetchFaqs());
}

export async function handlePostFaq(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const body = await readJson(request);
  if (isResponse(body)) return body;
  const database = getDb();

  const id = asString(body.id);
  const question_en = asString(body.question_en);
  const question_hi = asString(body.question_hi ?? "");
  const answer_en = asString(body.answer_en);
  const answer_hi = asString(body.answer_hi ?? "");
  const order_index = asInt(body.order_index, 0);
  const active = asBool(body.active ?? true);

  if (!id || !question_en || !answer_en) {
    return errorJson("Missing required fields: id, question_en, answer_en.", 400);
  }

  const exists = queryOne("SELECT COUNT(*) AS count FROM faqs WHERE id = ?", [id]) as any;

  if ((exists?.count ?? 0) === 0) {
    queryOne(
      "INSERT INTO faqs (id, question_en, question_hi, answer_en, answer_hi, order_index, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))",
      [id, question_en, question_hi, answer_en, answer_hi, order_index, active ? 1 : 0]
    );
  } else {
    queryOne(
      "UPDATE faqs SET question_en = ?, question_hi = ?, answer_en = ?, answer_hi = ?, order_index = ?, active = ?, updated_at = datetime('now') WHERE id = ?",
      [question_en, question_hi, answer_en, answer_hi, order_index, active ? 1 : 0, id]
    );
  }

  return json({ id, question_en, active });
}

export async function handleGetSettings(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const database = getDb();
  const rows = database.query("SELECT key, value_en, value_hi FROM settings").all() as any[];

  const result: Record<string, { value_en: string; value_hi: string }> = {};
  for (const row of rows) {
    result[row.key] = {
      value_en: row.value_en ?? "",
      value_hi: row.value_hi ?? "",
    };
  }

  return json(result);
}

export async function handlePostSettings(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const body = await readJson(request);
  if (isResponse(body)) return body;
  const database = getDb();

  for (const [key, value] of Object.entries(body)) {
    const settingsKey = asString(key);
    const value_en = asString((value as any).value_en ?? value ?? "");
    const value_hi = asString((value as any).value_hi ?? "");

    const exists = queryOne("SELECT COUNT(*) AS count FROM settings WHERE key = ?", [settingsKey]) as any;

    if ((exists?.count ?? 0) === 0) {
      queryOne(
        "INSERT INTO settings (key, value_en, value_hi, updated_at) VALUES (?, ?, ?, datetime('now'))",
        [settingsKey, value_en, value_hi]
      );
    } else {
      queryOne(
        "UPDATE settings SET value_en = ?, value_hi = ?, updated_at = datetime('now') WHERE key = ?",
        [value_en, value_hi, settingsKey]
      );
    }
  }

  return json({ success: true });
}

export async function handleGetNotifications(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const database = getDb();
  const rows = database.query("SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50").all() as any[];

  return json(rows);
}

export async function handlePostNotificationRead(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const id = request.url.split("/").pop();
  const database = getDb();

  queryOne("UPDATE notifications SET read = 1 WHERE id = ?", [Number(id)]);

  return json({ id, read: true });
}

export async function handlePut(request: Request): Promise<Response> {
  return errorJson("Not implemented.", 501);
}

export async function handlePostOverview(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  return handleGetOverview(request);
}

export async function handlePostAppointments(request: Request): Promise<Response> {
  if (!requireLoopback(request)) {
    return errorJson("Admin access restricted to loopback/LAN.", 403);
  }
  const url = new URL(request.url);
  return json(fetchAppointmentsPage({
    page: asInt(url.searchParams.get("page"), 1),
    limit: asInt(url.searchParams.get("limit"), 20),
    status: url.searchParams.get("status") ?? undefined,
    doctorId: url.searchParams.get("doctorId") ?? undefined,
  }));
}

export async function handleGet(request: Request): Promise<Response> {
  return handleAdminGet(request);
}

export async function handleAdminGet(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/admin/overview") return await handleGetOverview(request);
  if (path === "/api/admin/appointments") return await handleGetAppointments(request);
  if (path.startsWith("/api/admin/appointments/")) {
    const ref = path.split("/api/admin/appointments/")[1];
    return await handleGetAppointmentDetail(request);
  }
  if (path === "/api/admin/doctors") return await handleGetDoctors(request);
  if (path === "/api/admin/services") return await handleGetServices(request);
  if (path === "/api/admin/faqs") return await handleGetFaqs(request);
  if (path === "/api/admin/settings") return await handleGetSettings(request);
  if (path === "/api/admin/notifications") return await handleGetNotifications(request);

  return errorJson("Not found.", 404);
}

export async function handlePost(request: Request): Promise<Response> {
  return handleAdminPost(request);
}

export async function handleAdminPost(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/admin/overview") return await handlePostOverview(request);
  if (path === "/api/admin/appointments") return await handlePostAppointments(request);
  if (path === "/api/admin/appointments/confirm") return await handlePostConfirm(request);
  if (path === "/api/admin/appointments/reject") return await handlePostReject(request);
  if (path === "/api/admin/appointments/reschedule") return await handlePostReschedule(request);
  if (path === "/api/admin/doctors") return await handlePostDoctor(request);
  if (path === "/api/admin/services") return await handlePostService(request);
  if (path === "/api/admin/faqs") return await handlePostFaq(request);
  if (path === "/api/admin/settings") return await handlePostSettings(request);
  if (path === "/api/admin/notifications/read") return await handlePostNotificationRead(request);

  return errorJson("Not found.", 404);
}

export async function handleAdminPut(request: Request): Promise<Response> {
  return errorJson("Not implemented.", 501);
}

export async function handleAdminDelete(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path.startsWith("/api/admin/doctors/")) {
    const id = path.split("/api/admin/doctors/")[1];
    return await handleDeleteDoctor(request);
  }

  return errorJson("Not found.", 404);
}