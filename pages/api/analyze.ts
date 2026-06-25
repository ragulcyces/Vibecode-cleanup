import type { NextApiRequest, NextApiResponse } from "next";
import { analyzeCode, type AnalysisResult } from "@/lib/gemini";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

// Hard input limits — must match the frontend (300 lines OR 10k chars).
// Enforced server-side so the API can't be abused independent of the UI.
const MAX_CHARS = 10_000;
const MAX_LINES = 300;

interface ErrorBody {
  error: string;
}

// Cap the request body Next.js will parse — rejects oversized payloads early.
export const config = {
  api: {
    bodyParser: { sizeLimit: "64kb" },
  },
};

type ValidationError = { ok: false; message: string };
type ValidationOk = { ok: true; code: string };

function validateBody(body: unknown): ValidationError | ValidationOk {
  if (typeof body !== "object" || body === null) {
    return { ok: false, message: "Invalid request body." };
  }
  const code = (body as Record<string, unknown>).code;

  if (typeof code !== "string") {
    return { ok: false, message: "Field 'code' must be a string." };
  }
  const trimmed = code.trim();
  if (trimmed.length === 0) {
    return { ok: false, message: "No code provided." };
  }
  if (code.length > MAX_CHARS) {
    return { ok: false, message: `Code exceeds ${MAX_CHARS} character limit.` };
  }
  if (code.split("\n").length > MAX_LINES) {
    return { ok: false, message: `Code exceeds ${MAX_LINES} line limit.` };
  }
  return { ok: true, code };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AnalysisResult | ErrorBody>,
) {
  // Method allowlist.
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  // Per-IP rate limit.
  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    res.setHeader("Retry-After", String(limit.retryAfter));
    return res.status(429).json({ error: "Too many requests. Slow down and try again." });
  }

  // Validate input.
  const valid = validateBody(req.body);
  if (!valid.ok) {
    return res.status(400).json({ error: valid.message });
  }

  // Analyze. We never log or persist the user's code (privacy promise on the page).
  try {
    const result = await analyzeCode(valid.code);
    return res.status(200).json(result);
  } catch (err) {
    // Log a generic marker server-side; never leak the key, stack, or code.
    console.error("analyze failed:", err instanceof Error ? err.message : "unknown");
    return res.status(502).json({ error: "Analysis service is unavailable. Please try again." });
  }
}
