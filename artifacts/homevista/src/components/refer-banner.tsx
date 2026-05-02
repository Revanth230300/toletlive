import { useState } from "react";
import { Link } from "wouter";
import { Gift, X, ArrowRight } from "lucide-react";

const STORAGE_KEY = "tolet-refer-banner-dismissed";

export function ReferBanner() {
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) === "1";
  });

  if (dismissed) return null;

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, "1");
    setDismissed(true);
  }

  return (
    <div
      className="relative w-full flex items-center justify-between gap-3 px-4 py-2.5"
      style={{
        background: "linear-gradient(90deg, #1E3932 0%, #00754A 50%, #1E3932 100%)",
      }}
    >
      {/* Left content */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="shrink-0 h-7 w-7 rounded-full bg-white/15 flex items-center justify-center">
          <Gift className="h-3.5 w-3.5 text-emerald-300" />
        </div>
        <p className="text-white text-xs md:text-sm font-medium truncate">
          <span className="font-bold text-emerald-300">Earn ₹9 per upload &amp; ₹9 per referral</span>
          <span className="text-white/80 hidden sm:inline"> — Join our field partner network. No investment needed.</span>
        </p>
      </div>

      {/* CTA + dismiss */}
      <div className="flex items-center gap-2 shrink-0">
        <Link href="/refer" onClick={dismiss}>
          <button
            className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-all"
            style={{ backgroundColor: "rgba(255,255,255,0.18)", color: "#fff", border: "1px solid rgba(255,255,255,0.25)" }}
          >
            Refer now <ArrowRight className="h-3 w-3" />
          </button>
        </Link>
        <button
          onClick={dismiss}
          className="h-6 w-6 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
