import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clinic, clinicHours } from "../../data/clinic";
import { useI18n } from "../../i18n/LanguageProvider";
import { greeting, respond, type ReplyKind } from "../../lib/receptionist";
import { Icon } from "../ui/Icons";

type ChatMessage = {
  id: string;
  role: "bot" | "user";
  text: string;
  suggestions?: string[];
  kind?: ReplyKind;
  cta?: "book" | "human";
};

const clean = (text: string) => text.replace(/\*\*/g, "");

export function ChatPanel({ variant = "embedded" }: { variant?: "embedded" | "drawer" }) {
  const { t, tx, lang } = useI18n();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const initial = greeting(lang);
    return [
      {
        id: "welcome",
        role: "bot",
        text: initial.text,
        suggestions: initial.suggestions,
        kind: initial.kind,
      },
    ];
  });
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const langRef = useRef(lang);
  const counter = useRef(0);
  const timers = useRef<number[]>([]);
  const firstLang = useRef(true);

  useEffect(() => {
    langRef.current = lang;
    if (firstLang.current) {
      firstLang.current = false;
      return;
    }
    setMessages((previous) => [
      ...previous,
      {
        id: `lang-${Date.now()}`,
        role: "bot",
        text:
          lang === "hi"
            ? "अब मैं हिंदी में जवाब दूँगा। क्लिनिक के समय, डॉक्टर, सेवाएँ या अपॉइंटमेंट — पूछिए।"
            : "Switched to English — go ahead. Hours, doctors, services or an appointment request.",
        kind: "info",
        suggestions: [],
      },
    ]);
  }, [lang]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const pushReply = (reply: ReturnType<typeof respond>) => {
    counter.current += 1;
    setMessages((previous) => [
      ...previous,
      {
        id: `bot-${counter.current}`,
        role: "bot",
        text: reply.text,
        suggestions: reply.suggestions,
        kind: reply.kind,
        cta: reply.cta,
      },
    ]);
  };

  const send = (raw?: string) => {
    const value = (raw ?? input).trim();
    if (!value || typing) return;

    counter.current += 1;
    setMessages((previous) => [
      ...previous,
      { id: `user-${counter.current}`, role: "user", text: value },
    ]);
    setInput("");
    setTyping(true);

    const delay = 560 + Math.min(value.length * 5, 480);
    const timer = window.setTimeout(() => {
      const reply = respond(value, langRef.current);
      setTyping(false);
      pushReply(reply);
    }, delay);
    timers.current.push(timer);
  };

  const reset = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    setTyping(false);
    setInput("");
    const initial = greeting(langRef.current);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "bot",
        text: initial.text,
        suggestions: initial.suggestions,
        kind: initial.kind,
      },
    ]);
  };

  const lastBotId = [...messages].reverse().find((message) => message.role === "bot")?.id;

  return (
    <div
      className={`flex flex-col overflow-hidden bg-cream ${
        variant === "embedded"
          ? "h-[560px] rounded-[26px] border border-line shadow-lift sm:h-[640px]"
          : "h-full"
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line bg-cream/95 px-4 py-3.5 backdrop-blur sm:px-5">
        <div className="flex items-center gap-3">
          <span className="relative grid h-10 w-10 place-items-center rounded-full bg-forest text-paper">
            <Icon name="sparkle" size={18} />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-cream bg-[#6FA57C]" />
          </span>
          <div className="leading-tight">
            <p className="flex items-center gap-2 text-[0.92rem] font-medium text-ink">
              {t("chat.title")}
              <span className="rounded-full bg-forest-soft px-1.5 py-0.5 text-[0.55rem] font-medium uppercase tracking-[0.1em] text-forest">
                AI
              </span>
            </p>
            <p className="mt-0.5 text-[0.7rem] text-muted">{t("chat.subtitle")}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span className="hidden items-center gap-1.5 pr-1 text-[0.65rem] text-muted sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6FA57C]" />
            {t("chat.online")}
          </span>
          <button
            type="button"
            onClick={reset}
            title={t("chat.reset")}
            aria-label={t("chat.reset")}
            className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-paper hover:text-forest"
          >
            <Icon name="reset" size={16} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 space-y-4 overflow-y-auto bg-[#FCFAF4] px-3.5 py-5 sm:px-5"
        aria-live="polite"
        aria-label={t("chat.title")}
      >
        {messages.map((message) => {
          const isUser = message.role === "user";
          const isSafety = message.kind === "safety";
          const isEmergency = message.kind === "emergency";
          return (
            <div key={message.id} className="animate-pop">
              {!isUser && (
                <p className="mb-1.5 flex items-center gap-1.5 pl-1 text-[0.58rem] font-medium uppercase tracking-[0.16em] text-muted">
                  <Icon name="sparkle" size={10} className="text-brass" />
                  {t("chat.title")}
                </p>
              )}
              <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className={[
                    "max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[0.86rem] leading-relaxed shadow-[0_1px_2px_rgba(20,33,26,0.03)]",
                    isUser
                      ? "rounded-br-md bg-forest text-paper"
                      : `rounded-tl-md border bg-cream text-ink-soft ${
                          isEmergency
                            ? "border-[#E7C3B6] bg-[#FDF3EF]"
                            : isSafety
                              ? "border-[#E7D9BC] bg-[#FBF5E8]"
                              : "border-line"
                        }`,
                  ].join(" ")}
                >
                  {(isSafety || isEmergency) && (
                    <span
                      className={`mb-1.5 flex items-center gap-1.5 text-[0.6rem] font-medium uppercase tracking-[0.14em] ${
                        isEmergency ? "text-[#A6412C]" : "text-brass"
                      }`}
                    >
                      <Icon name={isEmergency ? "phone" : "shield"} size={11} />
                      {isEmergency ? "Emergency" : "Safety"}
                    </span>
                  )}
                  {clean(message.text)}
                </div>
              </div>

              {!isUser && message.suggestions && message.suggestions.length > 0 && message.id === lastBotId && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {message.suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => send(suggestion)}
                      className="rounded-full border border-line-strong bg-cream px-2.5 py-1.5 text-left text-[0.72rem] text-ink-soft transition-colors duration-200 hover:border-forest/40 hover:bg-forest-soft/50 hover:text-forest"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              {!isUser && message.cta === "book" && (
                <button
                  type="button"
                  onClick={() => navigate("/appointments")}
                  className="btn btn-primary btn-sm mt-2.5"
                >
                  {t("appointments.title")}
                  <Icon name="arrowRight" size={14} />
                </button>
              )}

              {!isUser && message.cta === "human" && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <a href={clinic.phoneHref} className="btn btn-secondary btn-sm">
                    <Icon name="phone" size={14} />
                    {t("chat.callClinic")}
                  </a>
                  <a
                    href={clinic.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <Icon name="whatsapp" size={14} />
                    {t("chat.whatsapp")}
                  </a>
                </div>
              )}
            </div>
          );
        })}

        {typing && (
          <div className="animate-fade-in">
            <p className="mb-1.5 flex items-center gap-1.5 pl-1 text-[0.58rem] font-medium uppercase tracking-[0.16em] text-muted">
              <Icon name="sparkle" size={10} className="text-brass" />
              {t("chat.title")}
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-line bg-cream px-4 py-3">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="typing-dot h-1.5 w-1.5 rounded-full bg-forest/60"
                  style={{ animationDelay: `${dot * 0.15}s` }}
                />
              ))}
              <span className="sr-only">{t("chat.typing")}</span>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-line bg-cream px-3.5 pb-3 pt-3 sm:px-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          className="flex items-center gap-2"
        >
          <label htmlFor={`chat-input-${variant}`} className="sr-only">
            {t("chat.placeholder")}
          </label>
          <input
            id={`chat-input-${variant}`}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={t("chat.placeholder")}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-full border border-line-strong bg-paper px-4 py-3 text-[0.85rem] text-ink transition-colors placeholder:text-[#9aa79d] focus:border-forest/50 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            aria-label={t("action.send")}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-forest text-paper transition-all duration-300 hover:bg-forest-mid disabled:opacity-35"
          >
            <Icon name="send" size={17} />
          </button>
        </form>
        <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
          <p className="text-[0.6rem] leading-tight text-muted">
            {t("chat.disclaimer")}
            <span className="hidden sm:inline"> · {tx(clinicHours.reception)}</span>
          </p>
          <p className="hidden shrink-0 text-[0.58rem] uppercase tracking-[0.1em] text-muted/70 md:block">
            {t("chat.demoNote")}
          </p>
        </div>
      </div>
    </div>
  );
}
