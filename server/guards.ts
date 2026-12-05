const ALLOWED_HOSTS = ["127.0.0.1", "localhost", "[::1]"];

export function isLoopbackHost(host: string): boolean {
  const cleaned = host.toLowerCase().replace(/:[0-9]+$/, "");
  return ALLOWED_HOSTS.some((h) => cleaned === h.toLowerCase());
}

export function isLoopbackIP(ip: string): boolean {
  const normalized = ip.toLowerCase();
  return (
    normalized === "127.0.0.1" ||
    normalized === "::1" ||
    normalized.startsWith("192.168.") ||
    normalized.startsWith("10.") ||
    normalized === "0.0.0.0"
  );
}

/**
 * The server listens on 127.0.0.1 only, so the socket is the real boundary.
 * This additionally rejects requests that reach it with a foreign Host header or
 * a foreign Origin on a mutating request (DNS-rebinding style abuse).
 */
export function requireLoopback(request: Request): boolean {
  // Check Host header
  const host = request.headers.get("host") ?? "";
  if (!isLoopbackHost(host)) {
    return false;
  }

  // Check Origin header for mutations
  const origin = request.headers.get("origin") ?? "";
  if (origin) {
    const originHost = new URL(origin).host.toLowerCase();
    if (!isLoopbackHost(originHost)) {
      // For non-mutation GET requests, allow but warn
      // For POST/PUT/DELETE, reject
      const method = request.method;
      if (method !== "GET" && method !== "HEAD") {
        return false;
      }
    }
  }

  return true;
}

/**
 * Allows a request whose Origin, when the browser sends one, matches the host
 * the request was addressed to. Browsers always send Origin on a cross-site
 * POST, so a foreign Origin is refused (CSRF). Requests without an Origin
 * (curl, server-side clients) carry no ambient cookie and are allowed.
 */
export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const host = (request.headers.get("host") ?? "").toLowerCase();
    return originHost === host;
  } catch {
    return false;
  }
}

export function rateLimit(
  key: string,
  limit: number = 100,
  windowMs = 60_000
): (req: Request, res: Response) => Promise<boolean> {
  const store = new Map<string, { count: number; reset: number }>();

  return async (req: Request, res: Response): Promise<boolean> => {
    const now = Date.now();
    const entry = store.get(key);

    if (entry && now - entry.reset > windowMs) {
      store.delete(key);
    }

    if (entry) {
      if (entry.count >= limit) {
        res.headers.set("X-RateLimit-Limit", String(limit));
        res.headers.set("X-RateLimit-Remaining", "0");
        res.headers.set("X-RateLimit-Reset", String(entry.reset));
        res.headers.set("Retry-After", String(Math.ceil((entry.reset - now) / 1000)));
        return false;
      }
      entry.count++;
    } else {
      store.set(key, { count: 1, reset: now + windowMs });
    }

    res.headers.set("X-RateLimit-Limit", String(limit));
    res.headers.set("X-RateLimit-Remaining", String(Math.max(0, limit - 1)));
    return true;
  };
}

export const adminRateLimiter = rateLimit("admin-api", 60, 60_000);
