import { useI18n } from "../../i18n/LanguageProvider";
import type { DictKey } from "../../i18n/dictionary";
import type { IconName } from "../../lib/types";
import { Icon } from "../ui/Icons";

const items: { icon: IconName | "user" | "globe" | "calendar"; title: DictKey; body: DictKey }[] = [
  { icon: "user", title: "trust.privateTitle", body: "trust.privateBody" },
  { icon: "calendar", title: "trust.sameDayTitle", body: "trust.sameDayBody" },
  { icon: "stethoscope", title: "trust.specialistsTitle", body: "trust.specialistsBody" },
  { icon: "globe", title: "trust.languagesTitle", body: "trust.languagesBody" },
];

export function TrustStrip() {
  const { t } = useI18n();
  return (
    <section className="border-y border-line/80 bg-cream/50">
      <div className="shell grid grid-cols-1 gap-y-7 py-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
        {items.map((item, index) => (
          <div
            key={item.title}
            className={`flex gap-3.5 lg:px-7 ${
              index === 0 ? "lg:pl-0" : "lg:border-l lg:border-line"
            } ${index === 3 ? "lg:pr-0" : ""}`}
          >
            <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper text-forest">
              <Icon name={item.icon} size={16} />
            </span>
            <div>
              <p className="text-[0.86rem] font-medium text-ink">{t(item.title)}</p>
              <p className="mt-1 max-w-[15rem] text-[0.78rem] leading-relaxed text-muted">
                {t(item.body)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
