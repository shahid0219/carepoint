import { Link } from "react-router-dom";
import { services } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { Icon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";

export function ServicesPreview() {
  const { t, tx } = useI18n();
  return (
    <section id="services" className="bg-paper-2 py-20 sm:py-24 lg:py-28">
      <div className="shell">
        <Reveal className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
          <div>
            <p className="eyebrow">{t("services.eyebrow")}</p>
            <h2 className="mt-6 max-w-xl text-balance font-display text-[clamp(2rem,3.8vw,3.2rem)] font-light leading-[1.07] tracking-[-0.02em] text-ink">
              {t("services.title")}
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-md text-[0.95rem] leading-relaxed text-muted">{t("services.body")}</p>
            <Link
              to="/services"
              className="mt-5 inline-flex items-center gap-2 text-[0.85rem] font-medium text-forest link-underline"
            >
              {t("action.viewAllServices")}
              <Icon name="arrowRight" size={15} />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={index * 60}>
              <Link
                to={`/services#${service.id}`}
                className="card card-hover group flex h-full flex-col p-6 sm:p-7"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-forest-soft text-forest transition-colors duration-500 group-hover:bg-forest group-hover:text-paper">
                    <Icon name={service.icon} size={19} />
                  </span>
                  <Icon
                    name="arrowUpRight"
                    size={17}
                    className="text-line-strong transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest"
                  />
                </div>
                <h3 className="mt-6 font-display text-[1.28rem] leading-snug text-ink">
                  {tx(service.title)}
                </h3>
                <p className="mt-2.5 flex-1 text-[0.85rem] leading-relaxed text-muted">
                  {tx(service.blurb)}
                </p>
                <ul className="mt-5 space-y-1.5 border-t border-line pt-4">
                  {service.includes.slice(0, 2).map((item) => (
                    <li key={item.en} className="flex items-start gap-2 text-[0.76rem] text-ink-soft">
                      <Icon name="check" size={12} className="mt-0.5 shrink-0 text-brass" />
                      {tx(item)}
                    </li>
                  ))}
                </ul>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal delay={80}>
          <p className="mt-8 text-[0.8rem] leading-relaxed text-muted/90">{t("services.note")}</p>
        </Reveal>
      </div>
    </section>
  );
}
