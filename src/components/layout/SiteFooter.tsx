import { Link } from "react-router-dom";
import { clinic, clinicHours } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { Icon, LogoMark } from "../ui/Icons";

const explore = [
  { to: "/doctors", key: "nav.doctors" },
  { to: "/services", key: "nav.services" },
  { to: "/appointments", key: "nav.appointments" },
  { to: "/contact", key: "nav.contact" },
] as const;

export function SiteFooter() {
  const { t, tx, lang } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="grain relative overflow-hidden bg-forest-deep text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(138,162,140,0.22),transparent_65%)]"
      />
      <div className="shell relative py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.9fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3" aria-label="CarePoint Clinic — home">
              <LogoMark className="h-10 w-10" inverse />
              <span className="leading-none">
                <span className="block font-display text-[1.35rem] text-paper">CarePoint</span>
                <span className="mt-1.5 block text-[0.53rem] font-medium uppercase tracking-[0.27em] text-paper/45">
                  Clinic · Indiranagar
                </span>
              </span>
            </Link>
            <p className="mt-6 max-w-xs text-[0.9rem] leading-relaxed text-paper/55">
              {t("footer.tagline")}
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-paper/12 px-3 py-1.5 text-[0.68rem] uppercase tracking-[0.14em] text-paper/45">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7FB08C]" />
              {t("hours.ai")}
            </p>
          </div>

          <div>
            <h2 className="text-[0.66rem] font-medium uppercase tracking-[0.22em] text-paper/40">
              {t("footer.explore")}
            </h2>
            <ul className="mt-5 space-y-3">
              {explore.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[0.9rem] text-paper/70 transition-colors hover:text-paper"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[0.66rem] font-medium uppercase tracking-[0.22em] text-paper/40">
              {t("footer.visit")}
            </h2>
            <address className="mt-5 space-y-1 text-[0.9rem] not-italic leading-relaxed text-paper/70">
              {(lang === "hi" ? clinic.address.linesHi : clinic.address.lines).map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <div className="mt-5 space-y-1 text-[0.85rem] text-paper/55">
              <p>
                {tx(clinicHours.weekdays)} · {tx(clinicHours.morning)}
              </p>
              <p>{tx(clinicHours.evening)}</p>
              <p className="text-paper/40">
                {tx(clinicHours.sunday)} · {t("hours.sunday")}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-[0.66rem] font-medium uppercase tracking-[0.22em] text-paper/40">
              {t("footer.contact")}
            </h2>
            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={clinic.phoneHref}
                  className="flex items-center gap-2.5 text-[0.9rem] text-paper/70 transition-colors hover:text-paper"
                >
                  <Icon name="phone" size={15} />
                  {clinic.phone}
                </a>
              </li>
              <li>
                <a
                  href={clinic.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 text-[0.9rem] text-paper/70 transition-colors hover:text-paper"
                >
                  <Icon name="whatsapp" size={15} />
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${clinic.email}`}
                  className="flex items-center gap-2.5 text-[0.9rem] text-paper/70 transition-colors hover:text-paper"
                >
                  <Icon name="mail" size={15} />
                  {clinic.email}
                </a>
              </li>
            </ul>
            <p className="mt-6 text-[0.8rem] leading-relaxed text-paper/45">
              {t("footer.emergency")}
            </p>
          </div>
        </div>

        <div className="mt-14 border-t border-paper/10 pt-7">
          <p className="max-w-3xl text-[0.72rem] leading-relaxed text-paper/38">
            {t("footer.disclaimer")}
          </p>
          <div className="mt-6 flex flex-col gap-3 text-[0.7rem] uppercase tracking-[0.14em] text-paper/35 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} CarePoint Clinic. {t("footer.rights")}
            </p>
            <p>{t("footer.demo")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
