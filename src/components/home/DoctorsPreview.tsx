import { Link } from "react-router-dom";
import { doctors } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatDayNumbers } from "../../lib/schedule";
import type { Doctor } from "../../lib/types";
import { Icon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const { t, tx, lang } = useI18n();
  return (
    <article className="group">
      <Link
        to={`/doctors#${doctor.id}`}
        className="relative block overflow-hidden rounded-[22px] border border-line bg-paper-3"
        aria-label={`${tx(doctor.name)} — ${tx(doctor.specialty)}`}
      >
        <img
          src={doctor.photo}
          alt={`${t("doctors.photoAlt")} ${tx(doctor.name)}`}
          loading="lazy"
          className="aspect-[4/5] w-full object-cover object-[50%_20%] transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-forest-deep/45 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-white/40 bg-white/80 px-2.5 py-1 text-[0.58rem] font-medium uppercase tracking-[0.12em] text-forest backdrop-blur">
          {doctor.years}+ {t("doctors.years")}
        </span>
        <span className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 text-[0.68rem] text-paper/90">
          <Icon name="calendar" size={12} />
          {formatDayNumbers(doctor, lang)}
        </span>
      </Link>

      <div className="mt-4">
        <h3 className="font-display text-[1.22rem] leading-tight text-ink">{tx(doctor.name)}</h3>
        <p className="mt-1 text-[0.78rem] leading-snug text-muted">{tx(doctor.specialty)}</p>
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
          <span className="text-[0.68rem] uppercase tracking-[0.12em] text-muted/80">
            ₹{doctor.fee}
          </span>
          <Link
            to={`/appointments?doctor=${doctor.id}`}
            className="inline-flex items-center gap-1.5 text-[0.76rem] font-medium text-forest transition-colors hover:text-forest-mid"
          >
            {t("action.book")}
            <Icon name="arrowRight" size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function DoctorsPreview() {
  const { t } = useI18n();
  return (
    <section className="py-20 sm:py-24 lg:py-28">
      <div className="shell">
        <Reveal className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
          <div>
            <p className="eyebrow">{t("doctors.eyebrow")}</p>
            <h2 className="mt-6 max-w-xl text-balance font-display text-[clamp(2rem,3.8vw,3.2rem)] font-light leading-[1.07] tracking-[-0.02em] text-ink">
              {t("doctors.title")}
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-md text-[0.95rem] leading-relaxed text-muted">{t("doctors.body")}</p>
            <Link
              to="/doctors"
              className="mt-5 inline-flex items-center gap-2 text-[0.85rem] font-medium text-forest link-underline"
            >
              {t("action.viewAllDoctors")}
              <Icon name="arrowRight" size={15} />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {doctors.map((doctor, index) => (
            <Reveal key={doctor.id} delay={index * 70}>
              <DoctorCard doctor={doctor} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
