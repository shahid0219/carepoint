import { Link } from "react-router-dom";
import { PageHeader } from "../components/layout/PageHeader";
import { ClinicMap } from "../components/home/HoursLocation";
import { Icon } from "../components/ui/Icons";
import { Reveal } from "../components/ui/Reveal";
import { clinic, clinicHours } from "../data/clinic";
import { useI18n } from "../i18n/LanguageProvider";

export function ContactPage() {
  const { t, tx, lang } = useI18n();
  const addressLines = lang === "hi" ? clinic.address.linesHi : clinic.address.lines;

  return (
    <>
      <PageHeader
        eyebrow={t("contactPage.eyebrow")}
        title={t("contactPage.title")}
        body={t("contactPage.body")}
        aside={
          <>
            <a href={clinic.phoneHref} className="btn btn-primary">
              <Icon name="phone" size={16} />
              {clinic.phone}
            </a>
            <Link to="/appointments" className="btn btn-secondary">
              {t("action.book")}
            </Link>
          </>
        }
      />

      <section className="pb-20 sm:pb-24 lg:pb-28">
        <div className="shell grid items-start gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-5">
            <Reveal>
              <div className="card p-6 sm:p-7">
                <h2 className="text-[0.66rem] font-medium uppercase tracking-[0.18em] text-muted">
                  {t("contactPage.callTitle")}
                </h2>
                <p className="mt-3 text-[0.85rem] leading-relaxed text-muted">
                  {t("contactPage.callBody")}
                </p>
                <div className="mt-5 space-y-2.5">
                  <a
                    href={clinic.phoneHref}
                    className="flex items-center justify-between gap-4 rounded-xl border border-line bg-paper px-4 py-3 transition-colors hover:border-forest/30"
                  >
                    <span className="flex items-center gap-3 text-[0.86rem] text-ink">
                      <Icon name="phone" size={16} className="text-forest" />
                      {clinic.phone}
                    </span>
                    <Icon name="arrowUpRight" size={15} className="text-muted" />
                  </a>
                  <a
                    href={clinic.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-4 rounded-xl border border-line bg-paper px-4 py-3 transition-colors hover:border-forest/30"
                  >
                    <span className="flex items-center gap-3 text-[0.86rem] text-ink">
                      <Icon name="whatsapp" size={16} className="text-forest" />
                      WhatsApp · {clinic.whatsapp}
                    </span>
                    <Icon name="arrowUpRight" size={15} className="text-muted" />
                  </a>
                  <a
                    href={`mailto:${clinic.email}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-line bg-paper px-4 py-3 transition-colors hover:border-forest/30"
                  >
                    <span className="flex items-center gap-3 text-[0.86rem] text-ink">
                      <Icon name="mail" size={16} className="text-forest" />
                      {clinic.email}
                    </span>
                    <Icon name="arrowUpRight" size={15} className="text-muted" />
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal delay={60}>
              <div className="card p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <h2 className="text-[0.66rem] font-medium uppercase tracking-[0.18em] text-muted">
                    {t("contactPage.hoursTitle")}
                  </h2>
                  <Icon name="clock" size={18} className="text-brass" />
                </div>
                <p className="mt-3 font-display text-[1.35rem] text-ink">
                  {tx(clinicHours.weekdays)}
                </p>
                <div className="mt-4 space-y-3">
                  <div className="flex items-baseline justify-between border-b border-line pb-3 text-[0.84rem]">
                    <span className="text-muted">{t("hours.morning")}</span>
                    <span className="font-medium tabular-nums text-ink">
                      {tx(clinicHours.morning)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between border-b border-line pb-3 text-[0.84rem]">
                    <span className="text-muted">{t("hours.evening")}</span>
                    <span className="font-medium tabular-nums text-ink">
                      {tx(clinicHours.evening)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between text-[0.84rem]">
                    <span className="text-muted">{t("hours.sunday")}</span>
                    <span className="font-medium text-ink">{tx(clinicHours.sunday)}</span>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-forest-soft/60 px-4 py-3">
                  <div>
                    <p className="text-[0.78rem] font-medium text-forest">{t("hours.ai")}</p>
                    <p className="text-[0.7rem] text-forest/65">{tx(clinicHours.reception)}</p>
                  </div>
                  <a
                    href={clinic.phoneHref}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-paper"
                    aria-label={t("action.call")}
                  >
                    <Icon name="phone" size={14} />
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="rounded-2xl border border-brass/30 bg-brass-soft/35 p-5">
                <p className="flex items-center gap-2 text-[0.78rem] font-medium text-[#6E5426]">
                  <Icon name="shield" size={14} />
                  {t("contactPage.emergency")}
                </p>
                <p className="mt-1.5 text-[0.76rem] leading-relaxed text-[#6E5426]/85">
                  {t("contactPage.emergencyBody")}
                </p>
              </div>
            </Reveal>
          </div>

          <div className="space-y-5">
            <Reveal delay={40}>
              <div className="card overflow-hidden">
                <div className="h-[260px] w-full border-b border-line sm:h-[300px]">
                  <ClinicMap label={t("location.mapAlt")} />
                </div>
                <div className="p-6 sm:p-7">
                  <h2 className="text-[0.66rem] font-medium uppercase tracking-[0.18em] text-muted">
                    {t("location.addressLabel")}
                  </h2>
                  <address className="mt-2 font-display text-[1.3rem] not-italic leading-relaxed text-ink">
                    {addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                  <p className="mt-2 text-[0.8rem] leading-relaxed text-muted">
                    {tx(clinic.address.landmark)}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <a
                      href={clinic.address.mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      <Icon name="mapPin" size={14} />
                      {t("action.directions")}
                    </a>
                    <Link to="/appointments" className="btn btn-secondary btn-sm">
                      {t("action.book")}
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2">
              <Reveal delay={60}>
                <div className="card h-full p-6">
                  <Icon name="mapPin" size={17} className="text-forest" />
                  <p className="mt-3 text-[0.8rem] font-medium text-ink">
                    {t("location.parkingTitle")}
                  </p>
                  <p className="mt-1.5 text-[0.76rem] leading-relaxed text-muted">
                    {t("location.parkingBody")}
                  </p>
                </div>
              </Reveal>
              <Reveal delay={80}>
                <div className="card h-full p-6">
                  <Icon name="leaf" size={17} className="text-forest" />
                  <p className="mt-3 text-[0.8rem] font-medium text-ink">
                    {t("location.accessibleTitle")}
                  </p>
                  <p className="mt-1.5 text-[0.76rem] leading-relaxed text-muted">
                    {t("location.accessibleBody")}
                  </p>
                </div>
              </Reveal>
            </div>

            <Reveal delay={100}>
              <div className="rounded-2xl border border-line bg-cream/60 p-6">
                <p className="text-[0.78rem] font-medium text-ink">{t("contactPage.walkTitle")}</p>
                <p className="mt-1.5 text-[0.78rem] leading-relaxed text-muted">
                  {t("contactPage.walkBody")}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
