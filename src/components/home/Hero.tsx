import { Link } from "react-router-dom";
import { doctors } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { Icon } from "../ui/Icons";

export function Hero() {
  const { t, tx } = useI18n();

  return (
    <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-24 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(138,162,140,0.16),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-24 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(180,138,76,0.12),transparent_62%)]"
      />

      <div className="shell relative grid items-center gap-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-16">
        <div className="animate-fade-up">
          <p className="eyebrow">{t("hero.eyebrow")}</p>

          <h1 className="mt-6 text-balance font-display text-[clamp(2.75rem,5.6vw,4.6rem)] font-light leading-[0.99] tracking-[-0.025em] text-ink">
            <span className="block">{t("hero.titleA")}</span>
            <span className="block italic text-forest">{t("hero.titleB")}</span>
          </h1>

          <p className="mt-7 max-w-[34rem] text-pretty text-[1.02rem] leading-relaxed text-muted">
            {t("hero.sub")}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/appointments" className="btn btn-primary btn-lg">
              {t("hero.ctaBook")}
              <Icon name="arrowRight" size={17} />
            </Link>
            <a href="#receptionist" className="btn btn-secondary btn-lg">
              <Icon name="sparkle" size={17} className="text-brass" />
              {t("hero.ctaChat")}
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3">
            <div className="flex -space-x-2.5">
              {doctors.slice(0, 3).map((doctor) => (
                <img
                  key={doctor.id}
                  src={doctor.photo}
                  alt=""
                  className="h-9 w-9 rounded-full border-2 border-paper object-cover"
                  loading="lazy"
                />
              ))}
            </div>
            <div>
              <div className="flex items-center gap-0.5 text-brass" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((star) => (
                  <Icon key={star} name="star" size={12} fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <p className="mt-1 text-[0.75rem] leading-tight text-muted">
                {t("hero.proof")}
              </p>
            </div>
          </div>
        </div>

        <div className="relative animate-fade-up pb-4 [animation-delay:180ms] sm:pb-0">
          <div className="relative overflow-hidden rounded-[32px] border border-line bg-paper-2 shadow-lift">
            <img
              src="/images/clinic-reception.jpg"
              alt={t("hero.card.photoAlt")}
              fetchPriority="high"
              className="aspect-[5/6] w-full object-cover sm:aspect-[4/3] lg:aspect-[4/5]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/35 via-transparent to-transparent" />
            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/80 px-3 py-1.5 text-[0.68rem] font-medium text-forest backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5C9B6B]" />
              {t("header.openToday")}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="absolute -right-2 top-6 grid h-[84px] w-[84px] place-items-center rounded-full border border-brass/40 bg-paper/90 text-center shadow-soft backdrop-blur sm:-right-4"
          >
            <div>
              <p className="text-[0.46rem] font-medium uppercase tracking-[0.18em] text-brass">
                {t("hero.card.sealTop")}
              </p>
              <p className="font-display text-[0.9rem] leading-tight text-forest">CarePoint</p>
              <p className="text-[0.46rem] font-medium uppercase tracking-[0.16em] text-brass">
                {t("hero.card.sealBottom")}
              </p>
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-line bg-cream p-4 shadow-lift sm:absolute sm:-bottom-8 sm:-left-6 sm:mt-0 sm:w-[282px]">
            <div className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-forest text-paper">
                <Icon name="sparkle" size={14} />
              </span>
              <div className="leading-tight">
                <p className="text-[0.74rem] font-medium text-ink">{t("hero.card.aiTitle")}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[0.6rem] text-muted">
                  <span className="h-1 w-1 rounded-full bg-[#5C9B6B]" />
                  {t("chat.online")}
                </p>
              </div>
            </div>
            <p className="mt-3 rounded-xl rounded-tl-sm border border-line bg-paper px-3 py-2 text-[0.75rem] leading-snug text-ink-soft">
              {t("hero.card.aiBody")}
            </p>
            <p className="ml-5 mt-2 rounded-xl rounded-tr-sm bg-forest px-3 py-2 text-[0.75rem] leading-snug text-paper">
              {t("hero.card.aiReply")}
            </p>
            <a
              href="#receptionist"
              className="mt-3 inline-flex items-center gap-1.5 text-[0.72rem] font-medium text-forest hover:text-forest-mid"
            >
              {t("hero.card.aiCta")}
              <Icon name="arrowRight" size={13} />
            </a>
            <span className="sr-only">{tx(doctors[0]?.shortSpecialty ?? "")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
