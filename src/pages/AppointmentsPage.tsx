import { useState, useEffect, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/layout/PageHeader";
import { Icon } from "../components/ui/Icons";
import { clinic, clinicHours, doctors } from "../data/clinic";
import { useI18n, type Lang } from "../i18n/LanguageProvider";
import { createAppointment } from "../lib/api";
import { validateAppointment, normalizePhone, type ValidationCode } from "../lib/validation";
import { formatDateLong, formatSlot } from "../lib/schedule";
import type { AppointmentInput } from "../lib/types";
import type { DictKey } from "../i18n/dictionary";

export function AppointmentsPage() {
  const { t, tx, lang } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState<AppointmentInput>(() => {
    const requested = searchParams.get("doctor");
    const doctorId =
      doctors.some((doctor) => doctor.id === requested) ? requested! : "any";
    return {
      name: "",
      phone: "",
      doctorId,
      date: "",
      time: "",
      notes: "",
      language: lang,
    };
  });
  const [errors, setErrors] = useState<Partial<Record<keyof AppointmentInput, ValidationCode>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [availability, setAvailability] = useState<Record<string, string[]>>({});

  const selectedDoctor = doctors.find((doctor) => doctor.id === form.doctorId);
  const errorText = (field: keyof AppointmentInput) => {
    const code = errors[field];
    return code ? t(`errors.${code}` as DictKey) : "";
  };

  const update = <K extends keyof AppointmentInput>(key: K, value: AppointmentInput[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setFormError(null);
  };

  const changeDoctor = async (doctorId: string) => {
    setErrors((previous) => ({ ...previous, doctorId: undefined, date: undefined, time: undefined }));
    setForm((previous) => {
      let date = previous.date;
      let time = previous.time;
      if (!date || availability[date]?.length === 0) {
        const today = new Date().toISOString().split("T")[0];
        fetchAvailability(doctorId, today, 21).then((slots) => {
          setAvailability(slots);
        });
        date = "";
        time = "";
      } else if (availability[form.doctorId] && !(time in availability[form.doctorId])) {
        time = availability[form.doctorId][0] ?? "";
      }
      return { ...previous, doctorId, date, time };
    });
  };

  const changeDate = async (iso: string) => {
    setErrors((previous) => ({ ...previous, date: undefined, time: undefined }));
    const doctorId = form.doctorId;
    fetchAvailability(doctorId, iso, 1).then((slots) => {
      const times = slots[iso] ?? [];
      setAvailability(prev => ({ ...prev, [iso]: times }));
      setForm((previous) => ({
        ...previous,
        date: iso,
        time: times.length > 0 ? times[0] : "",
      }));
    });
  };

  const fetchAvailability = async (
    doctorId: string,
    from: string,
    days = 21
  ): Promise<Record<string, string[]>> => {
    const response = await fetch(
      `/api/availability?doctorId=${doctorId}&from=${from}&days=${days}`
    );
    if (!response.ok) return {};
    return response.json();
  };

  useEffect(() => {
    const doctorId = form.doctorId;
    const today = new Date().toISOString().split("T")[0];
    fetchAvailability(doctorId, today, 21).then((slots) => {
      setAvailability(slots);
    });
  }, [form.doctorId]);

  const slots = availability[form.date] || [];

  const summaryRows = [
    { label: t("appointments.name"), value: form.name.trim() || "—" },
    { label: t("appointments.phone"), value: form.phone || "—" },
    {
      label: t("appointments.doctor"),
      value: selectedDoctor ? tx(selectedDoctor.name) : t("appointments.doctorNoPref"),
    },
    {
      label: t("appointments.date"),
      value: form.date ? formatDateLong(form.date, lang as Lang) : "—",
    },
    { label: t("appointments.time"), value: form.time ? formatSlot(form.time, lang as Lang) : "—" },
  ];

  const languageOptions = [
    { code: "en", label: "English", selected: form.language === "en" },
    { code: "hi", label: "हिंदी", selected: form.language === "hi" },
  ];

  const dateOptions = (() => {
    const today = new Date();
    const dates: string[] = [];
    for (let i = 0; i < 21; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      dates.push(d.toISOString().split("T")[0]);
    }
    return dates.map((iso) => {
      const hasSlots = availability[iso]?.length > 0;
      const active = form.date === iso;
      const d = new Date(iso);
      const formattedDate = lang === "hi"
        ? d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })
        : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      const relative = lang === "hi"
        ? `तारीख ${d.toLocaleDateString("en-IN", { day: "numeric" })}`
        : `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
      return { iso, formattedDate, hasSlots, active, relative };
    });
  })();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const phone = normalizePhone(form.phone);
    const apiPayload: import("../lib/api").AppointmentInput = {
      doctorId: form.doctorId,
      serviceId: "",
      patientName: form.name.trim(),
      patientPhone: phone,
      date: form.date,
      time: form.time,
    };
    const found = validateAppointment({
      ...form,
      name: form.name.trim(),
      phone,
      notes: form.notes.trim(),
    }, [
      ...doctors.map((doctor) => doctor.id),
      "any",
    ]);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      window.setTimeout(() => {
        document.querySelector(".field-error")?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 60);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      const appointment = await createAppointment(apiPayload);
      navigate(`/appointments/confirmed/${appointment.reference}`, {
        state: { appointment },
      });
    } catch (error) {
      if (error && typeof error === "object" && "fieldErrors" in error && Object.keys(error.fieldErrors as Record<string, unknown>).length > 0) {
        setErrors(error.fieldErrors as Partial<Record<keyof AppointmentInput, ValidationCode>>);
      } else {
        setFormError(t("errors.generic"));
      }
      setSubmitting(false);
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow={t("appointments.eyebrow")}
        title={t("appointments.title")}
        body={t("appointments.body")}
        aside={
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-3.5 py-1.5 text-[0.72rem] text-ink-soft">
            <Icon name="phone" size={13} className="text-forest" />
            {tx(clinicHours.reception)}
          </span>
        }
      />

      <section className="pb-20 sm:pb-24 lg:pb-28">
        <div className="shell grid items-start gap-6 lg:grid-cols-[1.45fr_0.85fr] lg:gap-10">
          <form onSubmit={handleSubmit} noValidate className="card min-w-0 p-5 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-[0.7rem] font-medium text-paper">01</span>
              <h2 className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
                {t("appointments.sectionPatient")}
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="patient-name" className="label">
                  {t("appointments.name")} <span className="text-brass">*</span>
                </label>
                <input
                  id="patient-name"
                  name="name"
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder={t("appointments.namePlaceholder")}
                  autoComplete="name"
                  maxLength={80}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className={buildClass("field", errors.name ? "field-error" : "")}
                />
                {errors.name && (
                  <p id="name-error" className="mt-1.5 text-[0.72rem] text-[#A6412C]">
                    {errorText("name")}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="patient-phone" className="label">
                  {t("appointments.phone")} <span className="text-brass">*</span>
                </label>
                <input
                  id="patient-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  placeholder={t("appointments.phonePlaceholder")}
                  autoComplete="tel"
                  maxLength={16}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  className={buildClass("field", errors.phone ? "field-error" : "")}
                />
                {errors.phone && (
                  <p id="phone-error" className="mt-1.5 text-[0.72rem] text-[#A6412C]">
                    {errorText("phone")}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-5 sm:grid-cols-[1fr_1fr]">
              <div>
                <label htmlFor="patient-language" className="label">
                  {t("appointments.language")}
                </label>
                <div
                  id="patient-language"
                  className="flex gap-1.5 rounded-xl border border-line bg-paper p-1"
                  role="group"
                >
                  {languageOptions.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      aria-pressed={opt.selected}
                      onClick={() => update("language", opt.code as Lang)}
                      className={buildClass(
                        "flex-1 rounded-lg px-3 py-2 text-[0.8rem] transition-colors",
                        opt.selected ? "bg-forest text-paper" : "",
                        !opt.selected ? "text-muted hover:text-forest" : ""
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-end">
                <p className="rounded-xl bg-paper px-3.5 py-3 text-[0.72rem] leading-relaxed text-muted">
                  {t("appointments.privacy")}
                </p>
              </div>
            </div>

            <div className="mt-9 flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-[0.7rem] font-medium text-paper">02</span>
              <h2 className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
                {t("appointments.sectionVisit")}
              </h2>
            </div>

            <div className="mt-6">
              <label htmlFor="patient-doctor" className="label">
                {t("appointments.doctor")} <span className="text-brass">*</span>
              </label>
              <div className="relative">
                <select
                  id="patient-doctor"
                  value={form.doctorId}
                  onChange={(event) => changeDoctor(event.target.value)}
                  className="field appearance-none pr-10"
                >
                  <option value="any">{t("appointments.doctorNoPref")}</option>
                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {tx(doctor.name)} — {tx(doctor.shortSpecialty)}
                    </option>
                  ))}
                </select>
                <Icon
                  name="chevronDown"
                  size={16}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>
              <p className="mt-1.5 text-[0.7rem] text-muted/80">
                {selectedDoctor
                  ? `${tx(selectedDoctor.specialty)} · ₹${selectedDoctor.fee}`
                  : t("appointments.doctorNoPrefHint")}
              </p>
            </div>

            <div className="mt-6">
              <div className="flex items-baseline justify-between">
                <span className="label mb-0">
                  {t("appointments.date")} <span className="text-brass">*</span>
                </span>
                <span className="text-[0.65rem] text-muted/70">{t("common.allTimes")}</span>
              </div>
              <div className="no-scrollbar -mx-1 mt-2.5 flex w-full min-w-0 gap-2 overflow-x-auto px-1 pb-1">
                {dateOptions.map((opt) => (
                  <button
                    key={opt.iso}
                    type="button"
                    disabled={!opt.hasSlots}
                    onClick={() => changeDate(opt.iso)}
                    aria-pressed={form.date === opt.iso}
                    className={`${buildSlotClass(form.date === opt.iso, opt.hasSlots)} inline-flex min-w-[4.25rem] shrink-0 flex-col items-center gap-0.5 whitespace-nowrap rounded-xl border px-3 py-2 text-center`}
                  >
                    <span className="text-[0.6rem] uppercase tracking-[0.08em]">
                      {opt.formattedDate.split(",")[0]}
                    </span>
                    <span className="text-[0.9rem] font-medium leading-tight">
                      {opt.iso.split("-")[2]}
                    </span>
                    {opt.relative && (
                      <span
                        className={buildTextClass(
                          form.date === opt.iso,
                          form.date === opt.iso ? "text-paper/60" : "",
                          form.date !== opt.iso ? "text-brass" : ""
                        )}
                      >
                        {new Date(`${opt.iso}T00:00:00`).toLocaleDateString(
                          lang === "hi" ? "en-IN" : "en-US",
                          { month: "short" }
                        )}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {errors.date && (
                <p className="mt-1.5 text-[0.72rem] text-[#A6412C]">{errorText("date")}</p>
              )}
            </div>

            <div className="mt-6">
              <span className="label">
                {t("appointments.time")} <span className="text-brass">*</span>
              </span>

              {!form.date ? (
                <p className="rounded-xl bg-paper px-3.5 py-3 text-[0.78rem] text-muted">
                  {t("appointments.selectDate")}
                </p>
              ) : slots.length === 0 ? (
                <p className="rounded-xl bg-paper px-3.5 py-3 text-[0.78rem] text-muted">
                  {t("appointments.noSlots")}
                </p>
              ) : (
                <div className="space-y-4">
                  {[["morning", t("appointments.morning")], ["evening", t("appointments.evening")]].map(
                    (item) => (
                      <div key={item[0]}>
                        <p className="mb-2 text-[0.62rem] uppercase tracking-[0.14em] text-muted/80">
                          {item[1]}
                        </p>
                        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                          {slots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              disabled={!availability[form.date]?.includes(slot) || false}
                              onClick={() => update("time", slot)}
                              aria-pressed={form.time === slot}
                              className={buildSlotButtonClass(
                                form.time === slot,
                                availability[form.date]?.includes(slot) || false
                              )}
                            >
                              {formatSlot(slot, lang as Lang)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
              {errors.time && (
                <p className="mt-2 text-[0.72rem] text-[#A6412C]">{errorText("time")}</p>
              )}
              <p className="mt-2.5 text-[0.7rem] text-muted/80">
                {t("appointments.slotHint")}
              </p>
            </div>

            <div className="mt-6">
              <div className="flex items-baseline justify-between">
                <label htmlFor="patient-notes" className="label mb-0">
                  {t("appointments.notes")} {" "}{t("appointments.optional")}
                </label>
                <span className="text-[0.62rem] tabular-nums text-muted/60">
                  {form.notes.length}/300
                </span>
              </div>
              <textarea
                id="patient-notes"
                name="notes"
                rows={3}
                maxLength={300}
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder={t("appointments.notesPlaceholder")}
                className="field mt-2 resize-none"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E7C3B6] bg-[#FDF3EF] px-4 py-3 text-[0.78rem] text-[#8A3624]"
              >
                <Icon name="info" size={15} className="mt-0.5 shrink-0" />
                {formError}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn btn-primary mt-6 w-full">
              {submitting ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-paper/40 border-t-paper" />
                  {t("appointments.submitting")}
                </>
              ) : (
                <>
                  {t("appointments.submit")}
                  <Icon name="arrowRight" size={16} />
                </>
              )}
            </button>

            <p className="mt-3 text-center text-[0.68rem] leading-relaxed text-muted/80">
              {t("appointments.privacy")}
            </p>
          </form>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-28">
            <div className="card p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[1.25rem] text-ink">
                  {t("appointments.summaryTitle")}
                </h2>
                <Icon name="calendar" size={18} className="text-brass" />
              </div>

              <dl className="mt-5 space-y-3">
                {summaryRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-baseline justify-between gap-4 border-b border-line/70 pb-2.5 text-[0.78rem] last:border-0"
                  >
                    <dt className="shrink-0 text-muted">{row.label}</dt>
                    <dd className="text-right font-medium leading-snug text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>

              {selectedDoctor && (
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-paper p-3">
                  <img
                    src={selectedDoctor.photo}
                    alt=""
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[0.76rem] font-medium text-ink">
                      {tx(selectedDoctor.name)}
                    </p>
                    <p className="truncate text-[0.66rem] text-muted">
                      {tx(selectedDoctor.shortSpecialty)} · ₹{selectedDoctor.fee}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-4 rounded-xl bg-forest-soft/60 p-4">
                <p className="text-[0.74rem] font-medium text-forest">
                  {t("appointments.callbackTitle")}
                </p>
                <p className="mt-1 text-[0.72rem] leading-relaxed text-forest/70">
                  {t("appointments.callbackBody")}
                </p>
              </div>

              <p className="mt-3 text-[0.68rem] leading-relaxed text-muted/80">
                {t("appointments.summaryNote")}
              </p>

              <div className="rounded-2xl border border-brass/30 bg-brass-soft/35 p-4">
                <p className="flex items-start gap-2 text-[0.74rem] leading-relaxed text-[#6E5426]">
                  <Icon name="shield" size={15} className="mt-0.5 shrink-0" />
                  {t("appointments.emergency")}
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-cream/60 p-4 text-[0.74rem] leading-relaxed text-muted">
                <p className="font-medium text-ink-soft">{t("location.addressLabel")}</p>
                <p className="mt-1">
                  {(lang === "hi" ? clinic.address.linesHi : clinic.address.lines).join(", ")}
                </p>
                <a
                  href={clinic.phoneHref}
                  className="mt-2 inline-flex items-center gap-1.5 text-forest"
                >
                  <Icon name="phone" size={12} />
                  {clinic.phone}
                </a>
                <Link
                  to="/contact"
                  className="ml-4 inline-flex items-center gap-1 text-forest"
                >
                  {t("nav.contact")}
                  <Icon name="arrowRight" size={11} />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </section>
  );

  function buildClass(...classes: string[]): string {
    return classes.filter((c) => c).join(" ");
  }

  function buildSlotClass(isActive: boolean, hasSlots: boolean): string {
    if (isActive) return "border-forest bg-forest text-paper";
    if (hasSlots) return "border-line bg-cream text-ink hover:border-forest/40";
    return "border-line/60 bg-paper/40 text-muted/40";
  }

  function buildTextClass(
    isActive: boolean,
    activeClass: string,
    inactiveClass: string
  ): string {
    return isActive ? activeClass : inactiveClass;
  }

  function buildSlotButtonClass(isTimeSelected: boolean, hasSlot: boolean): string {
    if (isTimeSelected) return "border-forest bg-forest text-paper";
    if (hasSlot) return "border-line bg-cream text-ink hover:border-forest/40";
    return "border-line/50 bg-paper/40 text-muted/35 line-through";
  }
}