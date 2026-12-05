import type { ReactNode } from "react";
import { useI18n } from "../../i18n/LanguageProvider";

export function PageHeader({
  eyebrow,
  title,
  body,
  aside,
}: {
  eyebrow: string;
  title: string;
  body: string;
  aside?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden pb-12 pt-32 sm:pt-36 lg:pb-16 lg:pt-44">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-0 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(180,138,76,0.10),transparent_65%)]"
      />
      <div className="shell relative">
        <p className="eyebrow">{eyebrow}</p>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
          <div>
            <h1 className="text-balance font-display text-[clamp(2.4rem,5vw,4rem)] font-light leading-[1.03] tracking-[-0.02em] text-ink">
              {title}
            </h1>
            {aside && <div className="mt-7 flex flex-wrap items-center gap-3">{aside}</div>}
          </div>
          <p className="max-w-md text-pretty text-[0.98rem] leading-relaxed text-muted lg:pb-2">
            {body}
          </p>
        </div>
        <p className="mt-8 text-[0.66rem] uppercase tracking-[0.18em] text-muted/70">
          {t("common.allTimes")}
        </p>
      </div>
    </section>
  );
}
