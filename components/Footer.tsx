import { useState } from "react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    try {
      await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "newsletter" }),
      });
    } catch {
      /* non-blocking */
    }
    setSent(true);
  }

  return (
    <footer className="w-full bg-white text-[#1a1a1a] mt-24">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-8">
        <div className="flex flex-col md:flex-row justify-between gap-12">
          {/* Company links */}
          <div>
            <h3 className="font-bold text-sm mb-4" style={{ color: "var(--red-accent)" }}>
              company
            </h3>
            <ul className="flex flex-col gap-2 text-sm text-gray-700">
              <li><a href="https://codedetox.cyces.co/about" className="hover:text-black transition-colors">About</a></li>
              <li><a href="#how" className="hover:text-black transition-colors">how it work</a></li>
              <li><a href="#pricing" className="hover:text-black transition-colors">pricing</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:w-80">
            <h3 className="text-2xl font-semibold leading-tight mb-5">Join our<br />newsletter</h3>
            {sent ? (
              <p className="text-sm text-gray-600">Thanks, you&apos;re subscribed.</p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex items-center border-b border-gray-300 pb-1">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Email"
                  className="flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none py-1"
                />
                <button type="submit" className="text-sm font-semibold text-gray-700 hover:text-black transition-colors px-2">
                  OK
                </button>
              </form>
            )}
            {/* Social */}
            <div className="flex items-center gap-4 mt-6 text-gray-700">
              <a href="#" aria-label="LinkedIn" className="hover:text-black transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.25 8h4.5v15H.25V8zm7.5 0h4.31v2.05h.06c.6-1.14 2.07-2.34 4.26-2.34 4.56 0 5.4 3 5.4 6.9V23h-4.5v-6.43c0-1.53-.03-3.5-2.13-3.5-2.13 0-2.46 1.66-2.46 3.38V23h-4.5V8z"/></svg>
              </a>
              <a href="#" aria-label="YouTube" className="hover:text-black transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.5 15.5v-7l6.5 3.5-6.5 3.5z"/></svg>
              </a>
              <a href="#" aria-label="Dribbble" className="hover:text-black transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm7.93 5.53a10.2 10.2 0 0 1 2.3 6.37c-.34-.07-3.7-.75-7.08-.33-.07-.17-.14-.35-.22-.53-.21-.5-.45-1-.69-1.49 3.74-1.52 5.44-3.72 5.69-4.02zM12 1.78c2.6 0 4.98.98 6.78 2.58-.21.3-1.74 2.36-5.35 3.71a48 48 0 0 0-3.4-5.31A10.3 10.3 0 0 1 12 1.78zM7.7 3.4a56 56 0 0 1 3.37 5.24C6.8 9.77 3.06 9.75 2.66 9.75A10.27 10.27 0 0 1 7.7 3.4zM1.76 12v-.3c.38.01 4.79.06 9.5-1.35.27.53.52 1.07.76 1.61l-.36.1c-4.88 1.58-7.47 5.88-7.69 6.25A10.2 10.2 0 0 1 1.76 12zm10.24 10.23a10.2 10.2 0 0 1-6.3-2.16c.17-.35 2.07-4.01 7.41-5.87l.06-.02a42.6 42.6 0 0 1 2.2 7.8 10.2 10.2 0 0 1-3.37.25zm5.1-1.2a44 44 0 0 0-2-7.42c3.18-.5 5.96.32 6.31.43a10.23 10.23 0 0 1-4.31 6.99z"/></svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border border-gray-200 rounded-lg px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
          <span>Copyright © {new Date().getFullYear()} Cyces Innovation Labs LLP. All rights reserved.</span>
          <a href="https://codedetox.cyces.co/terms" className="hover:text-gray-800 transition-colors">fine print</a>
        </div>
      </div>
    </footer>
  );
}
