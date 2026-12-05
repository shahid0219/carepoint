import { queryOne, queryMany, getDb } from "./db";
import { doctors as clinicDoctors } from "../src/data/clinic";

// Schedule helpers (mirrored from src/lib/schedule.ts)
const ALL_SLOTS = ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"];

function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

function addDaysISO(iso: string, days: number): string {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isClinicDay(iso: string): boolean {
  return parseISODate(iso).getDay() !== 0;
}

function dayIndex(iso: string): number {
  return parseISODate(iso).getDay();
}

function upcomingDays(count: number, from: Date): string[] {
  const days: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, "0");
    const day = `${date.getDate()}`.padStart(2, "0");
    days.push(`${year}-${month}-${day}`);
  }
  return days;
}

export interface ClinicInfo {
  name_en: string;
  name_hi: string;
  tagline_en: string;
  tagline_hi: string;
  phone: string;
  whatsapp: string;
  email: string;
  emergency: string;
  established: string;
  address_lines: string[];
  address_lines_hi: string[];
  landmark_en: string;
  landmark_hi: string;
  maps_url: string;
}

export interface ClinicHours {
  weekdays_en: string;
  weekdays_hi: string;
  reception_en: string;
  reception_hi: string;
}

export interface Doctor {
  id: string;
  name_en: string;
  name_hi: string;
  specialty: string;
  photo_path?: string;
  bio_en: string;
  bio_hi: string;
  active: boolean;
}

export interface Service {
  id: string;
  name_en: string;
  name_hi: string;
  description_en: string;
  description_hi: string;
  price_en: string;
  price_hi: string;
  duration_minutes: number;
  active: boolean;
}

export interface Faq {
  id: string;
  question_en: string;
  question_hi: string;
  answer_en: string;
  answer_hi: string;
  order_index: number;
  active: boolean;
}

export interface PublicAppointment {
  reference: string;
  doctor_name_en: string;
  doctor_name_hi: string;
  service_name_en: string;
  service_name_hi: string;
  date: string;
  time: string;
  status: string;
}

export interface AdminStats {
  totalAppointments: number;
  byStatus: Record<string, number>;
  todayAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
}

export async function fetchClinicInfo(): Promise<ClinicInfo> {
  const row = queryOne<Record<string, string>>(
    `SELECT * FROM settings WHERE key = 'clinic'`
  );
  if (row) {
    return {
      name_en: row.value_en ?? "",
      name_hi: row.value_hi ?? "",
      tagline_en: "",
      tagline_hi: "",
      phone: "",
      whatsapp: "",
      email: "",
      emergency: "",
      established: "",
      address_lines: [],
      address_lines_hi: [],
      landmark_en: "",
      landmark_hi: "",
      maps_url: "",
    };
  }
  return {
    name_en: "CarePoint Dental",
    name_hi: "केयरपॉंट डेंटल",
    tagline_en: "Compassionate dental care for your family",
    tagline_hi: "आपके परिवार के लिए संवेदनशील दंत चिकित्सा",
    phone: "+91 98765 43210",
    whatsapp: "+91 98765 43210",
    email: "info@carepointdental.example",
    emergency: "+91 98765 43211",
    established: "Est. 2011",
    address_lines: ["152, 2nd Floor, MG Road"],
    address_lines_hi: ["152, एमजी रोड, दूसरी मंजिल"],
    landmark_en: "Near Indiranagar Police Station",
    landmark_hi: "नजदीक इंडिरानगर पुलिस स्टेशन",
    maps_url: "https://maps.google.com/",
  };
}

