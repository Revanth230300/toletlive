import { useState } from "react";
import { Link } from "wouter";
import { useAuth, useUser } from "@clerk/react";
import {
  Gift, Copy, CheckCheck, Share2, Star,
  ArrowRight, Smartphone, Trophy, Upload, Users, Bike,
  IndianRupee, Wallet, ClipboardCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

function getReferralCode(userId: string) {
  const clean = userId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return "TL" + clean.slice(-6);
}

const FIELD_HOW = [
  { step: "1", icon: <ClipboardCheck className="h-5 w-5 text-emerald-600" />, title: "Register as Field Partner", desc: "Sign up free and get your unique partner code in seconds." },
  { step: "2", icon: <Upload className="h-5 w-5 text-emerald-600" />, title: "Upload a property listing", desc: "Visit any home, click photos, fill the form. Each verified upload = ₹9 credited instantly." },
  { step: "3", icon: <Users className="h-5 w-5 text-emerald-600" />, title: "Refer a landlord or tenant", desc: "Share your referral link. Every person who joins using your code = ₹9 more." },
  { step: "4", icon: <Wallet className="h-5 w-5 text-emerald-600" />, title: "Withdraw your earnings", desc: "Cash out to UPI or bank account anytime your balance crosses ₹50." },
];

const EARNING_EXAMPLES = [
  { uploads: 10, refs: 5, daily: 10 * 9 + 5 * 9, label: "Light day" },
  { uploads: 25, refs: 10, daily: 25 * 9 + 10 * 9, label: "Good day" },
  { uploads: 50, refs: 20, daily: 50 * 9 + 20 * 9, label: "Top performer" },
];

export default function Refer() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"field" | "referral">("field");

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
        title: "Earn with tolet.live — ₹9 per referral",
        text: "Join tolet.live as a field partner. Earn ₹9 per property upload or referral. Use my code!",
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
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #6EE7B7, transparent)" }} />
        <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #6EE7B7, transparent)" }} />

        <div className="container px-4 md:px-6 max-w-3xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6"
            style={{ backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}>
            <Bike className="h-4 w-4 text-emerald-300" />
            <span className="text-sm font-semibold text-emerald-200">Field Partner Program</span>
          </div>
          <h1
            className="text-3xl md:text-5xl font-extrabold text-white mb-4"
            style={{ letterSpacing: "-0.03em" }}
          >
            Earn <span style={{ color: "#6EE7B7" }}>₹9</span> for every upload.<br />
            Earn <span style={{ color: "#6EE7B7" }}>₹9</span> for every referral.
          </h1>
          <p className="text-white/70 text-sm md:text-base leading-relaxed max-w-xl mx-auto mb-8">
            Join our on-ground field partner network. Upload verified property listings or refer landlords and tenants to tolet.live — and earn ₹9 instantly for each one.
          </p>

          {/* Earning stat pills */}
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { label: "Per property upload", value: "₹9" },
              { label: "Per referral", value: "₹9" },
              { label: "Min. withdrawal", value: "₹50" },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-2xl px-5 py-3 text-center"
                style={{ backgroundColor: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.18)" }}>
                <p className="text-2xl font-extrabold text-white" style={{ letterSpacing: "-0.02em" }}>{value}</p>
                <p className="text-xs text-white/60 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tab switcher ── */}
      <div className="sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-border/50">
        <div className="container px-4 md:px-6 max-w-2xl mx-auto flex gap-0">
          {[
            { key: "field", label: "Field Partner (Upload)", icon: <Upload className="h-4 w-4" /> },
            { key: "referral", label: "Refer a Friend", icon: <Users className="h-4 w-4" /> },
          ].map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as "field" | "referral")}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold border-b-2 transition-all"
              style={{
                borderColor: activeTab === key ? "#00754A" : "transparent",
                color: activeTab === key ? "#00754A" : undefined,
              }}
            >
              {icon} {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Field Partner tab ── */}
      {activeTab === "field" && (
        <>
          {/* How it works */}
          <section className="py-12">
            <div className="container px-4 md:px-6 max-w-2xl mx-auto">
              <h2 className="text-xl font-bold mb-8 text-center" style={{ letterSpacing: "-0.02em" }}>
                How field partners earn
              </h2>
              <div className="relative">
                <div className="absolute left-5 top-8 bottom-8 w-px bg-border hidden sm:block" />
                <div className="space-y-6">
                  {FIELD_HOW.map(({ step, icon, title, desc }) => (
                    <div key={step} className="flex gap-5 items-start">
                      <div
                        className="shrink-0 h-10 w-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md z-10"
                        style={{ backgroundColor: "#00754A" }}
                      >
                        {step}
                      </div>
                      <div className="pt-1.5 bg-white dark:bg-card rounded-2xl border border-border/50 p-4 flex-1 flex items-start gap-3 shadow-sm">
                        <div className="shrink-0 h-9 w-9 rounded-xl bg-emerald-50 flex items-center justify-center">{icon}</div>
                        <div>
                          <p className="font-semibold text-sm">{title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Earning calculator */}
          <section className="py-12 bg-muted/40 border-t border-border/50">
            <div className="container px-4 md:px-6 max-w-2xl mx-auto">
              <h2 className="text-xl font-bold mb-2 text-center" style={{ letterSpacing: "-0.02em" }}>Earning potential</h2>
              <p className="text-muted-foreground text-sm text-center mb-8">₹9 per upload + ₹9 per referral</p>
              <div className="grid sm:grid-cols-3 gap-4">
                {EARNING_EXAMPLES.map(({ uploads, refs, daily, label }) => (
                  <div key={label} className="bg-white dark:bg-card rounded-2xl border border-border/50 p-5 shadow-sm text-center">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 px-2 py-0.5 rounded-full bg-muted">{label}</span>
                    <p className="text-3xl font-extrabold text-emerald-600 mb-1" style={{ letterSpacing: "-0.02em" }}>₹{daily}</p>
                    <p className="text-xs text-muted-foreground">per day</p>
                    <div className="mt-4 pt-4 border-t border-border/50 space-y-1 text-left">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{uploads} uploads × ₹9</span>
                        <span className="font-semibold">₹{uploads * 9}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{refs} referrals × ₹9</span>
                        <span className="font-semibold">₹{refs * 9}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-center text-xs text-muted-foreground mt-6">
                Earnings are illustrative. Payouts on verified uploads &amp; referrals only.
              </p>
            </div>
          </section>

          {/* Join CTA */}
          <section className="py-14">
            <div className="container px-4 md:px-6 max-w-xl mx-auto text-center">
              <Bike className="h-10 w-10 text-primary mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2" style={{ letterSpacing: "-0.02em" }}>
                Become a Field Partner today
              </h2>
              <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                No investment. No target. Work at your own pace — on your bike, in your neighbourhood. Every listing you upload helps a family find a safe home.
              </p>
              {isSignedIn ? (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">Your partner code</p>
                  <div className="inline-flex items-center gap-3 rounded-2xl px-5 py-3 bg-emerald-50 border border-emerald-100">
                    <Star className="h-4 w-4 text-emerald-600" />
                    <span className="font-mono font-bold text-emerald-700 tracking-widest">{code}</span>
                  </div>
                  <div className="pt-2">
                    <Button
                      onClick={copy}
                      className="rounded-full font-semibold px-8"
                      style={{ backgroundColor: "#00754A", color: "#fff" }}
                    >
                      {copied ? <><CheckCheck className="h-4 w-4 mr-2" />Copied!</> : <><Copy className="h-4 w-4 mr-2" />Copy My Partner Link</>}
                    </Button>
                  </div>
                </div>
              ) : (
                <Link href="/sign-up">
                  <Button className="rounded-full font-semibold px-8" style={{ backgroundColor: "#00754A", color: "#fff" }}>
                    Join as Field Partner <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              )}
            </div>
          </section>
        </>
      )}

      {/* ── Referral tab ── */}
      {activeTab === "referral" && (
        <section className="py-10">
          <div className="container px-4 md:px-6 max-w-xl mx-auto">
            <div className="bg-white dark:bg-card rounded-2xl border border-border/50 shadow-md p-6 md:p-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                  <Gift className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="font-bold text-base">Refer &amp; Earn ₹9</p>
                  <p className="text-xs text-muted-foreground">Each friend who joins using your link = ₹9 for you</p>
                </div>
              </div>

              {isSignedIn ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                    Your referral link
                  </p>
                  <div className="flex gap-2">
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
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`Earn ₹9 per referral on tolet.live — India's honest rental portal. Join using my link: ${referralUrl}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1"
                    >
                      <Button variant="outline" className="w-full rounded-xl text-sm font-semibold gap-2 border-green-200 text-green-700 hover:bg-green-50">
                        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                        WhatsApp
                      </Button>
                    </a>
                    <Button variant="outline" onClick={share} className="flex-1 rounded-xl text-sm font-semibold gap-2">
                      <Share2 className="h-4 w-4" />
                      Share
                    </Button>
                  </div>

                  <div className="mt-5 flex items-center gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100">
                    <div className="h-9 w-9 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                      <Star className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Your referral code</p>
                      <p className="font-mono font-bold text-emerald-700 text-sm tracking-widest">{code}</p>
                    </div>
                    <div className="ml-auto text-right">
                      <p className="text-xs text-muted-foreground">You earn</p>
                      <p className="font-bold text-emerald-700 text-lg">₹9 <span className="text-xs font-normal text-muted-foreground">/ referral</span></p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-4">
                  <h3 className="font-bold text-lg mb-2">Sign in to get your link</h3>
                  <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
                    Create a free account and start earning ₹9 for every person you refer.
                  </p>
                  <Link href="/sign-up">
                    <Button className="rounded-full font-semibold px-8" style={{ backgroundColor: "#00754A", color: "#fff" }}>
                      Sign up free <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Simple steps */}
            <div className="mt-8 grid grid-cols-3 gap-3 text-center">
              {[
                { n: "1", t: "Share your link" },
                { n: "2", t: "Friend joins" },
                { n: "3", t: "You earn ₹9" },
              ].map(({ n, t }) => (
                <div key={n} className="bg-white dark:bg-card rounded-2xl border border-border/50 p-4 shadow-sm">
                  <div className="h-8 w-8 rounded-full text-white text-sm font-bold flex items-center justify-center mx-auto mb-2"
                    style={{ backgroundColor: "#00754A" }}>
                    {n}
                  </div>
                  <p className="text-xs font-semibold">{t}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
