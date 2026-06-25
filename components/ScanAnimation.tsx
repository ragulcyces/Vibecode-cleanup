import { useEffect, useState } from "react";

const MESSAGES = [
  "Reading your code…",
  "Checking for exposed secrets…",
  "Scanning auth & access control…",
  "Looking for security holes…",
  "Checking production readiness…",
  "Reviewing error handling…",
  "Almost done…",
];

export default function ScanAnimation() {
  const [index, setIndex] = useState(0);
  const [dots, setDots] = useState("");

  useEffect(() => {
    const msgTimer = setInterval(() => {
      setIndex(i => (i + 1) % MESSAGES.length);
    }, 1400);
    return () => clearInterval(msgTimer);
  }, []);

  useEffect(() => {
    const dotTimer = setInterval(() => {
      setDots(d => (d.length >= 3 ? "" : d + "."));
    }, 400);
    return () => clearInterval(dotTimer);
  }, []);

  return (
    <div className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl px-6 py-8 flex flex-col items-center gap-4">
      {/* Animated bars */}
      <div className="flex items-end gap-1 h-10">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="w-1.5 rounded-sm"
            style={{
              background: "var(--red-accent)",
              opacity: 0.7,
              animation: `barPulse 1s ease-in-out ${(i * 0.08).toFixed(2)}s infinite alternate`,
              height: `${Math.random() * 60 + 20}%`,
            }}
          />
        ))}
      </div>

      <p
        className="text-sm text-gray-300 font-mono"
        style={{ fontFamily: "JetBrains Mono, monospace" }}
      >
        {MESSAGES[index]}{dots}
      </p>

      <style>{`
        @keyframes barPulse {
          from { transform: scaleY(0.4); }
          to { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}
