import type { AppointmentInput } from "./types";
import { isClinicDay, isISODate, isSlotPast, isValidSlotTime, todayISO } from "./schedule";

export type ValidationCode =
  | "name_required"
  | "name_short"
  | "phone_invalid"
  | "doctor_invalid"
  | "date_invalid"
  | "date_closed"
  | "date_past"
  | "time_invalid"
  | "time_past"
  | "time_taken"
  | "notes_long";

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function isValidPhone(raw: string): boolean {
  const phone = normalizePhone(raw);
  return /^[6-9]\d{9}$/.test(phone);
}

/**
 * Shared by the browser and the API so a request can never bypass the rules.
 * `doctorIds` is the list of currently active dentists, resolved server side.
 * `slots` is the server's availability for that dentist and date; when it is
 * supplied, a client cannot book a slot that the database says is taken.
 */
export function validateAppointment(
  input: AppointmentInput,
  doctorIds: string[],
  now = new Date(),
  slots?: string[],
): Partial<Record<keyof AppointmentInput, ValidationCode>> {
  const errors: Partial<Record<keyof AppointmentInput, ValidationCode>> = {};
  const name = input.name.replace(/\s+/g, " ").trim();

  if (!name) errors.name = "name_required";
  else if (name.length < 2) errors.name = "name_short";

  if (!isValidPhone(input.phone)) errors.phone = "phone_invalid";

  if (!doctorIds.includes(input.doctorId)) errors.doctorId = "doctor_invalid";

  if (!input.date || !isISODate(input.date)) {
    errors.date = "date_invalid";
  } else if (!isClinicDay(input.date)) {
    errors.date = "date_closed";
  } else if (input.date < todayISO()) {
    errors.date = "date_past";
  }

  if (!input.time || !isValidSlotTime(input.time)) {
    errors.time = "time_invalid";
  } else if (input.date && isISODate(input.date)) {
    if (isSlotPast(input.date, input.time, now)) {
      errors.time = "time_past";
    } else if (slots && !slots.includes(input.time)) {
      errors.time = "time_taken";
    }
  }

  if (input.notes && input.notes.length > 300) errors.notes = "notes_long";

  return errors;
}
