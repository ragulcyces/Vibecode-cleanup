// Real brand logos as SVG files. Drop the 7 SVGs you pasted into
// /public/logos/ named logo1.svg ... logo7.svg (any order — they all scroll).
const LOGOS = [
  "/logos/logo1.svg",
  "/logos/logo2.svg",
  "/logos/logo3.svg",
  "/logos/logo4.svg",
  "/logos/logo5.svg",
  "/logos/logo6.svg",
  "/logos/logo7.svg",
];

const LOGO_HEIGHT = 34;

export default function ToolMarquee() {
  // Duplicate the list so the -50% translate loops seamlessly.
  const loop = [...LOGOS, ...LOGOS];

  return (
    <section className="w-full bg-white py-14">
      <p className="text-center text-lg md:text-xl font-extrabold tracking-[0.2em] text-[#0f1c2e] uppercase mb-10">
        We&apos;ve cleaned up code built with
      </p>

      <div
        className="marquee-mask relative overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="marquee-track items-center gap-16 pr-16">
          {loop.map((src, i) => (
            <span
              key={`${src}-${i}`}
              className="flex items-center justify-center shrink-0"
              style={{ height: LOGO_HEIGHT }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt="AI build tool logo"
                style={{ height: LOGO_HEIGHT, width: "auto" }}
                className="object-contain opacity-80 hover:opacity-100 transition-opacity"
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
