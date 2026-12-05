import { Link } from "react-router-dom";
import { PageHeader } from "../components/layout/PageHeader";
import { CtaBand } from "../components/home/CtaBand";
import { Icon } from "../components/ui/Icons";
import { Reveal } from "../components/ui/Reveal";
import { services } from "../data/clinic";
import { useI18n } from "../i18n/LanguageProvider";

export function ServicesPage() {
  const { t, tx } = useI18n();

  return (
    <>
      <PageHeader
        eyebrow={t("servicesPage.eyebrow")}
        title={t("servicesPage.title")}
        body={t("servicesPage.body")}
        aside={
          <Link to="/appointments" className="btn btn-primary">
            {t("action.book")}
            <Icon name="arrowRight" size={16} />
          </Link>
        }
      />

      <section className="pb-16 sm:pb-20">
        <div className="shell">
          <div className="grid gap-5 lg:grid-cols-2">
            {services.map((service, index) => (
              <Reveal key={service.id} delay={index * 50}>
                <article
                  id={service.id}
                  className="card card-hover group flex h-full scroll-mt-28 flex-col p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-forest-soft text-forest transition-colors duration-500 group-hover:bg-forest group-hover:text-paper">
                      <Icon name={service.icon} size={21} />
                    </span>
                    <span className="font-display text-[0.8rem] text-brass">
                      0{index + 1}
                    </span>
                  </div>
                  <h2 className="mt-6 font-display text-[1.5rem] leading-snug text-ink">
                    {tx(service.title)}
                  </h2>
                  <p className="mt-3 text-[0.9rem] leading-relaxed text-muted">
                    {tx(service.blurb)}
                  </p>

                  <div className="mt-6 border-t border-line pt-5">
                    <p className="text-[0.6rem] font-medium uppercase tracking-[0.16em] text-muted">
                      {t("services.includesLabel")}
                    </p>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {service.includes.map((item) => (
                        <li
                          key={item.en}
                          className="flex items-start gap-2 text-[0.8rem] leading-snug text-ink-soft"
                        >
                          <Icon name="check" size={13} className="mt-0.5 shrink-0 text-brass" />
                          {tx(item)}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-6">
                    <span className="text-[0.7rem] uppercase tracking-[0.12em] text-muted/80">
                      {t("services.from")} ₹850
                    </span>
                    <Link
                      to="/appointments"
                      className="inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-forest hover:text-forest-mid"
                    >
                      {t("action.book")}
                      <Icon name="arrowRight" size={14} />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={60}>
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-cream/60 p-5 sm:flex-row sm:items-center sm:p-6">
              <p className="max-w-2xl text-[0.82rem] leading-relaxed text-muted">
                {t("servicesPage.note")}
              </p>
              <Link
                to="/#receptionist"
                className="shrink-0 text-[0.8rem] font-medium text-forest link-underline"
              >
                {t("action.askAi")}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