export async function fetchClinicHours(): Promise<ClinicHours> {
  const row = queryOne<Record<string, string>>(
    `SELECT * FROM settings WHERE key = 'hours'`
  );
  if (row) {
    return {
      weekdays_en: row.value_en ?? "Mon-Fri: 9 AM - 6 PM",
      weekdays_hi: row.value_hi ?? "सोम-शुक्र: 9 AM - 6 PM",
      reception_en: "Reception open from 8:30 AM",
      reception_hi: "रीसेप्शन सुबह 8:30 बजे खुलता है",
    };
  }
  return {
    weekdays_en: "Mon-Fri: 9 AM - 6 PM",
    weekdays_hi: "सोम-शुक्र: 9 AM - 6 PM",
    reception_en: "Reception open from 8:30 AM",
    reception_hi: "रीसेप्शन सुबह 8:30 बजे खुलता है",
  };
}

export async function fetchDoctors(): Promise<Doctor[]> {
  return queryMany<Doctor>(
    `SELECT id, name_en, name_hi, specialty, photo_path, bio_en, bio_hi, active FROM doctors WHERE active = 1 ORDER BY name_en`
  );
}

export async function fetchDoctor(id: string): Promise<Doctor | null> {
  return queryOne<Doctor>(
    `SELECT id, name_en, name_hi, specialty, photo_path, bio_en, bio_hi, active FROM doctors WHERE id = ?`,
    [id]
  );
}

export async function fetchServices(): Promise<Service[]> {
  return queryMany<Service>(
    `SELECT id, name_en, name_hi, description_en, description_hi, price_en, price_hi, duration_minutes, active FROM services WHERE active = 1 ORDER BY name_en`
  );
}

export async function fetchService(id: string): Promise<Service | null> {
  return queryOne<Service>(
    `SELECT id, name_en, name_hi, description_en, description_hi, price_en, price_hi, duration_minutes, active FROM services WHERE id = ?`,
    [id]
  );
}

export async function fetchFaqs(): Promise<Faq[]> {
  return queryMany<Faq>(
    `SELECT id, question_en, question_hi, answer_en, answer_hi, order_index, active FROM faqs WHERE active = 1 ORDER BY order_index, id`
  );
}

export async function fetchFaq(id: string): Promise<Faq | null> {
  return queryOne<Faq>(
    `SELECT id, question_en, question_hi, answer_en, answer_hi, order_index, active FROM faqs WHERE id = ?`,
    [id]
  );
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const total = queryOne<{ count: number }>(
    `SELECT COUNT(*) AS count FROM appointments`
  );

  const byStatus = queryMany<{ status: string; count: number }>(
    `SELECT status, COUNT(*) AS count FROM appointments GROUP BY status`
  );
  const statusMap: Record<string, number> = {};
  for (const row of byStatus) {
    statusMap[row.status] = row.count;
  }

  const today = new Date().toISOString().split("T")[0];
  const todayAppointments = queryOne<{ count: number }>(
    `SELECT COUNT(*) AS count FROM appointments WHERE date = ?`,
    [today]
  );

  const confirmed = queryOne<{ count: number }>(
    `SELECT COUNT(*) AS count FROM appointments WHERE status = 'confirmed'`
  );

  const cancelled = queryOne<{ count: number }>(
    `SELECT COUNT(*) AS count FROM appointments WHERE status = 'cancelled'`
  );

  return {
    totalAppointments: total?.count ?? 0,
    byStatus: statusMap,
    todayAppointments: todayAppointments?.count ?? 0,
    confirmedAppointments: confirmed?.count ?? 0,
    cancelledAppointments: cancelled?.count ?? 0,
  };
}

export async function fetchPublicAppointment(
  reference: string
): Promise<PublicAppointment | null> {
  const row = queryOne<{
    reference: string;
    doctor_id: string;
    service_id: string | null;
    patient_name: string | null;
    patient_phone: string | null;
    date: string;
    time: string;
    status: string;
  }>(`SELECT * FROM appointments WHERE reference = ?`, [reference]);

  if (!row) return null;

  const doctor = await fetchDoctor(row.doctor_id);
  const service = row.service_id ? await fetchService(row.service_id) : null;

  return {
    reference: row.reference,
    doctor_name_en: doctor?.name_en ?? "Unknown",
    doctor_name_hi: doctor?.name_hi ?? "",
    service_name_en: service?.name_en ?? "Dental consultation",
    service_name_hi: service?.name_hi ?? "",
    date: row.date,
    time: row.time,
    status: row.status,
  };
}

