import { useI18n } from "../../i18n/LanguageProvider";
import { Reveal } from "../ui/Reveal";

const pillars = [
  { number: "01", title: "approach.p1t", body: "approach.p1b" },
  { number: "02", title: "approach.p2t", body: "approach.p2b" },
  { number: "03", title: "approach.p3t", body: "approach.p3b" },
] as const;

export function Approach() {
  const { t } = useI18n();
  return (
    <section className="py-20 sm:py-24 lg:py-28">
      <div className="shell grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow">{t("approach.eyebrow")}</p>
          <h2 className="mt-6 max-w-lg text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] font-light leading-[1.07] tracking-[-0.02em] text-ink">
            {t("approach.title")}
          </h2>
          <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-muted">
            {t("approach.body")}
          </p>
        </Reveal>

        <div>
          {pillars.map((pillar, index) => (
            <Reveal key={pillar.number} delay={index * 90}>
              <div className="group grid grid-cols-[auto_1fr] gap-5 border-t border-line py-7 last:border-b sm:gap-8">
                <span className="font-display text-[0.95rem] text-brass">{pillar.number}</span>
                <div>
                  <h3 className="font-display text-[1.3rem] leading-snug text-ink">
                    {t(pillar.title)}
                  </h3>
                  <p className="mt-2 max-w-md text-[0.88rem] leading-relaxed text-muted">
                    {t(pillar.body)}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
