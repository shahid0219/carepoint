import type { PublicAppointment, AdminStats, Doctor, Service, Faq } from "./types";

export interface AppointmentInput {
  doctorId: string;
  serviceId: string;
  patientName: string;
  patientPhone: string;
  date: string;
  time: string;
}

export interface Appointment {
  reference: string;
  doctorId: string;
  serviceId: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  date: string;
  time: string;
  status: string;
  created_at: string;
  updated_at: string;
  admin_note?: string;
}

export interface ApiError extends Error {
  status: number;
  fieldErrors: Partial<Record<keyof AppointmentInput, string>>;
}

export async function fetchContent() {
  const response = await fetch("/api/content");
  if (!response.ok) throw new Error("Failed to fetch content");
  return response.json();
}

export async function fetchAvailability(
  doctorId: string,
  from: string,
  days = 21
): Promise<Record<string, string[]>> {
  const response = await fetch(
    `/api/availability?doctorId=${doctorId}&from=${from}&days=${days}`
  );
  if (!response.ok) throw new Error("Failed to fetch availability");
  return response.json();
}

export async function lookupAppointment(
  reference: string
): Promise<{ appointment: Appointment; doctor: Doctor; service: Service } | null> {
  const resp = await fetch(`/api/appointments/${encodeURIComponent(reference)}`);
  if (!resp.ok) return null;
  const data = await resp.json();

  // Fetch doctor and service details
  const docResp = await fetch(`/api/doctors/${data.doctorId}`);
  const doc = (await docResp.json()) as Doctor;

  let service: Service = { id: data.serviceId || "", title: { en: "Checkup", hi: "जांच" }, blurb: { en: "Dental checkup", hi: "दंत जांच" }, icon: "sparkle", includes: [], active: true };
  if (data.serviceId) {
    const srvResp = await fetch(`/api/services/${data.serviceId}`);
    service = (await srvResp.json()) as Service;
  }

  return {
    appointment: {
      reference: data.reference,
      doctorId: data.doctorId,
      serviceId: data.serviceId || "",
      patientName: data.patientName,
      patientPhone: data.patientPhone,
      patientEmail: data.patientEmail || "",
      date: data.date,
      time: data.time,
      status: data.status,
      created_at: data.created_at,
      updated_at: data.updated_at,
      admin_note: data.admin_note,
    },
    doctor: doc,
    service,
  };
}

export async function fetchPublicAppointment(
  reference: string
): Promise<PublicAppointment | null> {
  const response = await fetch(`/api/appointments/${encodeURIComponent(reference)}`);
  if (!response.ok) return null;
  const data = await response.json();

  return {
    reference: data.reference,
    doctorName: { en: data.doctor_name_en ?? "Unknown", hi: data.doctor_name_hi ?? "" },
    date: data.date,
    time: data.time,
    status: data.status,
  } as PublicAppointment;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const response = await fetch("/api/stats", {
    credentials: "include",
  });
  if (!response.ok) throw new Error("Failed to fetch admin stats");
  return response.json();
}

export async function fetchDoctors(): Promise<Doctor[]> {
  const response = await fetch("/api/doctors");
  if (!response.ok) throw new Error("Failed to fetch doctors");
  return response.json();
}

export async function fetchService(id: string): Promise<Service> {
  const response = await fetch(`/api/services/${id}`);
  if (!response.ok) throw new Error("Failed to fetch service");
  return response.json();
}

export async function fetchFaqs(): Promise<Faq[]> {
  const response = await fetch("/api/faqs");
  if (!response.ok) throw new Error("Failed to fetch FAQs");
  return response.json();
}

export async function createAppointment(input: AppointmentInput): Promise<{ reference: string; status: string }> {
  const response = await fetch("/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await response.json();
  return { reference: data.reference, status: data.status };
}

export async function updateAppointmentStatus(
  reference: string,
  status: string,
  adminNote?: string
): Promise<{ reference: string; status: string }> {
  const response = await fetch(`/api/appointments/${encodeURIComponent(reference)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, adminNote }),
  });
  const data = await response.json();
  return { reference: data.reference, status: data.status };
}

export async function cancelAppointment(reference: string): Promise<{ reference: string; status: string }> {
  const response = await fetch(`/api/appointments/${encodeURIComponent(reference)}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  const data = await response.json();
  return { reference: data.reference, status: data.status };
}
