import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useAuth, useUser } from "@clerk/react";
import {
  Gift, Copy, CheckCheck, Share2, Star,
  ArrowRight, Trophy, Upload, Users, Bike,
  Wallet, ClipboardCheck, Medal, Crown, Flame,
  TrendingUp, MapPin, Calendar, IndianRupee, Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

function useLiveStats() {
  const seed = useRef({
    uploads: 1247 + Math.floor(Math.random() * 80),
    referrals: 493 + Math.floor(Math.random() * 40),
  });
  const [stats, setStats] = useState({
    uploads: seed.current.uploads,
    referrals: seed.current.referrals,
    paid: (seed.current.uploads + seed.current.referrals) * 9,
  });
  const [flash, setFlash] = useState<"uploads" | "referrals" | null>(null);

  useEffect(() => {
    function tick(kind: "uploads" | "referrals") {
      setStats((prev) => {
        const next = { ...prev, [kind]: prev[kind] + 1, paid: prev.paid + 9 };
        return next;
      });
      setFlash(kind);
      setTimeout(() => setFlash(null), 700);
      scheduleNext(kind);
    }

    function scheduleNext(kind: "uploads" | "referrals") {
      const delay = kind === "uploads"
        ? 4000 + Math.random() * 6000
        : 7000 + Math.random() * 10000;
      setTimeout(() => tick(kind), delay);
    }

    const t1 = setTimeout(() => scheduleNext("uploads"), 3000 + Math.random() * 3000);
    const t2 = setTimeout(() => scheduleNext("referrals"), 6000 + Math.random() * 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return { stats, flash };
}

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

interface LeaderEntry {
  rank: number;
  name: string;
  city: string;
  uploads: number;
  referrals: number;
  streak: number; // days active this week
  earned: number;
  badge?: "gold" | "silver" | "bronze";
}

const WEEKLY_LEADERS: LeaderEntry[] = [
  { rank: 1, name: "Ravi Kumar", city: "Bengaluru", uploads: 67, referrals: 31, streak: 7, earned: (67 + 31) * 9, badge: "gold" },
  { rank: 2, name: "Priya Devi", city: "Hyderabad", uploads: 59, referrals: 28, streak: 7, earned: (59 + 28) * 9, badge: "silver" },
  { rank: 3, name: "Arun Sharma", city: "Mumbai", uploads: 54, referrals: 22, streak: 6, earned: (54 + 22) * 9, badge: "bronze" },
  { rank: 4, name: "Lakshmi N.", city: "Chennai", uploads: 48, referrals: 19, streak: 6, earned: (48 + 19) * 9 },
  { rank: 5, name: "Mohammed Irfan", city: "Delhi NCR", uploads: 45, referrals: 17, streak: 5, earned: (45 + 17) * 9 },
  { rank: 6, name: "Sunita Yadav", city: "Pune", uploads: 41, referrals: 15, streak: 5, earned: (41 + 15) * 9 },
  { rank: 7, name: "Karthik R.", city: "Bengaluru", uploads: 38, referrals: 14, streak: 4, earned: (38 + 14) * 9 },
  { rank: 8, name: "Deepa Menon", city: "Kochi", uploads: 35, referrals: 12, streak: 4, earned: (35 + 12) * 9 },
  { rank: 9, name: "Vijay Patil", city: "Ahmedabad", uploads: 33, referrals: 11, streak: 3, earned: (33 + 11) * 9 },
  { rank: 10, name: "Ananya Bose", city: "Kolkata", uploads: 30, referrals: 10, streak: 3, earned: (30 + 10) * 9 },
];

const MONTHLY_LEADERS: LeaderEntry[] = [
  { rank: 1, name: "Ravi Kumar", city: "Bengaluru", uploads: 312, referrals: 134, streak: 28, earned: (312 + 134) * 9, badge: "gold" },
  { rank: 2, name: "Mohammed Irfan", city: "Delhi NCR", uploads: 289, referrals: 120, streak: 26, earned: (289 + 120) * 9, badge: "silver" },
  { rank: 3, name: "Sunita Yadav", city: "Pune", uploads: 264, referrals: 108, streak: 25, earned: (264 + 108) * 9, badge: "bronze" },
  { rank: 4, name: "Priya Devi", city: "Hyderabad", uploads: 241, referrals: 99, streak: 24, earned: (241 + 99) * 9 },
  { rank: 5, name: "Arun Sharma", city: "Mumbai", uploads: 228, referrals: 92, streak: 23, earned: (228 + 92) * 9 },
  { rank: 6, name: "Karthik R.", city: "Bengaluru", uploads: 210, referrals: 85, streak: 21, earned: (210 + 85) * 9 },
  { rank: 7, name: "Lakshmi N.", city: "Chennai", uploads: 196, referrals: 79, streak: 20, earned: (196 + 79) * 9 },
  { rank: 8, name: "Vijay Patil", city: "Ahmedabad", uploads: 183, referrals: 72, streak: 19, earned: (183 + 72) * 9 },
  { rank: 9, name: "Deepa Menon", city: "Kochi", uploads: 171, referrals: 66, streak: 18, earned: (171 + 66) * 9 },
  { rank: 10, name: "Ananya Bose", city: "Kolkata", uploads: 159, referrals: 60, streak: 17, earned: (159 + 60) * 9 },
];

const BADGE_CONFIG = {
  gold:   { bg: "#FEF3C7", border: "#FCD34D", text: "#92400E", icon: <Crown className="h-4 w-4" style={{ color: "#D97706" }} /> },
  silver: { bg: "#F1F5F9", border: "#CBD5E1", text: "#475569", icon: <Medal className="h-4 w-4" style={{ color: "#64748B" }} /> },
  bronze: { bg: "#FEF0E7", border: "#FDBA74", text: "#9A3412", icon: <Medal className="h-4 w-4" style={{ color: "#EA580C" }} /> },
};

const RANK_STYLE: Record<number, { bg: string; text: string }> = {
  1: { bg: "linear-gradient(135deg,#FEF3C7,#FDE68A)", text: "#92400E" },
  2: { bg: "linear-gradient(135deg,#F1F5F9,#E2E8F0)", text: "#475569" },
  3: { bg: "linear-gradient(135deg,#FEF0E7,#FED7AA)", text: "#9A3412" },
};

type Tab = "field" | "referral" | "leaderboard";

export default function Refer() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("field");
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");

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

  const { stats, flash } = useLiveStats();
  const leaders = period === "weekly" ? WEEKLY_LEADERS : MONTHLY_LEADERS;
  const topThree = leaders.slice(0, 3);
  const rest = leaders.slice(3);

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
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4" style={{ letterSpacing: "-0.03em" }}>
            Earn <span style={{ color: "#6EE7B7" }}>₹9</span> for every upload.<br />
            Earn <span style={{ color: "#6EE7B7" }}>₹9</span> for every referral.
          </h1>
          <p className="text-white/70 text-sm md:text-base leading-relaxed max-w-xl mx-auto mb-8">
            Join our on-ground field partner network. Upload verified property listings or refer landlords and tenants to tolet.live — and earn ₹9 instantly for each one.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-10">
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

          {/* ── Live activity counter ── */}
          <div className="rounded-2xl px-5 py-4 max-w-xl mx-auto"
            style={{ backgroundColor: "rgba(0,0,0,0.25)", border: "1px solid rgba(255,255,255,0.12)", backdropFilter: "blur(8px)" }}>
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: "#6EE7B7" }} />
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: "#34D399" }} />
              </span>
              <span className="text-xs font-semibold text-emerald-300 uppercase tracking-widest">Live today</span>
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <div className="grid grid-cols-3 divide-x divide-white/10">
              {[
                {
                  icon: <Upload className="h-4 w-4" />,
                  value: stats.uploads.toLocaleString("en-IN"),
                  label: "Uploads",
                  key: "uploads" as const,
                },
                {
                  icon: <Users className="h-4 w-4" />,
                  value: stats.referrals.toLocaleString("en-IN"),
                  label: "Referrals",
                  key: "referrals" as const,
                },
                {
                  icon: <IndianRupee className="h-4 w-4" />,
                  value: "₹" + stats.paid.toLocaleString("en-IN"),
                  label: "Paid out",
                  key: null,
                },
              ].map(({ icon, value, label, key }) => (
                <div key={label} className="flex flex-col items-center gap-1 px-4">
                  <div className="text-white/50">{icon}</div>
                  <p
                    className="text-xl font-extrabold transition-colors duration-300"
                    style={{
                      letterSpacing: "-0.02em",
                      color: key && flash === key ? "#6EE7B7" : "#ffffff",
                    }}
                  >
                    {value}
                  </p>
                  <p className="text-[10px] text-white/50 uppercase tracking-widest">{label}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ── Tab switcher ── */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border/50">
        <div className="container px-4 md:px-6 max-w-3xl mx-auto flex gap-0">
          {[
            { key: "field" as Tab, label: "How to Earn", icon: <Upload className="h-4 w-4" /> },
            { key: "referral" as Tab, label: "Refer a Friend", icon: <Users className="h-4 w-4" /> },
            { key: "leaderboard" as Tab, label: "Leaderboard", icon: <Trophy className="h-4 w-4" /> },
          ].map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => { setActiveTab(key); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-all"
              style={{
                borderColor: activeTab === key ? "#00754A" : "transparent",
                color: activeTab === key ? "#00754A" : undefined,
              }}
            >
              {icon} <span className="hidden sm:inline">{label}</span><span className="sm:hidden">{label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Field Partner tab ── */}
      {activeTab === "field" && (
        <>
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
                      <div className="shrink-0 h-10 w-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md z-10"
                        style={{ backgroundColor: "#00754A" }}>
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

          <section className="py-14">
            <div className="container px-4 md:px-6 max-w-xl mx-auto text-center">
              <Bike className="h-10 w-10 text-primary mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2" style={{ letterSpacing: "-0.02em" }}>Become a Field Partner today</h2>
              <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                No investment. No target. Work at your own pace — on your bike, in your neighbourhood.
              </p>
              {isSignedIn ? (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">Your partner code</p>
                  <div className="inline-flex items-center gap-3 rounded-2xl px-5 py-3 bg-emerald-50 border border-emerald-100">
                    <Star className="h-4 w-4 text-emerald-600" />
                    <span className="font-mono font-bold text-emerald-700 tracking-widest">{code}</span>
                  </div>
                  <div className="pt-2">
                    <Button onClick={copy} className="rounded-full font-semibold px-8"
                      style={{ backgroundColor: "#00754A", color: "#fff" }}>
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
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">Your referral link</p>
                  <div className="flex gap-2">
                    <Input readOnly value={referralUrl} className="font-mono text-sm bg-muted/50 border-border/50 rounded-xl" />
                    <Button onClick={copy} className="shrink-0 rounded-xl"
                      style={{ backgroundColor: copied ? "#00754A" : undefined }}>
                      {copied ? <><CheckCheck className="h-4 w-4 mr-1.5" />Copied</> : <><Copy className="h-4 w-4 mr-1.5" />Copy</>}
                    </Button>
                  </div>
                  <div className="flex items-center gap-3 mt-4">
                    <div className="h-px flex-1 bg-border/50" />
                    <span className="text-xs text-muted-foreground">or share directly</span>
                    <div className="h-px flex-1 bg-border/50" />
                  </div>
                  <div className="flex gap-3 mt-4">
                    <a href={`https://wa.me/?text=${encodeURIComponent(`Earn ₹9 per referral on tolet.live. Join using my link: ${referralUrl}`)}`}
                      target="_blank" rel="noopener noreferrer" className="flex-1">
                      <Button variant="outline" className="w-full rounded-xl text-sm font-semibold gap-2 border-green-200 text-green-700 hover:bg-green-50">
                        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                        WhatsApp
                      </Button>
                    </a>
                    <Button variant="outline" onClick={share} className="flex-1 rounded-xl text-sm font-semibold gap-2">
                      <Share2 className="h-4 w-4" /> Share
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
            <div className="mt-8 grid grid-cols-3 gap-3 text-center">
              {[{ n: "1", t: "Share your link" }, { n: "2", t: "Friend joins" }, { n: "3", t: "You earn ₹9" }].map(({ n, t }) => (
                <div key={n} className="bg-white dark:bg-card rounded-2xl border border-border/50 p-4 shadow-sm">
                  <div className="h-8 w-8 rounded-full text-white text-sm font-bold flex items-center justify-center mx-auto mb-2"
                    style={{ backgroundColor: "#00754A" }}>{n}</div>
                  <p className="text-xs font-semibold">{t}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Leaderboard tab ── */}
      {activeTab === "leaderboard" && (
        <section className="py-8">
          <div className="container px-4 md:px-6 max-w-3xl mx-auto">

            {/* Period toggle */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-bold" style={{ letterSpacing: "-0.02em" }}>Top Field Partners</h2>
                <p className="text-muted-foreground text-xs mt-0.5 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {period === "weekly" ? "This week · Mon – Sun" : "This month · May 2026"}
                </p>
              </div>
              <div className="flex rounded-xl overflow-hidden border border-border/60 text-sm font-semibold">
                <button
                  onClick={() => setPeriod("weekly")}
                  className="px-4 py-2 transition-colors"
                  style={{ backgroundColor: period === "weekly" ? "#00754A" : undefined, color: period === "weekly" ? "#fff" : undefined }}
                >
                  Weekly
                </button>
                <button
                  onClick={() => setPeriod("monthly")}
                  className="px-4 py-2 transition-colors"
                  style={{ backgroundColor: period === "monthly" ? "#00754A" : undefined, color: period === "monthly" ? "#fff" : undefined }}
                >
                  Monthly
                </button>
              </div>
            </div>

            {/* Podium — top 3 */}
            <div className="grid grid-cols-3 gap-3 mb-8 items-end">
              {/* Silver — rank 2 (left) */}
              {[topThree[1], topThree[0], topThree[2]].map((entry, podiumIndex) => {
                const heights = ["h-28", "h-36", "h-24"];
                const bgMap = ["#F1F5F9", "#FEF3C7", "#FEF0E7"];
                const borderMap = ["#CBD5E1", "#FCD34D", "#FDBA74"];
                const crownColors = ["#94A3B8", "#D97706", "#EA580C"];
                const medals = ["🥈", "🥇", "🥉"];
                return (
                  <div key={entry.rank} className="flex flex-col items-center text-center">
                    <div className="text-2xl mb-1">{medals[podiumIndex]}</div>
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold mb-2 border-2"
                      style={{ backgroundColor: bgMap[podiumIndex], borderColor: borderMap[podiumIndex], color: "#1E3932" }}>
                      {entry.name.charAt(0)}
                    </div>
                    <p className="text-xs font-bold leading-tight mb-0.5 max-w-[80px] truncate">{entry.name}</p>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 justify-center">
                      <MapPin className="h-2.5 w-2.5" />{entry.city.split(" ")[0]}
                    </p>
                    <div className={`w-full ${heights[podiumIndex]} rounded-t-2xl mt-3 flex flex-col items-center justify-center gap-1`}
                      style={{ background: `linear-gradient(to top, ${bgMap[podiumIndex]}, white)`, border: `1.5px solid ${borderMap[podiumIndex]}` }}>
                      <p className="text-sm font-extrabold" style={{ color: "#00754A" }}>₹{entry.earned.toLocaleString("en-IN")}</p>
                      <p className="text-[10px] text-muted-foreground">{entry.uploads + entry.referrals} actions</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Ranks 4–10 */}
            <div className="space-y-2 mb-10">
              {rest.map((entry) => (
                <div key={entry.rank}
                  className="flex items-center gap-3 bg-white dark:bg-card rounded-2xl border border-border/50 px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
                  {/* Rank */}
                  <div className="shrink-0 w-7 text-center text-sm font-bold text-muted-foreground">
                    #{entry.rank}
                  </div>

                  {/* Avatar */}
                  <div className="shrink-0 h-9 w-9 rounded-full bg-muted flex items-center justify-center font-bold text-sm"
                    style={{ color: "#00754A" }}>
                    {entry.name.charAt(0)}
                  </div>

                  {/* Name + city */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{entry.name}</p>
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-2.5 w-2.5" />{entry.city}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground shrink-0">
                    <span className="flex items-center gap-1"><Upload className="h-3 w-3" />{entry.uploads}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{entry.referrals}</span>
                    <span className="flex items-center gap-1">
                      <Flame className="h-3 w-3 text-orange-400" />{entry.streak}d
                    </span>
                  </div>

                  {/* Earned */}
                  <div className="shrink-0 text-right">
                    <p className="font-bold text-sm text-emerald-600">₹{entry.earned.toLocaleString("en-IN")}</p>
                    <p className="text-[10px] text-muted-foreground">{entry.uploads + entry.referrals} actions</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 justify-center text-xs text-muted-foreground mb-8">
              <span className="flex items-center gap-1"><Upload className="h-3 w-3" />Uploads</span>
              <span className="flex items-center gap-1"><Users className="h-3 w-3" />Referrals</span>
              <span className="flex items-center gap-1"><Flame className="h-3 w-3 text-orange-400" />Active streak (days)</span>
              <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3 text-emerald-600" />Total earned</span>
            </div>

            {/* Prize callout */}
            <div className="rounded-2xl p-6 text-center"
              style={{ background: "linear-gradient(135deg, #1E3932, #00754A)", border: "1px solid rgba(255,255,255,0.1)" }}>
              <Trophy className="h-8 w-8 text-yellow-400 mx-auto mb-3" />
              <h3 className="font-bold text-white text-base mb-1">Monthly Prize Pool</h3>
              <p className="text-white/70 text-xs mb-4 max-w-sm mx-auto">
                Top 3 field partners each month win bonus cash rewards — deposited directly to your UPI.
              </p>
              <div className="flex justify-center gap-3 flex-wrap">
                {[
                  { rank: "🥇 1st", prize: "₹500 bonus" },
                  { rank: "🥈 2nd", prize: "₹300 bonus" },
                  { rank: "🥉 3rd", prize: "₹150 bonus" },
                ].map(({ rank, prize }) => (
                  <div key={rank} className="rounded-xl px-4 py-2.5 text-center"
                    style={{ backgroundColor: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.2)" }}>
                    <p className="text-xs text-white/60">{rank}</p>
                    <p className="font-bold text-white text-sm">{prize}</p>
                  </div>
                ))}
              </div>
              {!isSignedIn && (
                <div className="mt-5">
                  <Link href="/sign-up">
                    <Button className="rounded-full font-semibold px-7 text-sm"
                      style={{ backgroundColor: "#fff", color: "#006241" }}>
                      Join &amp; Compete <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                    </Button>
                  </Link>
                </div>
              )}
            </div>

          </div>
        </section>
      )}

    </div>
  );
}
