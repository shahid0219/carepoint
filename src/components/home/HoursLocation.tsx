import { Link } from "react-router-dom";
import { clinic, clinicHours } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { Icon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";

export function ClinicMap({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 520 300" className="h-full w-full" role="img" aria-label={label}>
      <rect width="520" height="300" fill="#EFE7D6" />
      <g fill="#E6DCC8">
        <rect x="14" y="16" width="118" height="72" rx="8" />
        <rect x="156" y="16" width="150" height="72" rx="8" />
        <rect x="330" y="16" width="92" height="72" rx="8" />
        <rect x="446" y="16" width="60" height="72" rx="8" />
        <rect x="14" y="118" width="118" height="86" rx="8" />
        <rect x="330" y="118" width="92" height="86" rx="8" />
        <rect x="446" y="118" width="60" height="86" rx="8" />
        <rect x="14" y="234" width="118" height="52" rx="8" />
        <rect x="156" y="234" width="150" height="52" rx="8" />
        <rect x="330" y="234" width="92" height="52" rx="8" />
        <rect x="446" y="234" width="60" height="52" rx="8" />
      </g>

      <rect x="156" y="118" width="150" height="86" rx="14" fill="#DCE5D5" />
      <g fill="#B9CBB2">
        <circle cx="190" cy="146" r="9" />
        <circle cx="226" cy="164" r="12" />
        <circle cx="268" cy="140" r="8" />
        <circle cx="258" cy="182" r="10" />
      </g>

      <g stroke="#FBF8F1" strokeLinecap="round">
        <path d="M0 104h520" strokeWidth="18" />
        <path d="M0 220h520" strokeWidth="12" />
        <path d="M142 0v300" strokeWidth="12" />
        <path d="M316 0v300" strokeWidth="18" />
        <path d="M436 0v300" strokeWidth="10" />
        <path d="M0 292h520" strokeWidth="8" />
      </g>

      <path
        d="M0 258c80 0 90-38 160-38s92 30 150 30 70-16 100-16 60 8 110 8"
        fill="none"
        stroke="#B48A4C"
        strokeWidth="3"
        strokeDasharray="2 7"
        strokeLinecap="round"
        opacity="0.7"
      />

      <g fill="#8C9A8E" fontFamily="Inter Tight, sans-serif" fontSize="9" letterSpacing="1.3">
        <text x="26" y="112" transform="rotate(0 26 112)">
          PALM GROVE PARK
        </text>
        <text x="348" y="110">
          100 FT ROAD
        </text>
        <text x="150" y="288">
          PALM GROVE ROAD
        </text>
        <text x="24" y="250">
          METRO · 240M
        </text>
      </g>

      <g>
        <circle cx="316" cy="178" r="26" fill="#123B2C" opacity="0.08" />
        <circle cx="316" cy="178" r="16" fill="#123B2C" opacity="0.14" />
        <circle cx="316" cy="178" r="10" fill="#123B2C" />
        <circle cx="316" cy="178" r="3.4" fill="#FBF8F1" />
      </g>

      <g transform="translate(332 150)">
        <rect width="118" height="32" rx="8" fill="#FBF8F1" opacity="0.95" />
        <text
          x="12"
          y="20"
          fill="#123B2C"
          fontFamily="Inter Tight, sans-serif"
          fontSize="10.5"
          fontWeight="600"
        >
          CarePoint Clinic
        </text>
      </g>
    </svg>
  );
}

export function HoursLocation() {
  const { t, tx, lang } = useI18n();
  const today = new Date().getDay();
  const addressLines = lang === "hi" ? clinic.address.linesHi : clinic.address.lines;

  return (
    <section className="bg-paper-2 py-20 sm:py-24 lg:py-28">
      <div className="shell">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">{t("hours.eyebrow")}</p>
          <h2 className="mt-6 text-balance font-display text-[clamp(2rem,3.8vw,3.2rem)] font-light leading-[1.07] tracking-[-0.02em] text-ink">
            {t("hours.title")}
          </h2>
          <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-muted">{t("hours.body")}</p>
        </Reveal>

        <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          <Reveal>
            <div className="card flex h-full flex-col p-6 sm:p-8">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[0.62rem] font-medium uppercase tracking-[0.18em] text-muted">
                    {t("hours.morning")} · {t("hours.evening")}
                  </p>
                  <p className="mt-2 font-display text-[1.5rem] text-ink">
                    {tx(clinicHours.weekdays)}
                  </p>
                </div>
                <Icon name="clock" size={20} className="text-brass" />
              </div>

              <div className="mt-7 space-y-4">
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
                  <span className="text-[0.85rem] text-muted">{t("hours.morning")}</span>
                  <span className="text-[0.92rem] font-medium tabular-nums text-ink">
                    {tx(clinicHours.morning)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
                  <span className="text-[0.85rem] text-muted">{t("hours.evening")}</span>
                  <span className="text-[0.92rem] font-medium tabular-nums text-ink">
                    {tx(clinicHours.evening)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="flex items-center gap-2 text-[0.85rem] text-muted">
                    {t("hours.sunday")}
                    {today === 0 && (
                      <span className="rounded-full bg-brass-soft px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.1em] text-[#8A6626]">
                        {t("hours.today")}
                      </span>
                    )}
                  </span>
                  <span className="text-[0.92rem] font-medium text-ink">
                    {tx(clinicHours.sunday)}
                  </span>
                </div>
              </div>

              <div className="mt-auto pt-8">
                <div className="rounded-2xl bg-forest-soft/70 p-4">
                  <p className="flex items-center gap-2 text-[0.8rem] font-medium text-forest">
                    <Icon name="sparkle" size={14} className="text-brass" />
                    {t("hours.ai")}
                  </p>
                  <p className="mt-1.5 text-[0.74rem] leading-relaxed text-forest/65">
                    {tx(clinicHours.reception)}
                  </p>
                </div>
                <p className="mt-4 text-[0.72rem] leading-relaxed text-muted/90">{t("hours.note")}</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <div className="card flex h-full flex-col overflow-hidden">
              <div className="relative h-[220px] w-full overflow-hidden border-b border-line sm:h-[250px]">
                <ClinicMap label={t("location.mapAlt")} />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[0.62rem] font-medium uppercase tracking-[0.18em] text-muted">
                      {t("location.addressLabel")}
                    </p>
                    <address className="mt-2 text-[0.95rem] not-italic leading-relaxed text-ink">
                      {addressLines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-[0.66rem] text-muted">
                    <Icon name="mapPin" size={12} className="text-forest" />
                    {lang === "hi" ? "मेट्रो से 2 मिनट" : "2 min from metro"}
                  </span>
                </div>

                <p className="mt-3 text-[0.8rem] leading-relaxed text-muted">
                  {tx(clinic.address.landmark)}
                </p>

                <dl className="mt-6 grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
                  <div>
                    <dt className="text-[0.72rem] font-medium uppercase tracking-[0.1em] text-ink-soft">
                      {t("location.parkingTitle")}
                    </dt>
                    <dd className="mt-1.5 text-[0.78rem] leading-relaxed text-muted">
                      {t("location.parkingBody")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.72rem] font-medium uppercase tracking-[0.1em] text-ink-soft">
                      {t("location.accessibleTitle")}
                    </dt>
                    <dd className="mt-1.5 text-[0.78rem] leading-relaxed text-muted">
                      {t("location.accessibleBody")}
                    </dd>
                  </div>
                </dl>

                <div className="mt-auto flex flex-wrap gap-2 pt-6">
                  <a
                    href={clinic.address.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <Icon name="mapPin" size={14} />
                    {t("action.directions")}
                  </a>
                  <Link to="/contact" className="btn btn-secondary btn-sm">
                    {t("nav.contact")}
                    <Icon name="arrowRight" size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
