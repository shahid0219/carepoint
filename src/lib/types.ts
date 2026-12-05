export type Lang = "en" | "hi";

export type Localized = {
  en: string;
  hi: string;
};

export type IconName =
  | "stethoscope"
  | "drop"
  | "baby"
  | "flower"
  | "bone"
  | "flask"
  | "video"
  | "bandage"
  | "shield"
  | "sparkle";

export interface Doctor {
  id: string;
  name: Localized;
  specialty: Localized;
  shortSpecialty: Localized;
  years: number;
  degrees: string;
  /** 0 = Sunday */
  days: number[];
  languages: Localized[];
  bio: Localized;
  focus: Localized[];
  photo: string;
  fee: number;
  /** false hides the dentist from the public site without deleting history. */
  active?: boolean;
}

export interface Service {
  id: string;
  title: Localized;
  blurb: Localized;
  icon: IconName;
  includes: Localized[];
  active?: boolean;
}

export interface Faq {
  id: string;
  q: Localized;
  a: Localized;
  active?: boolean;
}

export interface Testimonial {
  name: Localized;
  context: Localized;
  quote: Localized;
}

export interface ClinicInfo {
  name: string;
  shortName: string;
  subtitle: Localized;
  tagline: Localized;
  phone: string;
  phoneHref: string;
  whatsapp: string;
  whatsappHref: string;
  email: string;
  emergency: string;
  established: number;
  address: {
    lines: string[];
    linesHi: string[];
    landmark: Localized;
    mapsUrl: string;
  };
}

export interface ClinicHours {
  weekdays: Localized;
  morning: Localized;
  evening: Localized;
  sunday: Localized;
  reception: Localized;
}

export interface ClinicContent {
  clinic: ClinicInfo;
  hours: ClinicHours;
  doctors: Doctor[];
  services: Service[];
  faqs: Faq[];
}

export type AppointmentStatus = "requested" | "confirmed" | "rejected" | "cancelled" | "completed";

export interface AppointmentInput {
  name: string;
  phone: string;
  doctorId: string;
  date: string;
  time: string;
  notes: string;
  language: Lang;
}

export interface Appointment extends AppointmentInput {
  reference: string;
  doctorName: Localized;
  createdAt: string;
  status: AppointmentStatus;
}

/** What the public confirmation endpoint is allowed to return. */
export interface PublicAppointment {
  reference: string;
  doctorName: Localized;
  date: string;
  time: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface AppointmentEvent {
  id: string;
  type: string;
  message: string;
  actor: string;
  createdAt: string;
}

export interface AdminAppointment extends Appointment {
  id: string;
  adminNote: string;
  updatedAt: string;
}

export interface AdminAppointmentDetail extends AdminAppointment {
  events: AppointmentEvent[];
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  appointmentId: string | null;
  read: boolean;
  createdAt: string;
}

export interface AdminStats {
  total: number;
  requested: number;
  confirmed: number;
  rejected: number;
  cancelled: number;
  completed: number;
  today: number;
  nextSevenDays: number;
  unreadNotifications: number;
  activeDoctors: number;
  activeServices: number;
  recent: { date: string; count: number }[];
  byDoctor: { name: string; count: number }[];
}

export type FieldErrors = Partial<Record<keyof AppointmentInput, string>>;
