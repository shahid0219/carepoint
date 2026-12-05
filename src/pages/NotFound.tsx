import { Link } from "react-router-dom";
import { Icon } from "../components/ui/Icons";
import { useI18n } from "../i18n/LanguageProvider";

export function NotFound() {
  const { t } = useI18n();
  return (
    <section className="flex min-h-[70vh] items-center justify-center px-6 pb-20 pt-32 text-center">
      <div>
        <p className="eyebrow justify-center">404</p>
        <h1 className="mt-6 font-display text-[clamp(2rem,5vw,3.4rem)] font-light text-ink">
          {t("confirmed.missing")}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[0.9rem] leading-relaxed text-muted">
          {t("confirmed.missingBody")}
        </p>
        <Link to="/" className="btn btn-primary mt-7">
          <Icon name="arrowLeft" size={15} />
          {t("action.backHome")}
        </Link>
      </div>
    </section>
  );
}
