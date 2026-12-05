import { useState } from "react";
import { faqs } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { Icon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";

export function FaqSection() {
  const { t, tx } = useI18n();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="pb-20 sm:pb-24 lg:pb-28">
      <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow">{t("faq.eyebrow")}</p>
            <h2 className="mt-6 max-w-sm text-balance font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-light leading-[1.08] tracking-[-0.02em] text-ink">
              {t("faq.title")}
            </h2>
            <p className="mt-6 text-[0.9rem] text-muted">{t("faq.still")}</p>
            <a
              href="#receptionist"
              className="mt-3 inline-flex items-center gap-2 text-[0.85rem] font-medium text-forest link-underline"
            >
              <Icon name="sparkle" size={15} className="text-brass" />
              {t("faq.ask")}
            </a>
          </div>
        </Reveal>

        <div>
          {faqs.map((faq, index) => {
            const isOpen = open === index;
            return (
              <Reveal key={faq.q.en} delay={index * 40}>
                <div className="border-t border-line last:border-b">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-6 py-5 text-left"
                  >
                    <span className={`text-[0.98rem] leading-snug transition-colors ${isOpen ? "text-forest" : "text-ink"}`}>
                      {tx(faq.q)}
                    </span>
                    <span
                      className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? "border-forest bg-forest text-paper"
                          : "border-line-strong text-muted"
                      }`}
                    >
                      <Icon name={isOpen ? "minus" : "plus"} size={13} />
                    </span>
                  </button>
                  <div
                    className="grid transition-all duration-500 ease-out"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-6 pr-10 text-[0.88rem] leading-relaxed text-muted">
                        {tx(faq.a)}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
