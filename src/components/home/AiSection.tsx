import { clinic } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { ChatPanel } from "../chat/ChatPanel";
import { Icon } from "../ui/Icons";

const bullets = [
  { icon: "calendar", title: "ai.b1t", body: "ai.b1b" },
  { icon: "globe", title: "ai.b2t", body: "ai.b2b" },
  { icon: "shield", title: "ai.b3t", body: "ai.b3b" },
] as const;

export function AiSection() {
  const { t } = useI18n();
  return (
    <section
      id="receptionist"
      className="grain relative scroll-mt-24 overflow-hidden bg-forest-deep py-20 text-paper sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(138,162,140,0.18),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(180,138,76,0.14),transparent_65%)]"
      />

      <div className="shell relative grid items-start gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
        <div className="lg:pt-4">
          <p className="eyebrow eyebrow-inverse">{t("ai.eyebrow")}</p>
          <h2 className="mt-6 max-w-xl text-balance font-display text-[clamp(2.1rem,3.8vw,3.2rem)] font-light leading-[1.05] tracking-[-0.02em] text-paper">
            {t("ai.title")}
          </h2>
          <p className="mt-6 max-w-lg text-[0.95rem] leading-relaxed text-paper/60">{t("ai.body")}</p>

          <div className="mt-9 space-y-6">
            {bullets.map((bullet) => (
              <div key={bullet.title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-paper/15 text-[#C9C3A8]">
                  <Icon name={bullet.icon} size={17} />
                </span>
                <div>
                  <p className="text-[0.9rem] font-medium text-paper">{t(bullet.title)}</p>
                  <p className="mt-1 max-w-sm text-[0.82rem] leading-relaxed text-paper/50">
                    {t(bullet.body)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9 max-w-lg rounded-2xl border border-paper/12 bg-paper/[0.045] p-5">
            <div className="flex items-start gap-3">
              <Icon name="shield" size={17} className="mt-0.5 shrink-0 text-brass" />
              <div>
                <p className="text-[0.86rem] font-medium text-paper">{t("ai.safetyTitle")}</p>
                <p className="mt-1.5 text-[0.8rem] leading-relaxed text-paper/55">
                  {t("ai.safetyBody")}
                </p>
              </div>
            </div>
          </div>

          <a
            href={clinic.phoneHref}
            className="mt-7 inline-flex items-center gap-2 text-[0.85rem] text-paper/70 transition-colors hover:text-paper"
          >
            <Icon name="phone" size={15} />
            {t("ai.human")}
            <span className="text-paper/40">{clinic.phone}</span>
          </a>
        </div>

        <div className="animate-fade-up [animation-delay:120ms]">
          <ChatPanel />
          <p className="mt-3 px-2 text-center text-[0.65rem] leading-relaxed text-paper/35">
            {t("ai.demoNote")}
          </p>
        </div>
      </div>
    </section>
  );
}
