import { Link } from "react-router-dom";
import { clinic } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { Icon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";

export function CtaBand() {
  const { t } = useI18n();
  return (
    <section className="pb-20 sm:pb-24 lg:pb-28">
      <div className="shell">
        <Reveal>
          <div className="grain relative overflow-hidden rounded-[32px] bg-forest px-6 py-12 text-paper sm:px-10 sm:py-14 lg:px-16 lg:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(251,248,241,0.14),transparent_65%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 left-1/3 h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(180,138,76,0.18),transparent_65%)]"
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <div>
                <p className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-paper/45">
                  {t("hours.eyebrow")} · {t("nav.appointments")}
                </p>
                <h2 className="mt-5 max-w-xl text-balance font-display text-[clamp(2.2rem,4.2vw,3.5rem)] font-light leading-[1.02] tracking-[-0.025em]">
                  {t("cta.title")}
                </h2>
                <p className="mt-5 max-w-md text-[0.92rem] leading-relaxed text-paper/60">
                  {t("cta.body")}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                <Link to="/appointments" className="btn btn-cream btn-lg">
                  {t("action.book")}
                  <Icon name="arrowRight" size={16} />
                </Link>
                <a
                  href={clinic.phoneHref}
                  className="btn btn-lg border border-paper/25 text-paper transition-colors hover:bg-paper/10"
                >
                  <Icon name="phone" size={16} />
                  {t("action.call")}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
