import { useEffect, useState } from "react";
import { Link } from "wouter";
import { X, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const SESSION_KEY = "tolet-mission-seen";

export function MissionPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem(SESSION_KEY);
    if (!seen) {
      const timer = setTimeout(() => setOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  function dismiss() {
    sessionStorage.setItem(SESSION_KEY, "1");
    setOpen(false);
  }

  if (!open) return null;

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.72)", backdropFilter: "blur(3px)" }}
      onClick={dismiss}
    >
      {/* Billboard card */}
      <div
        className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "linear-gradient(155deg, #1E3932 0%, #00754A 55%, #1E3932 100%)",
          border: "3px solid rgba(255,255,255,0.18)",
          boxShadow: "0 0 0 1px #00754A, 0 32px 80px rgba(0,0,0,0.6)",
        }}
      >
        {/* Top bar — hoarding frame detail */}
        <div className="flex items-center justify-between px-6 pt-5 pb-0">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400 opacity-80" />
            <div className="h-2 w-2 rounded-full bg-emerald-400 opacity-50" />
            <div className="h-2 w-2 rounded-full bg-emerald-400 opacity-30" />
            <span className="ml-2 text-[10px] font-bold tracking-[0.2em] uppercase text-white/40">
              tolet.live · official
            </span>
          </div>
          <button
            onClick={dismiss}
            className="h-7 w-7 rounded-full flex items-center justify-center transition-colors hover:bg-white/10 text-white/50 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main content */}
        <div className="px-8 pt-6 pb-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 mb-5"
            style={{ backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}>
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            <span className="text-xs font-semibold text-emerald-200 tracking-wide">Our Mission</span>
          </div>

          {/* Headline */}
          <h2
            className="text-white font-extrabold leading-tight mb-4"
            style={{
              fontSize: "clamp(1.6rem, 5vw, 2.25rem)",
              letterSpacing: "-0.03em",
              textShadow: "0 2px 16px rgba(0,0,0,0.4)",
            }}
          >
            Making India's Rental&nbsp;Market<br />
            <span style={{ color: "#6EE7B7" }}>Honest Again.</span>
          </h2>

          {/* Body */}
          <p className="text-white/75 text-sm leading-relaxed mb-8 max-w-sm">
            Half of every rental listing in India is fraudulent. We built&nbsp;
            <span className="text-emerald-300 font-semibold">tolet.live</span> to change that —
            one verified property, one protected tenant at a time.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/properties?forRent=true" onClick={dismiss} className="flex-1">
              <Button
                className="w-full rounded-full font-bold text-sm h-11 shadow-lg"
                style={{ backgroundColor: "#fff", color: "#006241" }}
              >
                Browse Properties <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </Link>
            <Link href="/post-property" onClick={dismiss} className="flex-1">
              <Button
                variant="outline"
                className="w-full rounded-full font-semibold text-sm h-11 border-white/30 text-white hover:bg-white/10 hover:text-white"
                style={{ backgroundColor: "transparent" }}
              >
                List Your Property
              </Button>
            </Link>
          </div>

          {/* Fine-print dismiss */}
          <p
            className="text-center text-white/30 text-[11px] mt-5 cursor-pointer hover:text-white/50 transition-colors"
            onClick={dismiss}
          >
            Tap anywhere outside to close
          </p>
        </div>

        {/* Bottom hoarding strip */}
        <div
          className="h-2 w-full"
          style={{ background: "linear-gradient(90deg, #6EE7B7, #00754A, #1E3932, #00754A, #6EE7B7)" }}
        />
      </div>
    </div>
  );
}
