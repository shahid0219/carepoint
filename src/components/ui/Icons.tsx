import type { ReactNode, SVGProps } from "react";
import type { IconName } from "../../lib/types";

const paths: Record<string, ReactNode> = {
  stethoscope: (
    <>
      <path d="M5 3v5.5a4.5 4.5 0 0 0 9 0V3" />
      <path d="M9.5 12.5v2a4 4 0 0 0 8 0v-1.5" />
      <circle cx="18.5" cy="10.5" r="2.2" />
    </>
  ),
  drop: <path d="M12 3.2s6 6.1 6 10.1a6 6 0 1 1-12 0c0-4 6-10.1 6-10.1Z" />,
  baby: (
    <>
      <circle cx="12" cy="8.5" r="4" />
      <path d="M5.5 21c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <path d="M10.5 8.5h.01M13.5 8.5h.01" />
    </>
  ),
  flower: (
    <>
      <circle cx="12" cy="12" r="2.4" />
      <path d="M12 9.6c0-2.2-.9-4.4 0-5.6.9 1.2 0 3.4 0 5.6ZM12 14.4c0 2.2.9 4.4 0 5.6-.9-1.2 0-3.4 0-5.6ZM9.6 12c-2.2 0-4.4-.9-5.6 0 1.2.9 3.4 0 5.6 0ZM14.4 12c2.2 0 4.4.9 5.6 0-1.2-.9-3.4 0-5.6 0Z" />
    </>
  ),
  bone: (
    <>
      <path d="M8.5 15.5 15.5 8.5" />
      <path d="M6.4 12.6a2.4 2.4 0 1 1-1.4-4.3 2.4 2.4 0 1 1 4.3-1.4" />
      <path d="M17.6 11.4a2.4 2.4 0 1 1 1.4 4.3 2.4 2.4 0 1 1-4.3 1.4" />
    </>
  ),
  flask: (
    <>
      <path d="M9 3h6" />
      <path d="M10 3v6.2L5.8 17a2 2 0 0 0 1.7 3h9a2 2 0 0 0 1.7-3L14 9.2V3" />
      <path d="M7.5 14h9" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="6" width="12" height="12" rx="3" />
      <path d="m15 11 6-3.5v9L15 13" />
    </>
  ),
  bandage: (
    <>
      <rect x="2.8" y="8.2" width="18.4" height="7.6" rx="3.8" transform="rotate(-45 12 12)" />
      <path d="M10 10h.01M14 14h.01M10 14h.01M14 10h.01" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.2 19 6v5.5c0 4.7-2.9 7.8-7 9.3-4.1-1.5-7-4.6-7-9.3V6Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.4l-1.9-5.6L4.5 11l5.6-2Z" />
      <path d="M18.5 16.5 19 18l1.5.5-1.5.5-.5 1.5-.5-1.5L16.5 19l1.5-.5Z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" />
    </>
  ),
  phone: (
    <path d="M7.2 3.8 9.6 8 8 9.7c.7 2.4 2.3 4 4.7 4.7l1.7-1.6 4.2 2.4-.6 2.2c-.2.9-1 1.5-1.9 1.4C9.6 18 6 14.4 5.1 7.1c-.1-.9.5-1.7 1.4-1.9Z" />
  ),
  mapPin: (
    <>
      <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  arrowRight: <path d="M4.5 12h15M13.5 6l6 6-6 6" />,
  arrowUpRight: <path d="M7 17 17 7M8.5 7H17v8.5" />,
  arrowLeft: <path d="M19.5 12h-15M10.5 6l-6 6 6 6" />,
  chevronDown: <path d="m6 9.5 6 6 6-6" />,
  chevronRight: <path d="m9.5 6 6 6-6 6" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5S14.4 18.2 12 20.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5Z" />
    </>
  ),
  menu: <path d="M4 8h16M4 16h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  send: <path d="M20.5 3.5 10 14M20.5 3.5l-6.5 17-4-6.5-6.5-4Z" />,
  chat: <path d="M20.5 11.5a7.8 7.8 0 0 1-11.4 7L4 20l1.6-4.5a7.8 7.8 0 1 1 14.9-4Z" />,
  whatsapp: (
    <>
      <path d="M20.5 11.6a8 8 0 0 1-11.8 7.1L4 20l1.4-4.4a8 8 0 1 1 15.1-4Z" />
      <path d="M9.4 8.6c-.4 0-.8.2-1 .5-.4.5-.5 1.2-.2 1.9.6 1.6 2 3 3.6 3.6.7.3 1.4.2 1.9-.2.3-.2.5-.6.5-1l-1.7-.9-.8.7a5 5 0 0 1-2.1-2.1l.7-.8Z" />
    </>
  ),
  star: <path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8Z" />,
  quote: (
    <>
      <path d="M9.5 6C6.5 7.2 5 9.6 5 13.2V18h5.5v-6H7.6c.1-2 .8-3.3 2.6-4.2Z" />
      <path d="M19 6c-3 1.2-4.5 3.6-4.5 7.2V18h5.5v-6h-2.9c.1-2 .8-3.3 2.6-4.2Z" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20.5c0-3.6 3.1-6 7-6s7 2.4 7 6" />
    </>
  ),
  leaf: (
    <>
      <path d="M20 4c-8 0-14 4-14 10a6 6 0 0 0 6 6c6 0 8-6 8-16Z" />
      <path d="M5 20c1.5-5 4.5-8.5 9-11" />
    </>
  ),
  heart: <path d="M12 20s-7-4.4-7-9.1A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.9C19 15.6 12 20 12 20Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  reset: <path d="M4 11a8 8 0 1 1 2.4 6.1M4 5v6h6" />,
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="10.5" rx="2.5" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
    </>
  ),
  sparkles: (
    <>
      <path d="M11 4l1.5 4.3L17 10l-4.5 1.7L11 16l-1.5-4.3L5 10l4.5-1.7Z" />
      <path d="M18 14.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" />
    </>
  ),
};

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName | keyof typeof paths;
  size?: number;
};

export function Icon({ name, size = 20, className, ...rest }: IconProps) {
  const content = paths[name] ?? paths.info;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {content}
    </svg>
  );
}

export function LogoMark({
  className,
  inverse = false,
}: {
  className?: string;
  inverse?: boolean;
}) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
      <rect width="44" height="44" rx="13" fill={inverse ? "#FBF8F1" : "currentColor"} />
      <path
        d="M22 12v20M12 22h20"
        stroke={inverse ? "#123B2C" : "#FBF8F1"}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle
        cx="22"
        cy="22"
        r="14.5"
        stroke="#B48A4C"
        strokeOpacity="0.6"
        strokeWidth="1"
        fill="none"
      />
    </svg>
  );
}
