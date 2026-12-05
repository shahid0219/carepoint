import type { Doctor, Lang } from "./types";

/** 30-minute consultation slots. Morning and evening sessions. */
export const MORNING_SLOTS = ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];
export const EVENING_SLOTS = ["16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"];
export const ALL_SLOTS = [...MORNING_SLOTS, ...EVENING_SLOTS];

export const SLOT_MINUTES = 30;
export const BOOKING_WINDOW_DAYS = 21;

const SHORT_DAYS: Record<Lang, string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  hi: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
};

const LONG_DAYS: Record<Lang, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  hi: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"],
};

const MONTHS: Record<Lang, string[]> = {
  en: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  hi: [
    "जन",
    "फ़र",
    "मार्च",
    "अप्रैल",
    "मई",
    "जून",
    "जुल",
    "अग",
    "सित",
    "अक्तू",
    "नव",
    "दिस",
  ],
};

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toISODate(parseISODate(value)) === value;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDaysISO(iso: string, days: number): string {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

/** ISO dates for the booking window, starting today. */
export function upcomingDays(count = BOOKING_WINDOW_DAYS, from = new Date()): string[] {
  const days: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    days.push(toISODate(date));
  }
  return days;
}

export function dayIndex(iso: string): number {
  return parseISODate(iso).getDay();
}

export function isClinicDay(iso: string): boolean {
  return dayIndex(iso) !== 0;
}

export function doctorWorksOn(doctor: Doctor, iso: string): boolean {
  return isClinicDay(iso) && doctor.days.includes(dayIndex(iso));
}

export function isSlotPast(iso: string, time: string, now = new Date()): boolean {
  const [hours, minutes] = time.split(":").map(Number);
  const slotTime = new Date(parseISODate(iso));
  slotTime.setHours(hours ?? 0, minutes ?? 0, 0, 0);
  return slotTime.getTime() <= now.getTime();
}

export function isValidSlotTime(time: string): boolean {
  return ALL_SLOTS.includes(time);
}

export function formatSlot(time: string, lang: Lang): string {
  const [hourString, minute] = time.split(":");
  const hour = Number(hourString);
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  if (lang === "hi") {
    const period = hour < 12 ? "सुबह" : hour < 16 ? "दोपहर" : "शाम";
    return `${period} ${twelve}:${minute}`;
  }
  return `${twelve}:${minute} ${hour < 12 ? "am" : "pm"}`;
}

export function formatDateShort(iso: string, lang: Lang): string {
  const date = parseISODate(iso);
  return `${date.getDate()} ${MONTHS[lang][date.getMonth()]}`;
}

export function formatDateLong(iso: string, lang: Lang): string {
  const date = parseISODate(iso);
  return `${LONG_DAYS[lang][date.getDay()]}, ${date.getDate()} ${MONTHS[lang][date.getMonth()]} ${date.getFullYear()}`;
}

export function weekdayShort(iso: string, lang: Lang): string {
  return SHORT_DAYS[lang][dayIndex(iso)];
}

export function weekdayShortForIndex(day: number, lang: Lang): string {
  return SHORT_DAYS[lang][day] ?? "";
}

export function weekdayLong(iso: string, lang: Lang): string {
  return LONG_DAYS[lang][dayIndex(iso)];
}

export function formatDayNumbers(doctor: Doctor, lang: Lang): string {
  return doctor.days.map((day) => SHORT_DAYS[lang][day]).join(" · ");
}

export function relativeDayLabel(iso: string, lang: Lang, now = new Date()): string | null {
  const today = toISODate(now);
  if (iso === today) return lang === "hi" ? "आज" : "Today";
  if (iso === addDaysISO(today, 1)) return lang === "hi" ? "कल" : "Tomorrow";
  return null;
}
