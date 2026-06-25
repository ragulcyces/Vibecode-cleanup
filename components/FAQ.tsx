import { useState } from "react";

const FAQS = [
  {
    q: "What is vibe code cleanup?",
    a: "Vibe code cleanup is the process of reviewing and fixing AI-generated code before it goes to production. AI tools build fast but skip security, error handling, and scale. Cleanup catches what they miss.",
  },
  {
    q: "What vibe coding bugs does this tool catch?",
    a: "Exposed secrets, missing input validation, no error handling, weak auth, open CORS, and other vibe coding issues common in AI-built apps.",
  },
  {
    q: "Can AI code have security vulnerabilities?",
    a: "Yes. Most AI-generated code ships without sanitisation, rate limits, or proper validation, making vibe coding security a serious concern before launch.",
  },
  {
    q: "Does it review Cursor or ChatGPT code?",
    a: "Yes. Paste any AI-generated code from Cursor, ChatGPT, Bolt, Lovable, or v0 and get an instant vibe code review.",
  },
  {
    q: "How is this different from a full code audit?",
    a: "This tool flags the top 4–5 issues fast. A full Code Detox audit covers your entire codebase, gives you a prioritised fix list, and hands you something production-ready.",
  },
  {
    q: "How do I fix vibe coding mistakes fast?",
    a: "Use this tool. Paste your code and get issues in seconds. For fixes, book a free Code Detox audit.",
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl overflow-hidden bg-[#f6f0f0]">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full text-left px-5 py-4 flex items-center justify-between gap-4"
      >
        <span className="text-[#1a1a1a] text-sm font-semibold">{q}</span>
        <span className="text-[#1a1a1a] text-xl shrink-0 leading-none">{open ? "×" : "+"}</span>
      </button>
      <div className={`accordion-content ${open ? "open" : ""}`}>
        <p className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

export default function FAQ() {
  const left = [FAQS[0], FAQS[2], FAQS[4]];
  const right = [FAQS[1], FAQS[3], FAQS[5]];

  return (
    <section className="w-full max-w-6xl mx-auto px-6 py-16">
      <h2 className="text-white font-bold text-2xl mb-8 text-center">Frequently Asked Questions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-4">
          {left.map(f => <FAQItem key={f.q} {...f} />)}
        </div>
        <div className="flex flex-col gap-4">
          {right.map(f => <FAQItem key={f.q} {...f} />)}
        </div>
      </div>
    </section>
  );
}
