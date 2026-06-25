import type { NextApiRequest } from "next";

/**
 * In-memory fixed-window rate limiter, keyed by client IP.
 *
 * SCALABILITY NOTE: this state lives in a single process. It is correct for a
 * single instance / dev. For multi-instance or serverless (Vercel) deploys,
 * swap the Map for a shared store (Upstash Redis / Vercel KV) keyed the same
 * way — the `check()` signature stays the same.
 */
interface Window {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 10; // per IP per window

const buckets = new Map<string, Window>();

// Periodically evict stale windows so the Map can't grow unbounded.
let lastSweep = Date.now();
function sweep(now: number) {
  if (now - lastSweep < WINDOW_MS) return;
  lastSweep = now;
  for (const [key, win] of buckets) {
    if (win.resetAt <= now) buckets.delete(key);
  }
}

export function getClientIp(req: NextApiRequest): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.socket.remoteAddress ?? "unknown";
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfter: number; // seconds until the window resets
}

export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const win = buckets.get(ip);
  if (!win || win.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfter: 0 };
  }

  if (win.count >= MAX_REQUESTS) {
    return { allowed: false, retryAfter: Math.ceil((win.resetAt - now) / 1000) };
  }

  win.count += 1;
  return { allowed: true, retryAfter: 0 };
}
