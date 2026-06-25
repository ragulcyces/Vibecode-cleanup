import { useState } from "react";

interface Props {
  onSubmitted: (email: string) => void;
  onSkip: () => void;
}

export default function EmailCapture({ onSubmitted, onSkip }: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setError("Enter a valid email.");
      return;
    }
    setStatus("loading");
    setError("");

    try {
      await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch {
      // non-blocking — proceed even if lead capture fails
    }
    onSubmitted(email);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.75)" }}
      onClick={onSkip}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white px-8 py-10 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onSkip}
          aria-label="Close"
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 transition-colors text-2xl leading-none"
        >
          ×
        </button>

        <h2 className="text-[#1a1a1a] font-extrabold text-2xl md:text-3xl text-center leading-snug mb-3">
          Want your results sent<br />
          straight to your inbox?
        </h2>
        <p className="text-sm text-gray-500 text-center mb-7">
          Drop your email and we&apos;ll send the full report and start the scan.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter email"
            autoFocus
            className="w-full bg-white border border-gray-300 rounded-md px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-500"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full py-3 rounded-md text-sm font-bold text-white transition-colors disabled:opacity-60"
            style={{ background: "var(--red-accent)" }}
            onMouseEnter={e => (e.currentTarget.style.background = "var(--red-hover)")}
            onMouseLeave={e => (e.currentTarget.style.background = "var(--red-accent)")}
          >
            {status === "loading" ? "Sending…" : "Submit & Analyze"}
          </button>
        </form>

        {error && <p className="text-xs text-red-500 mt-2 text-center">{error}</p>}

        <button
          onClick={onSkip}
          className="w-full text-center text-xs text-gray-400 hover:text-gray-600 transition-colors mt-4"
        >
          Skip, just analyze
        </button>
      </div>
    </div>
  );
}
