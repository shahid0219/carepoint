import { json, errorJson, readJson, asString, asBool, asInt, asMultiline, asLines, isResponse } from "../http";
import { getDb, exec, queryOne, queryMany } from "../db";
import { isSameOriginRequest, requireLoopback } from "../guards";
import {
  fetchPublicAppointment,
  fetchDoctors,
  fetchDoctor,
  fetchServices,
  fetchService,
  fetchFaqs,
  fetchFaq,
  fetchAdminStats,
  fetchAvailability,
} from "../content";

export async function handleGet(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  // /api - welcome
  if (path === "/") {
    return json({ message: "CarePoint Dental Clinic API" });
  }

  // /api/appointments - list appointments with pagination
  // The list carries patient contact details, so it stays admin-only.
  if (path === "/api/appointments") {
    if (!requireLoopback(request)) {
      return errorJson("Not found.", 404);
    }

    const db = getDb();
    const page = asInt(url.searchParams.get("page") ?? "1");
    const pageSize = asInt(url.searchParams.get("pageSize") ?? "10");
    const doctorId = url.searchParams.get("doctorId");
    const status = url.searchParams.get("status");

    const where: string[] = [];
    const params: unknown[] = [];

    if (doctorId) {
      where.push("doctor_id = ?");
      params.push(doctorId);
    }
    if (status) {
      where.push("status = ?");
      params.push(status);
    }

    const condition = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const total = queryOne<{ count: number }>(
      `SELECT COUNT(*) AS count FROM appointments ${condition}`,
      params
    );
    const appointments = queryMany(
      `SELECT reference, doctor_id, service_id, patient_name, patient_phone, date, time, status, created_at FROM appointments ${condition} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, pageSize, (page - 1) * pageSize]
    );
    return json({ appointments, total: total?.count ?? 0 });
  }

  // /api/appointments/:reference - public appointment detail (no PII)
  if (path.startsWith("/api/appointments/")) {
    const reference = path.slice("/api/appointments/".length).toUpperCase();
    const appointment = await fetchPublicAppointment(reference);
    return appointment ? json(appointment) : errorJson("Appointment not found.", 404);
  }

  // /api/doctors - list doctors
  if (path === "/api/doctors") {
    return json(fetchDoctors());
  }

  // /api/doctors/:id - single doctor
  if (path.startsWith("/api/doctors/")) {
    const doctor = await fetchDoctor(path.slice("/api/doctors/".length));
    return doctor ? json(doctor) : errorJson("Doctor not found.", 404);
  }

  // /api/services - list services
  if (path === "/api/services") {
    return json(fetchServices());
  }

  // /api/services/:id - single service
  if (path.startsWith("/api/services/")) {
    const service = await fetchService(path.slice("/api/services/".length));
    return service ? json(service) : errorJson("Service not found.", 404);
  }

  // /api/faqs - list FAQs
  if (path === "/api/faqs") {
    return json(fetchFaqs());
  }

  // /api/faqs/:id - single FAQ
  if (path.startsWith("/api/faqs/")) {
    const faq = await fetchFaq(path.slice("/api/faqs/".length));
    return faq ? json(faq) : errorJson("FAQ not found.", 404);
  }

  // /api/stats - clinic stats
  if (path === "/api/stats") {
    return json(fetchAdminStats());
  }

  // /api/availability - appointment availability
  if (path === "/api/availability") {
    const doctorId = url.searchParams.get("doctorId");
    const from = url.searchParams.get("from");
    const days = url.searchParams.get("days") ?? "21";
    return json(await fetchAvailability(doctorId!, from!, parseInt(days)));
  }

  return errorJson("Not found.", 404);
}

export async function handlePut(request: Request): Promise<Response> {
  return errorJson("Not implemented.", 501);
}

export async function handlePost(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  // /api/appointments - create appointment (public, same-origin only)
  if (path === "/api/appointments") {
    // Public booking is open to the internet, but only from this site's own
    // origin, so no other website can post bookings on a visitor's behalf.
    if (!isSameOriginRequest(request)) {
      return errorJson("Cross-origin booking requests are not allowed.", 403);
    }

    const body = await readJson(request);
    if (isResponse(body)) return body;
    if (typeof body !== "object" || body === null) {
      return errorJson("Invalid JSON body.", 400);
    }

    const doctorId = asString(body.doctorId).slice(0, 64);
    const serviceId = asString(body.serviceId).slice(0, 64);
    const patientName = asString(body.patientName).replace(/\s+/g, " ").trim().slice(0, 120);
    const patientPhone = asString(body.patientPhone).trim().slice(0, 40);
    const date = asString(body.date).slice(0, 10);
    const time = asString(body.time).slice(0, 5);

    if (!doctorId || !patientName || !date || !time) {
      return errorJson(
        "Missing required fields: doctorId, patientName, date, time.",
        400
      );
    }

    const database = getDb();

    // Check for double-booking: same doctor, same date+time, active status
    const conflict = queryOne<{ count: number }>(
      `SELECT COUNT(*) AS count FROM appointments WHERE doctor_id = ? AND date = ? AND time = ? AND status IN ('requested', 'confirmed') AND doctor_id <> 'any'`,
      [doctorId, date, time]
    );

    if (conflict?.count && conflict.count > 0) {
      return errorJson(
        "This time slot is already booked for this doctor. Please choose another.",
        409
      );
    }

    // Generate reference
    const reference = "CP-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    // Create appointment
    database.query(
      "INSERT INTO appointments (reference, doctor_id, service_id, patient_name, patient_phone, patient_email, date, time, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'requested', datetime('now'), datetime('now'))"
    ).run(reference, doctorId, serviceId, patientName, patientPhone, "", date, time);

    // Create event record
    database.query(
      "INSERT INTO appointment_events (appointment_reference, event_type, event_detail) VALUES (?, 'created', 'Appointment created via public API')"
    ).run(reference);

    return json({ reference, status: "requested" });
  }

  return errorJson("Not found.", 404);
}