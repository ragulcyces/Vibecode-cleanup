const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL ?? "https://codedetox.cyces.co/book";

export interface Issue {
  title: string;
  description: string;
  severity: "High" | "Medium" | "Low";
  category: string;
}

interface Props {
  issues: Issue[];
  clean: boolean;
}

const SEVERITY_STYLES: Record<string, string> = {
  High: "text-red-400 bg-red-950 border-red-900",
  Medium: "text-amber-400 bg-amber-950 border-amber-900",
  Low: "text-gray-400 bg-gray-900 border-gray-800",
};

const SEVERITY_DOT: Record<string, string> = {
  High: "bg-red-500",
  Medium: "bg-amber-400",
  Low: "bg-gray-500",
};

export default function IssuesBox({ issues, clean }: Props) {
  if (clean || issues.length === 0) {
    return (
      <div className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl px-6 py-8 text-center">
        <p className="text-2xl mb-2">✓</p>
        <p className="text-white font-semibold mb-1">No serious vulnerabilities spotted</p>
        <p className="text-sm text-gray-400 mb-6">
          This scan didn&apos;t surface any major security or structural issues in what you shared.
          That&apos;s a good sign, though a quick scan can only see so much. A full audit goes deeper.
        </p>
        <a
          href={BOOKING_URL}
          className="inline-block text-sm font-semibold px-5 py-2.5 rounded-md text-white transition-colors"
          style={{ background: "var(--red-accent)" }}
        >
          Book a Free Audit Anyway
        </a>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-white font-semibold text-lg">
          {issues.length} Issue{issues.length !== 1 ? "s" : ""} Found
        </h2>
        <a
          href={BOOKING_URL}
          className="text-sm font-semibold px-4 py-2 rounded-md text-white transition-colors"
          style={{ background: "var(--red-accent)" }}
        >
          Fix These → Book Audit
        </a>
      </div>

      {issues.map((issue, i) => (
        <div
          key={i}
          className="bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl px-5 py-4 flex flex-col gap-2"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full shrink-0 mt-1 ${SEVERITY_DOT[issue.severity] ?? "bg-gray-500"}`} />
              <span className="text-white font-medium text-sm">{issue.title}</span>
            </div>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded border shrink-0 ${
                SEVERITY_STYLES[issue.severity] ?? SEVERITY_STYLES.Low
              }`}
            >
              {issue.severity}
            </span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed pl-4">{issue.description}</p>
          <p className="text-xs text-gray-600 pl-4">Category: {issue.category}</p>
        </div>
      ))}

      <p className="text-xs text-gray-600 text-center mt-1">
        This scan identifies problems, not fixes. A full Code Detox audit gives you the fix list.
      </p>
    </div>
  );
}
