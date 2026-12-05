import { testimonials } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { Icon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";

export function Testimonials() {
  const { t, tx } = useI18n();
  return (
    <section className="py-20 sm:py-24 lg:py-28">
      <div className="shell">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">{t("testimonials.eyebrow")}</p>
          <h2 className="mt-6 text-balance font-display text-[clamp(2rem,3.8vw,3.2rem)] font-light leading-[1.07] tracking-[-0.02em] text-ink">
            {t("testimonials.title")}
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Reveal key={testimonial.name.en} delay={index * 80}>
              <figure className="card flex h-full flex-col p-6 sm:p-7">
                <Icon name="quote" size={22} className="text-brass/70" />
                <blockquote className="mt-5 flex-1 font-display text-[1.05rem] font-light leading-relaxed text-ink-soft">
                  {tx(testimonial.quote)}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-forest-soft text-[0.72rem] font-medium text-forest">
                    {tx(testimonial.name).slice(0, 2)}
                  </span>
                  <div>
                    <p className="text-[0.82rem] font-medium text-ink">{tx(testimonial.name)}</p>
                    <p className="text-[0.7rem] text-muted">{tx(testimonial.context)}</p>
                  </div>
                  <div className="ml-auto flex items-center gap-0.5 text-brass" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <Icon key={star} name="star" size={10} fill="currentColor" strokeWidth={0} />
                    ))}
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
