import { GoogleGenAI } from "@google/genai";

/**
 * Single shared Gemini client. The API key never leaves the server —
 * it is read from the environment and used only inside this module.
 */
let client: GoogleGenAI | null = null;

const CALL_TIMEOUT_MS = 45_000;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_key_here") {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  if (!client) {
    client = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: CALL_TIMEOUT_MS },
    });
  }
  return client;
}

// gemini-2.5-flash — fast and cheap, well suited to this classification task
// for a high-volume lead-gen tool. Swap to gemini-2.5-pro if review depth
// ever matters more than cost.
const MODEL = "gemini-2.5-flash";
const MAX_TOKENS = 2048;

export type Severity = "High" | "Medium" | "Low";

export interface Issue {
  title: string;
  description: string;
  severity: Severity;
  category: string;
}

export interface AnalysisResult {
  issues: Issue[];
  clean: boolean;
}

const SYSTEM_PROMPT = `You are a senior security engineer reviewing AI-generated code for a non-technical founder who used a tool like Bolt, Lovable, Cursor, or v0. They are not a developer.

Report ONLY serious, application-threatening problems — the kind that get an app breached, taken down, or its data stolen. Think in terms of blast radius: "could this expose user data, let an attacker in, leak secrets, or bring the whole app down?"

ONLY surface issues in these areas:
- Security vulnerabilities (injection, remote code execution, unsafe input handling that an attacker can exploit)
- Authentication & access control (missing or broken login/permission checks on sensitive routes or data)
- Secrets & environment exposure (hardcoded API keys, passwords, tokens, credentials in the code)
- Structural / architecture flaws that put the whole application at risk (no rate limiting on critical endpoints, wide-open CORS, unprotected admin actions, no input validation at trust boundaries)

DO NOT report any of the following:
- Minor functional bugs or logic errors (e.g. an undefined variable, a missing await, a wrong return value, an off-by-one)
- Code quality, style, naming, formatting, or readability
- Performance micro-optimisations
- Anything that only causes a single broken feature rather than a security or whole-app risk

For each issue: state what the problem is and why it is dangerous, in plain English. No jargon. No fix. No solution. Problem only.
Assign severity by real-world impact: High, Medium, or Low.
Return at most 5 issues. Fewer is fine — quality over quantity. Only report what genuinely threatens the application.

Return ONLY valid JSON. No preamble. No explanation outside the JSON.

Format:
{
  "issues": [
    {
      "title": "Short issue name",
      "description": "One or two plain-English sentences: what the problem is and why it is dangerous. No solution.",
      "severity": "High | Medium | Low",
      "category": "Security | Auth | Secrets | Structure"
    }
  ],
  "clean": false
}

If you find no serious security or structural issues, return:
{
  "issues": [],
  "clean": true
}`;

const VALID_SEVERITIES: Severity[] = ["High", "Medium", "Low"];

/**
 * Parse and validate Gemini's JSON response into a clean AnalysisResult.
 * Tolerates stray prose or markdown fences around the JSON object.
 */
function parseResult(raw: string): AnalysisResult {
  // Pull out the first JSON object, even if wrapped in ```json fences or prose.
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("No JSON object in model response");
  }

  const parsed = JSON.parse(raw.slice(start, end + 1)) as unknown;
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Model response is not an object");
  }

  const obj = parsed as Record<string, unknown>;
  const rawIssues = Array.isArray(obj.issues) ? obj.issues : [];

  const issues: Issue[] = rawIssues
    .filter((i): i is Record<string, unknown> => typeof i === "object" && i !== null)
    .slice(0, 5)
    .map(i => ({
      title: String(i.title ?? "Issue").slice(0, 120),
      description: String(i.description ?? "").slice(0, 400),
      severity: VALID_SEVERITIES.includes(i.severity as Severity)
        ? (i.severity as Severity)
        : "Medium",
      category: String(i.category ?? "Other").slice(0, 40),
    }))
    .filter(i => i.description.length > 0);

  const clean = obj.clean === true || issues.length === 0;
  return { issues, clean };
}

/**
 * Send code to Gemini and return the structured analysis.
 * Caller is responsible for validating/limiting `code` before this point.
 */
export async function analyzeCode(code: string): Promise<AnalysisResult> {
  const ai = getClient();

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Code to review:\n\`\`\`\n${code}\n\`\`\``,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      maxOutputTokens: MAX_TOKENS,
      temperature: 0.2,
      responseMimeType: "application/json",
      // gemini-2.5-flash "thinks" by default, which devours the output budget
      // and can leave no room for the JSON. Disable it — this is a fast
      // classification task that doesn't need a reasoning pass.
      thinkingConfig: { thinkingBudget: 0 },
    },
  });

  const text = response.text;
  if (!text || text.trim().length === 0) {
    throw new Error("Empty model response");
  }

  return parseResult(text);
}