/** Fetch available appointment slots for a doctor within a date window. */
export async function fetchAvailability(
  doctorId: string,
  from: string,
  days: number
): Promise<{ date: string; slots: string[] }[]> {
  const db = getDb();
  const fromDate = parseISODate(from);
  const untilDate = addDaysISO(from, days - 1);
  const daysList = upcomingDays(days, fromDate);

  const result: { date: string; slots: string[] }[] = [];

  for (const date of daysList) {
    if (!isClinicDay(date)) {
      result.push({ date, slots: [] });
      continue;
    }

    // Check if the doctor works on this day. The weekly rota is authored once in
    // src/data/clinic.ts and shared by the website and the API.
    const schedules =
      doctorId === "any"
        ? clinicDoctors
        : clinicDoctors.filter((entry) => entry.id === doctorId);
    const worksToday = schedules.some((entry) => entry.days.includes(dayIndex(date)));
    if (schedules.length === 0 || !worksToday) {
      result.push({ date, slots: [] });
      continue;
    }

    // Get already booked slots for this doctor on this date. With no doctor
    // preference, any booking that day blocks that time slot.
    const booked = queryMany<{ time: string }>(
      doctorId === "any"
        ? `SELECT time FROM appointments WHERE date = ? AND status IN ('requested', 'confirmed')`
        : `SELECT time FROM appointments WHERE doctor_id = ? AND date = ? AND status IN ('requested', 'confirmed')`,
      doctorId === "any" ? [date] : [doctorId, date],
    );
    const bookedTimes = new Set(booked.map((r) => r.time));

    // Available slots are all slots minus booked ones
    const allSlots = ALL_SLOTS.filter((slot) => !bookedTimes.has(slot));
    result.push({ date, slots: allSlots });
  }

  return result;
}

export async function fetchAppointmentsPage({
  page = 1,
  limit = 20,
  status,
  doctorId,
}: {
  page?: number;
  limit?: number;
  status?: string;
  doctorId?: string;
}): Promise<{
  appointments: PublicAppointment[];
  total: number;
  page: number;
  pages: number;
}> {
  const whereClauses: string[] = [];
  const params: unknown[] = [];

  if (status) {
    whereClauses.push(`status = ?`);
    params.push(status);
  }
  if (doctorId) {
    whereClauses.push(`doctor_id = ?`);
    params.push(doctorId);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

  const countRow = queryOne<{ count: number }>(
    `SELECT COUNT(*) AS count FROM appointments ${whereSql}`,
    params
  );
  const total = (countRow?.count ?? 0);

  const pages = Math.max(1, Math.ceil(total / (limit ?? 1)));

  const offset = (page - 1) * (limit ?? 1);

  const rows = queryMany<{
    reference: string;
    doctor_id: string;
    service_id: string | null;
    patient_name: string | null;
    patient_phone: string | null;
    date: string;
    time: string;
    status: string;
  }>(
    `SELECT reference, doctor_id, service_id, patient_name, patient_phone, date, time, status FROM appointments ${whereSql} ORDER BY date DESC, time DESC LIMIT ? OFFSET ?`,
    [...params, limit ?? 20, offset]
  );

  const appointments = rows.map((row) => ({
    reference: row.reference,
    doctor_name_en: "",
    doctor_name_hi: "",
    service_name_en: serviceNameFromId(row.service_id ?? ""),
    service_name_hi: serviceNameFromHi(row.service_id ?? ""),
    date: row.date,
    time: row.time,
    status: row.status,
  }));

  return { appointments, total, page, pages };
}

function serviceNameFromId(serviceId: string): string {
  if (!serviceId) return "Dental consultation";
  return serviceId;
}

function serviceNameFromHi(serviceId: string): string {
  if (!serviceId) return "दंत परामर्श";
  return serviceId;
}