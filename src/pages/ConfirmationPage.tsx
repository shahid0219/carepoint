import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Icon } from "../components/ui/Icons";
import { clinic } from "../data/clinic";
import type { Localized } from "../i18n/LanguageProvider";
import { useI18n } from "../i18n/LanguageProvider";
import type { Lang } from "../i18n/LanguageProvider";
import { fetchPublicAppointment } from "../lib/api";

export function ConfirmationPage() {
  const { reference = "" } = useParams();
  const location = useLocation();
  const { t, tx, lang } = useI18n();
  const passed = (location.state as { appointment?: any } | null)?.appointment;
  const [appointment, setAppointment] = useState<
    | { reference: string; name: string; phone: string; doctorName: Localized; date: string; time: string; language: Lang; notes?: string }
    | null
  >(
    passed?.reference === reference ? passed : null
  );
  const [status, setStatus] = useState<
    | "loading"
    | "ready"
    | "missing"
  >(passed?.reference === reference ? "ready" : "loading");

  useEffect(() => {
    if (appointment) return;
    let cancelled = false;
    fetchPublicAppointment(reference)
      .then((result) => {
        if (cancelled || !result) return;
        setAppointment({
          reference: result.reference,
          name: "",
          phone: "",
          doctorName: { en: result.doctorName?.en ?? "Unknown", hi: result.doctorName?.hi ?? "" },
          date: result.date,
          time: result.time,
          language: "en",
          notes: undefined,
        });
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("missing");
      });
    return () => {
      cancelled = true;
    };
  }, [reference, appointment]);

  return (
    <section className="relative overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-44">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(138,162,140,0.18),transparent_65%)]"
      />
      <div className="shell relative max-w-3xl">
        {status === "loading" && (
          <div className="card flex items-center gap-3 p-8 text-[0.9rem] text-muted">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-forest" />
            {t("confirmed.loading")}
          </div>
        )}

        {status === "missing" && (
          <div className="card p-8 text-center sm:p-12">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brass-soft text-[#8A6626]">
              <Icon name="info" size={24} />
            </span>
            <h1 className="mt-6 font-display text-[1.9rem] text-ink">{t("confirmed.missing")}</h1>
            <p className="mx-auto mt-3 max-w-md text-[0.9rem] leading-relaxed text-muted">
              {t("confirmed.missingBody")}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <a href={clinic.phoneHref} className="btn btn-primary btn-sm">
                <Icon name="phone" size={14} />
                {t("confirmed.call")}
              </a>
              <Link to="/appointments" className="btn btn-secondary btn-sm">
                {t("appointments.title")}
              </Link>
            </div>
          </div>
        )}

        {status === "ready" && appointment && (
          <div className="animate-fade-up">
            <div className="text-center">
              <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-forest text-paper">
                <span className="absolute -inset-2 animate-pulse-soft rounded-full border border-forest/20" />
                <Icon name="check" size={26} />
              </span>
              <p className="mt-7 eyebrow justify-center">{t("confirmed.eyebrow")}</p>
              <h1 className="mx-auto mt-5 max-w-xl text-balance font-display text-[clamp(2rem,4.4vw,3rem)] font-light leading-[1.05] tracking-[-0.02em] text-ink">
                {t("confirmed.title")}
              </h1>
              <p className="mx-auto mt-4 max-w-lg text-[0.92rem] leading-relaxed text-muted">
                {t("confirmed.body")}
              </p>
            </div>

            <div className="card mt-9 overflow-hidden">
              <div className="flex flex-col items-center justify-between gap-3 border-b border-line bg-paper-2/60 px-6 py-5 sm:flex-row sm:px-8">
                <div>
                  <p className="text-[0.6rem] font-medium uppercase tracking-[0.18em] text-muted">
                    {t("confirmed.reference")}
                  </p>
                  <p className="mt-1 font-mono text-[1.15rem] tracking-[0.12em] text-forest">
                    {appointment.reference}
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-3 py-1.5 text-[0.68rem] text-ink-soft">
                  <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                  {t("confirmed.statusRequested")}
                </span>
              </div>

              <dl className="grid gap-x-8 gap-y-6 px-6 py-7 sm:grid-cols-2 sm:px-8">
                <div>
                  <dt className="text-[0.6rem] font-medium uppercase tracking-[0.14em] text-muted">
                    {t("confirmed.patient")}
                  </dt>
                  <dd className="mt-1.5 text-[0.92rem] text-ink">{appointment.name}</dd>
                  <dd className="text-[0.8rem] text-muted">{appointment.phone}</dd>
                </div>
                <div>
                  <dt className="text-[0.6rem] font-medium uppercase tracking-[0.14em] text-muted">
                    {t("confirmed.doctor")}
                  </dt>
                  <dd className="mt-1.5 text-[0.92rem] text-ink">{tx(appointment.doctorName)}</dd>
                  <dd className="text-[0.8rem] text-muted">
                    {t("appointments.language")}: {appointment.language === "hi" ? "हिंदी" : "English"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.6rem] font-medium uppercase tracking-[0.14em] text-muted">
                    {t("confirmed.when")}
                  </dt>
                  <dd className="mt-1.5 text-[0.92rem] text-ink">
                    {appointment.date}
                  </dd>
                  <dd className="text-[0.8rem] text-muted">
                    {appointment.time}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.6rem] font-medium uppercase tracking-[0.14em] text-muted">
                    {t("confirmed.where")}
                  </dt>
                  <dd className="mt-1.5 text-[0.85rem] leading-relaxed text-ink">
                    CarePoint Clinic
                  </dd>
                  <dd className="text-[0.8rem] leading-relaxed text-muted">
                    {(lang === "hi" ? clinic.address.linesHi : clinic.address.lines).join(", ")}
                  </dd>
                </div>
                {appointment.notes && (
                  <div className="sm:col-span-2">
                    <dt className="text-[0.6rem] font-medium uppercase tracking-[0.14em] text-muted">
                      {t("appointments.notes")}
                    </dt>
                    <dd className="mt-1.5 text-[0.85rem] leading-relaxed text-ink-soft">
                      {appointment.notes}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="border-t border-line px-6 py-5 sm:px-8">
                <p className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                  <Icon name="lock" size={12} className="text-forest" />
                  {t("confirmed.addedToDesk")}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-[1.2fr_0.8fr]">
              <div className="card p-6">
                <h2 className="text-[0.66rem] font-medium uppercase tracking-[0.18em] text-muted">
                  {t("confirmed.nextTitle")}
                </h2>
                <ol className="mt-4 space-y-3.5">
                  {[t("confirmed.next1"), t("confirmed.next2"), t("confirmed.next3")].map(
                    (step, index) => (
                      <li key={step} className="flex gap-3 text-[0.82rem] leading-relaxed text-ink-soft">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-forest-soft text-[0.62rem] font-medium text-forest">
                          {index + 1}
                        </span>
                        {step}
                      </li>
                    ),
                  )}
                </ol>
              </div>

              <div className="card flex flex-col p-6">
                <p className="text-[0.66rem] font-medium uppercase tracking-[0.18em] text-muted">
                  {t("appointments.callbackTitle")}
                </p>
                <p className="mt-2 flex-1 text-[0.8rem] leading-relaxed text-muted">
                  {t("appointments.callbackBody")}
                </p>
                <a href={clinic.phoneHref} className="btn btn-primary btn-sm mt-4 w-full">
                  <Icon name="phone" size={14} />
                  {t("confirmed.call")}
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link to="/appointments" className="btn btn-secondary btn-sm">
                {t("confirmed.another")}
              </Link>
              <Link to="/" className="btn btn-ghost btn-sm">
                <Icon name="arrowLeft" size={14} />
                {t("action.backHome")}
              </Link>
            </div>

            <p className="mt-8 text-center text-[0.7rem] leading-relaxed text-muted/80">
              {t("appointments.emergency")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
