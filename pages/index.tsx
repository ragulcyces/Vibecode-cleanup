import Head from "next/head";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EmailCapture from "@/components/EmailCapture";
import CodeInput from "@/components/CodeInput";
import ScanAnimation from "@/components/ScanAnimation";
import IssuesBox, { type Issue } from "@/components/IssuesBox";
import FAQ from "@/components/FAQ";
import ToolMarquee from "@/components/ToolMarquee";

const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL ?? "https://codedetox.cyces.co/book";

type State = "idle" | "scanning" | "done" | "error";

export default function Home() {
  const [showEmail, setShowEmail] = useState(false);
  const [code, setCode] = useState("");
  const [state, setState] = useState<State>("idle");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [clean, setClean] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const overLimit = code.length > 10000 || code.split("\n").length > 300;

  // Analyze click → open email modal first
  function handleAnalyzeClick() {
    if (!code.trim() || overLimit || state === "scanning") return;
    setShowEmail(true);
  }

  async function runAnalysis() {
    if (!code.trim() || overLimit) return;

    setState("scanning");
    setIssues([]);
    setClean(false);
    setErrorMsg("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Analysis failed");
      }

      const data = await res.json();
      setIssues(data.issues ?? []);
      setClean(data.clean ?? false);
      setState("done");

      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err: unknown) {
      setState("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <>
      <Head>
        <title>Vibe Code Cleanup Tool: AI Code Review for Production Readiness | Code Detox</title>
        <meta
          name="description"
          content="Paste your AI-generated code and get instant vibe code cleanup. Catches security holes, exposed secrets, auth issues, and production bugs in seconds."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-black flex flex-col">
        <Header />

        {/* Email capture — opens when user clicks Analyze, then runs scan */}
        {showEmail && (
          <EmailCapture
            onSubmitted={() => {
              setShowEmail(false);
              runAnalysis();
            }}
            onSkip={() => {
              setShowEmail(false);
              runAnalysis();
            }}
          />
        )}

        <main className="flex-1">
          {/* Hero */}
          <section className="max-w-6xl mx-auto px-6 pt-36 pb-10 text-center">
            <h1 className="text-white font-extrabold text-4xl md:text-6xl leading-[1.1] mb-6 tracking-tight">
              Fix What AI Built - Before It<br />
              <span style={{ color: "var(--red-accent)" }}>Breaks in Prod</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-6 leading-relaxed">
              Paste your code or upload a file. We&apos;ll flag the real issues: security gaps,
              vibe coding mistakes, and things that&apos;ll hurt you at scale.
            </p>

          </section>

          {/* Tool logo marquee */}
          <ToolMarquee />

          {/* Code input + buttons */}
          <section className="max-w-4xl mx-auto px-6 pt-20 pb-10">
            <CodeInput code={code} onChange={setCode} />

            <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
              <button
                onClick={handleAnalyzeClick}
                disabled={!code.trim() || overLimit || state === "scanning"}
                className="px-7 py-3 text-sm font-semibold border border-white text-white rounded-full hover:bg-white hover:text-black transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {state === "scanning" ? "Analyzing…" : "Analyze My Code"}
              </button>
              <a
                href={BOOKING_URL}
                className="px-7 py-3 text-sm font-semibold text-center rounded-full text-white transition-colors"
                style={{ background: "var(--red-accent)" }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--red-hover)")}
                onMouseLeave={e => (e.currentTarget.style.background = "var(--red-accent)")}
              >
                Get Free Audit
              </a>
            </div>

            <p className="text-xs text-gray-600 text-center mt-3">
              No account needed · Results in ~10 seconds · We don&apos;t store your code
            </p>
          </section>

          {/* Scan animation */}
          {state === "scanning" && (
            <section className="max-w-4xl mx-auto px-6 pb-10">
              <ScanAnimation />
            </section>
          )}

          {/* Results */}
          {state === "done" && (
            <section id="results" className="max-w-4xl mx-auto px-6 pb-10">
              <IssuesBox issues={issues} clean={clean} />
            </section>
          )}

          {/* Error state */}
          {state === "error" && (
            <section className="max-w-4xl mx-auto px-6 pb-10">
              <div className="bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl px-6 py-8 text-center">
                <p className="text-red-400 text-sm mb-2 font-mono">{errorMsg}</p>
                <p className="text-gray-400 text-sm mb-6">
                  The scan hit an error, but our team can still review your code manually.
                </p>
                <a
                  href={BOOKING_URL}
                  className="inline-block text-sm font-semibold px-5 py-2.5 rounded-md text-white"
                  style={{ background: "var(--red-accent)" }}
                >
                  Book a Free Audit
                </a>
              </div>
            </section>
          )}

          {/* Bottom CTA card */}
          <section className="max-w-3xl mx-auto px-6 py-16">
            <div
              className="rounded-2xl px-8 py-10 text-center bg-white"
              style={{ border: "2px solid var(--red-accent)" }}
            >
              <h2 className="text-[#1a1a1a] font-bold text-2xl mb-3">Want Us to Fix This For You?</h2>
              <p className="text-gray-600 text-sm max-w-md mx-auto mb-7">
                Our team audits your full codebase and hands you back something production-ready.
                No guesswork, no generic reports.
              </p>
              <a
                href={BOOKING_URL}
                className="inline-block text-sm font-semibold px-7 py-3 rounded-full text-white transition-colors"
                style={{ background: "var(--red-accent)" }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--red-hover)")}
                onMouseLeave={e => (e.currentTarget.style.background = "var(--red-accent)")}
              >
                Book a Free Audit Call
              </a>
            </div>
          </section>

          {/* FAQ */}
          <FAQ />
        </main>

        <Footer />
      </div>
    </>
  );
}
