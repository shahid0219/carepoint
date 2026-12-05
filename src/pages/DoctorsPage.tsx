import { Link } from "react-router-dom";
import { PageHeader } from "../components/layout/PageHeader";
import { Icon } from "../components/ui/Icons";
import { Reveal } from "../components/ui/Reveal";
import { clinic, doctors } from "../data/clinic";
import { useI18n } from "../i18n/LanguageProvider";
import { formatDayNumbers } from "../lib/schedule";

export function DoctorsPage() {
  const { t, tx, lang } = useI18n();

  return (
    <section>
      <PageHeader
        eyebrow={t("doctorsPage.eyebrow")}
        title={t("doctorsPage.title")}
        body={t("doctorsPage.body")}
        aside={
          <>
            <Link to="/appointments" className="btn btn-primary">
              {t("action.book")}
              <Icon name="arrowRight" size={16} />
            </Link>
            <a href={clinic.phoneHref} className="btn btn-secondary">
              <Icon name="phone" size={15} />
              {clinic.phone}
            </a>
          </>
        }
      />

      <section className="pb-20 sm:pb-24 lg:pb-28">
        <div className="shell">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {doctors.map((doctor, index) => (
              <Reveal key={doctor.id} delay={index * 50} className="h-full">
                <article
                  id={doctor.id}
                  className="card card-hover group flex h-full scroll-mt-28 flex-col overflow-hidden"
                >
                  <div className="relative shrink-0 overflow-hidden bg-paper-3">
                    <img
                      src={doctor.photo}
                      alt={`${t("doctors.photoAlt")} ${tx(doctor.name)}`}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover object-[50%_20%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/80 px-3 py-1 text-[0.6rem] font-medium uppercase tracking-[0.12em] text-forest backdrop-blur">
                      {doctor.years}+ {t("doctors.years")}
                    </span>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-forest-deep/45 to-transparent" />
                    <span className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5 text-[0.66rem] text-paper/90">
                      <Icon name="calendar" size={12} />
                      {formatDayNumbers(doctor, lang)}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-[1.3rem] leading-tight text-ink">
                          {tx(doctor.name)}
                        </h2>
                        <p className="mt-1 text-[0.8rem] leading-snug text-muted">
                          {tx(doctor.specialty)}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-line bg-paper px-2.5 py-1 text-[0.66rem] text-ink-soft">
                        ₹{doctor.fee}
                      </span>
                    </div>

                    <p className="mt-2 text-[0.66rem] uppercase leading-relaxed tracking-[0.1em] text-muted/70">
                      {doctor.degrees}
                    </p>

                    <p className="mt-4 text-[0.85rem] leading-relaxed text-ink-soft">
                      {tx(doctor.bio)}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {doctor.focus.map((item) => (
                        <span
                          key={item.en}
                          className="rounded-full border border-line bg-cream px-2.5 py-1 text-[0.68rem] text-ink-soft"
                        >
                          {tx(item)}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto pt-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                        <span className="text-[0.7rem] text-muted">
                          <span className="uppercase tracking-[0.1em] text-muted/70">
                            {t("doctorsPage.languages")}
                          </span>{" "}
                          {doctor.languages.map((language) => tx(language)).join(", ")}
                        </span>
                        <Link
                          to={`/appointments?doctor=${doctor.id}`}
                          className="btn btn-primary btn-sm"
                        >
                          {t("doctorsPage.book")}
                          <Icon name="arrowRight" size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </section>
  );
}
