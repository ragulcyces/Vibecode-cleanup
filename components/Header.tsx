const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL ?? "https://codedetox.cyces.co/book";

export default function Header() {
  return (
    <header className="w-full bg-black absolute top-0 left-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <a href="https://codedetox.cyces.co" className="flex flex-col leading-none">
          <span className="text-white font-extrabold text-2xl tracking-tight">
            Cyces<span style={{ color: "var(--red-accent)" }}>.</span>
          </span>
          <span className="text-gray-300 text-[11px] font-semibold tracking-wide -mt-0.5 self-end">
            Code Detox
          </span>
        </a>

        {/* Nav */}
        <nav className="flex items-center gap-8 md:gap-10">
          <a href="#how" className="hidden md:inline text-sm text-gray-400 hover:text-white transition-colors">
            How It Works
          </a>
          <a href="#case" className="hidden md:inline text-sm text-gray-400 hover:text-white transition-colors">
            Case Study
          </a>
          <a
            href={BOOKING_URL}
            className="text-sm font-bold px-6 py-2.5 rounded-full text-white transition-colors"
            style={{ background: "var(--red-accent)" }}
            onMouseEnter={e => (e.currentTarget.style.background = "var(--red-hover)")}
            onMouseLeave={e => (e.currentTarget.style.background = "var(--red-accent)")}
          >
            Talk to Us
          </a>
        </nav>
      </div>
    </header>
  );
}
