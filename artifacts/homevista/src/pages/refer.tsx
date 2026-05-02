import { useState } from "react";
import { Link } from "wouter";
import { useAuth, useUser } from "@clerk/react";
import {
  Gift, Copy, CheckCheck, Share2, Users, IndianRupee,
  ArrowRight, Star, Smartphone, Trophy, ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

function getReferralCode(userId: string) {
  const clean = userId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return "TL" + clean.slice(-6);
}

const REWARDS = [
  { icon: <IndianRupee className="h-5 w-5 text-emerald-600" />, label: "₹200 rent credit", desc: "Added to your account when your friend signs a lease" },
  { icon: <Gift className="h-5 w-5 text-amber-500" />, label: "₹100 friend bonus", desc: "Your friend gets ₹100 off their first month's brokerage" },
  { icon: <Trophy className="h-5 w-5 text-violet-500" />, label: "Leaderboard rewards", desc: "Top referrers each month win exclusive cashback prizes" },
];

const HOW_IT_WORKS = [
  { step: "1", title: "Copy your link", desc: "Share your unique referral link via WhatsApp, Instagram or SMS." },
  { step: "2", title: "Friend signs up", desc: "Your friend browses verified properties and finds a home." },
  { step: "3", title: "Earn ₹200", desc: "Once they sign a lease, ₹200 is credited to your account." },
];

export default function Refer() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const code = isSignedIn && user ? getReferralCode(user.id) : "XXXXXX";
  const referralUrl = `${window.location.origin}/?ref=${code}`;

  function copy() {
    if (!isSignedIn) return;
    navigator.clipboard.writeText(referralUrl).then(() => {
      setCopied(true);
      toast({ title: "Link copied!", description: "Share it on WhatsApp or Instagram." });
      setTimeout(() => setCopied(false), 2500);
    });
  }

  function share() {
    if (!isSignedIn) return;
    if (navigator.share) {
      navigator.share({
        title: "Find your next home on tolet.live",
        text: "I use tolet.live to find fraud-free rentals in India. Use my link and get ₹100 off your first month!",
        url: referralUrl,
      }).catch(() => {});
    } else {
      copy();
    }
  }

  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero ── */}
      <section
        className="py-14 md:py-20 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #1E3932 0%, #00754A 60%, #1E3932 100%)" }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #6EE7B7, transparent)" }} />
        <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #6EE7B7, transparent)" }} />

        <div className="container px-4 md:px-6 max-w-2xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6"
            style={{ backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}>
            <Gift className="h-4 w-4 text-emerald-300" />
            <span className="text-sm font-semibold text-emerald-200">Refer &amp; Earn</span>
          </div>
          <h1
            className="text-3xl md:text-5xl font-extrabold text-white mb-4"
            style={{ letterSpacing: "-0.03em" }}
          >
            Share tolet.live.<br />
            <span style={{ color: "#6EE7B7" }}>Earn ₹200 per referral.</span>
          </h1>
          <p className="text-white/70 text-sm md:text-base leading-relaxed max-w-lg mx-auto">
            Know someone searching for a home? Share your link. When they sign a lease,
            you both win — no brokers, no catch.
          </p>
        </div>
      </section>

      {/* ── Referral link box ── */}
      <section className="py-10 bg-muted/30">
        <div className="container px-4 md:px-6 max-w-xl mx-auto">
          <div className="bg-white dark:bg-card rounded-2xl border border-border/50 shadow-md p-6 md:p-8">

            {isSignedIn ? (
              <>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  Your unique referral link
                </p>
                <div className="flex gap-2 mt-2">
                  <Input
                    readOnly
                    value={referralUrl}
                    className="font-mono text-sm bg-muted/50 border-border/50 rounded-xl"
                  />
                  <Button
                    onClick={copy}
                    className="shrink-0 rounded-xl"
                    style={{ backgroundColor: copied ? "#00754A" : undefined }}
                  >
                    {copied
                      ? <><CheckCheck className="h-4 w-4 mr-1.5" />Copied</>
                      : <><Copy className="h-4 w-4 mr-1.5" />Copy</>}
                  </Button>
                </div>

                <div className="flex items-center gap-3 mt-4">
                  <div className="h-px flex-1 bg-border/50" />
                  <span className="text-xs text-muted-foreground">or share directly</span>
                  <div className="h-px flex-1 bg-border/50" />
                </div>

                <div className="flex gap-3 mt-4">
                  {/* WhatsApp */}
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Find your next verified home on tolet.live — India's most honest rental portal. Use my link and get ₹100 off: ${referralUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                  >
                    <Button variant="outline" className="w-full rounded-xl text-sm font-semibold gap-2 border-green-200 text-green-700 hover:bg-green-50">
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                      WhatsApp
                    </Button>
                  </a>
                  {/* Share / Copy fallback */}
                  <Button variant="outline" onClick={share} className="flex-1 rounded-xl text-sm font-semibold gap-2">
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button>
                </div>

                {/* Code pill */}
                <div className="mt-5 flex items-center gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100">
                  <div className="h-9 w-9 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                    <Star className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Your referral code</p>
                    <p className="font-mono font-bold text-emerald-700 text-sm tracking-widest">{code}</p>
                  </div>
                </div>
              </>
            ) : (
              /* Not signed in — prompt */
              <div className="text-center py-4">
                <div className="h-16 w-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                  <Gift className="h-8 w-8 text-emerald-500" />
                </div>
                <h3 className="font-bold text-lg mb-2">Sign in to get your link</h3>
                <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
                  Create a free account to generate your personal referral link and start earning.
                </p>
                <Link href="/sign-up">
                  <Button className="rounded-full font-semibold px-8" style={{ backgroundColor: "#00754A", color: "#fff" }}>
                    Sign up free <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Rewards ── */}
      <section className="py-12">
        <div className="container px-4 md:px-6 max-w-3xl mx-auto">
          <h2 className="text-xl font-bold text-center mb-8" style={{ letterSpacing: "-0.02em" }}>What you both earn</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {REWARDS.map(({ icon, label, desc }) => (
              <div key={label} className="bg-white dark:bg-card rounded-2xl border border-border/50 p-5 shadow-sm">
                <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center mb-3">
                  {icon}
                </div>
                <p className="font-bold text-sm mb-1">{label}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-12 bg-muted/30 border-t border-border/50">
        <div className="container px-4 md:px-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-center mb-8" style={{ letterSpacing: "-0.02em" }}>How it works</h2>
          <div className="relative">
            {/* connector line */}
            <div className="absolute left-5 top-8 bottom-8 w-px bg-border hidden sm:block" />
            <div className="space-y-6">
              {HOW_IT_WORKS.map(({ step, title, desc }) => (
                <div key={step} className="flex gap-5 items-start">
                  <div
                    className="shrink-0 h-10 w-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md z-10"
                    style={{ backgroundColor: "#00754A" }}
                  >
                    {step}
                  </div>
                  <div className="pt-1.5">
                    <p className="font-semibold text-sm">{title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="py-14">
        <div className="container px-4 md:px-6 max-w-xl mx-auto text-center">
          <Smartphone className="h-9 w-9 text-primary mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2" style={{ letterSpacing: "-0.02em" }}>
            Know a friend looking for a home?
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Share your link on WhatsApp right now — it takes 10 seconds and earns you ₹200.
          </p>
          {isSignedIn ? (
            <Button
              onClick={copy}
              className="rounded-full font-semibold px-8"
              style={{ backgroundColor: "#00754A", color: "#fff" }}
            >
              {copied ? <><CheckCheck className="h-4 w-4 mr-2" />Copied!</> : <><Copy className="h-4 w-4 mr-2" />Copy My Referral Link</>}
            </Button>
          ) : (
            <Link href="/sign-up">
              <Button className="rounded-full font-semibold px-8" style={{ backgroundColor: "#00754A", color: "#fff" }}>
                Get My Referral Link <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          )}
        </div>
      </section>

    </div>
  );
}
