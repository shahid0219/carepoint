import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { clinic } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { useScrolled } from "../../hooks/useReveal";
import type { Lang } from "../../lib/types";
import { Icon, LogoMark } from "../ui/Icons";

const links = [
  { to: "/", key: "nav.home" },
  { to: "/doctors", key: "nav.doctors" },
  { to: "/services", key: "nav.services" },
  { to: "/appointments", key: "nav.appointments" },
  { to: "/contact", key: "nav.contact" },
] as const;

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t("header.language")}
      className="flex items-center gap-0.5 rounded-full border border-line bg-cream/80 p-0.5"
    >
      {(["en", "hi"] as Lang[]).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`rounded-full px-2.5 py-1 text-[0.72rem] font-medium transition-colors duration-300 ${
            lang === code ? "bg-forest text-paper" : "text-muted hover:text-forest"
          } ${compact ? "" : "min-w-[2.4rem]"}`}
        >
          {code === "en" ? "EN" : "हिं"}
        </button>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const { t } = useI18n();
  const scrolled = useScrolled(10);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled
            ? "border-b border-line/80 bg-paper/90 backdrop-blur-xl"
            : "bg-gradient-to-b from-paper via-paper/70 to-transparent"
        }`}
      >
        <div className="shell flex h-[74px] items-center justify-between gap-3 lg:h-[86px]">
          <Link to="/" className="group flex items-center gap-3" aria-label="CarePoint Clinic — home">
            <LogoMark className="h-10 w-10 text-forest transition-transform duration-500 group-hover:-rotate-6" />
            <span className="leading-none">
              <span className="block font-display text-[1.32rem] tracking-[-0.015em] text-ink">
                CarePoint
              </span>
              <span className="mt-1.5 block text-[0.53rem] font-medium uppercase tracking-[0.27em] text-muted">
                Clinic · Indiranagar
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="nav-link"
                data-active={isActive(link.to)}
                aria-current={isActive(link.to) ? "page" : undefined}
              >
                {t(link.key)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <a
              href={clinic.phoneHref}
              className="hidden items-center gap-2 text-[0.82rem] text-ink-soft transition-colors hover:text-forest xl:inline-flex"
            >
              <Icon name="phone" size={15} />
              {clinic.phone}
            </a>
            <Link to="/appointments" className="btn btn-primary btn-sm hidden sm:inline-flex">
              {t("action.book")}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={t("action.menu")}
              aria-expanded={open}
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-forest transition-colors hover:bg-cream lg:hidden"
            >
              <Icon name="menu" size={19} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={t("action.close")}
            onClick={() => setOpen(false)}
            className="absolute inset-0 animate-fade-in bg-forest-deep/45 backdrop-blur-sm"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[430px] flex-col bg-paper shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div className="flex items-center gap-2.5">
                <LogoMark className="h-9 w-9 text-forest" />
                <span className="font-display text-lg text-ink">CarePoint</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("action.close")}
                className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-ink-soft"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-6 py-8" aria-label="Mobile">
              <ul className="space-y-1">
                {links.map((link, index) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="flex items-baseline gap-4 border-b border-line/70 py-4 font-display text-[1.6rem] text-ink transition-colors hover:text-forest"
                    >
                      <span className="text-[0.6rem] font-sans uppercase tracking-[0.2em] text-brass">
                        0{index + 1}
                      </span>
                      {t(link.key)}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-8 space-y-3 text-sm text-ink-soft">
                <a href={clinic.phoneHref} className="flex items-center gap-3">
                  <Icon name="phone" size={16} className="text-forest" />
                  {clinic.phone}
                </a>
                <a href={`mailto:${clinic.email}`} className="flex items-center gap-3">
                  <Icon name="mail" size={16} className="text-forest" />
                  {clinic.email}
                </a>
                <p className="flex items-start gap-3 leading-relaxed">
                  <Icon name="mapPin" size={16} className="mt-0.5 shrink-0 text-forest" />
                  {clinic.address.lines.join(", ")}
                </p>
              </div>
            </nav>

            <div className="border-t border-line px-6 py-5">
              <Link to="/appointments" className="btn btn-primary w-full">
                {t("action.book")}
                <Icon name="arrowRight" size={16} />
              </Link>
              <p className="mt-3 text-center text-[0.68rem] uppercase tracking-[0.16em] text-muted">
                {t("hours.ai")}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
