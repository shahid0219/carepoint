import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useI18n } from "../../i18n/LanguageProvider";
import { ChatPanel } from "./ChatPanel";
import { Icon } from "../ui/Icons";

export function ChatDock() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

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

  if (pathname === "/") return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group fixed bottom-5 right-5 z-30 flex h-14 items-center gap-2.5 rounded-full bg-forest pl-4 pr-5 text-paper shadow-[0_16px_40px_-14px_rgba(10,36,25,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-forest-mid sm:bottom-7 sm:right-7"
          aria-label={t("chat.open")}
        >
          <span className="relative grid h-8 w-8 place-items-center rounded-full bg-paper/12">
            <Icon name="sparkle" size={17} />
            <span className="absolute inset-0 animate-pulse-soft rounded-full bg-[#7FB08C]/40" />
          </span>
          <span className="text-[0.82rem] font-medium">{t("chat.open")}</span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label={t("chat.close")}
            onClick={() => setOpen(false)}
            className="absolute inset-0 animate-fade-in bg-forest-deep/45 backdrop-blur-sm"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full flex-col bg-cream shadow-2xl sm:inset-y-4 sm:right-4 sm:w-[430px] sm:overflow-hidden sm:rounded-[26px] sm:border sm:border-line">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted">
                {t("chat.subtitle")}
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("chat.close")}
                className="grid h-9 w-9 place-items-center rounded-full border border-line-strong text-ink-soft transition-colors hover:bg-paper"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <ChatPanel variant="drawer" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
