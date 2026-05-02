import { Link } from "wouter";
import {
  ShieldCheck, Eye, Users, TrendingUp, MapPin, Star,
  AlertTriangle, Home, Search, Phone, ArrowRight, Building2,
  Clock, Camera, MousePointerClick, Footprints, Cpu,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const STATS = [
  { value: "10L+", label: "Properties Listed" },
  { value: "100+", label: "Indian Cities" },
  { value: "25L+", label: "Happy Tenants" },
  { value: "98%", label: "Verified Listings" },
];

const VALUES = [
  {
    icon: <ShieldCheck className="h-6 w-6" />,
    title: "Radical Transparency",
    body: "Every listing on tolet.live can be GPS-verified on-site. We don't let brokers hide behind stock photos or fabricated locations.",
  },
  {
    icon: <Eye className="h-6 w-6" />,
    title: "No Hidden Agendas",
    body: "We charge landlords a fair flat fee to list — not commissions. That means we're never incentivised to push you toward a pricier property.",
  },
  {
    icon: <Users className="h-6 w-6" />,
    title: "Community Trust",
    body: "Our crowd-sourced fraud reporting system lets tenants flag suspicious listings. When 2+ users report a property, a public warning banner appears immediately.",
  },
  {
    icon: <TrendingUp className="h-6 w-6" />,
    title: "Data-Driven Decisions",
    body: "Live hyperlocal weather, 7-day forecasts, price trend graphs, and peak-hour walk estimates — everything a buyer needs before signing the dotted line.",
  },
];

const PROBLEMS = [
  {
    tag: "Problem #1",
    tagColor: "#c82014",
    icon: <MousePointerClick className="h-7 w-7" />,
    iconBg: "#fef2f2",
    iconColor: "#c82014",
    headline: "Half of rental listings are broker clickbait",
    subhead: "Attractive listings designed purely to capture your phone number — not to rent you a home.",
    body: "When a broker posts a beautifully photographed flat at ₹8,000/month in a prime locality, they know it doesn't exist at that price. The goal isn't to rent you that flat — it's to make you call. The moment you do, you're a lead. The property is 'just gone', but they have three 'similar' ones to show you — at twice the price, and with a commission on top. This bait-and-switch has become so normalised that most tenants don't even realise it's happening. An estimated 1 in 2 listings on major Indian portals is a ghost property: already rented, never available, or outright fabricated.",
    points: [
      { icon: <Camera className="h-4 w-4 text-red-500" />, text: "Stock photos from luxury developments used for budget flats" },
      { icon: <AlertTriangle className="h-4 w-4 text-red-500" />, text: "Listed as 'available' months after the property was rented" },
      { icon: <AlertTriangle className="h-4 w-4 text-red-500" />, text: "Quoted rent ₹8K — actual price ₹18K once you visit" },
      { icon: <AlertTriangle className="h-4 w-4 text-red-500" />, text: "Broker commissions of 1–2 months added on after contact" },
    ],
    answer: "InstaVerify™ GPS-locks photo uploads to the physical property. ListingShield lets every tenant who visits flag a fake with one tap — triggering a public fraud warning.",
    answerIcon: <ShieldCheck className="h-5 w-5 text-emerald-600" />,
  },
  {
    tag: "Problem #2",
    tagColor: "#92400e",
    icon: <Clock className="h-7 w-7" />,
    iconBg: "#fffbeb",
    iconColor: "#d97706",
    headline: "\"5 minutes from metro\" is a lie you'll live with for years",
    subhead: "Marketing commute claims are crow-fly distances. Your actual commute happens in traffic, on broken footpaths, in 38°C heat.",
    body: "Every property listing in India measures commute using a straight line on a map — the distance a bird would fly, ignoring roads, intersections, footpaths (or their absence), and the reality of peak-hour pedestrian conditions. \"5-minute walk to Indiranagar Metro\" can easily become a 22-minute ordeal across a non-signalised road, along a footpath that disappears halfway, during Bengaluru monsoon at 8:45 AM. Tenants sign 11-month leases based on these claims. There's no law requiring accuracy. No portal fact-checks it. You only discover the truth on Day 1 of your commute.",
    points: [
      { icon: <Footprints className="h-4 w-4 text-amber-600" />, text: "Straight-line distance ≠ actual footpath distance" },
      { icon: <AlertTriangle className="h-4 w-4 text-amber-600" />, text: "Peak-hour sidewalk crowding, signals, and road crossings ignored" },
      { icon: <AlertTriangle className="h-4 w-4 text-amber-600" />, text: "No portal verifies or fact-checks commute claims" },
      { icon: <AlertTriangle className="h-4 w-4 text-amber-600" />, text: "Tenants locked into 11-month leases before discovering the truth" },
    ],
    answer: "Every tolet.live property page shows real peak-hour walk estimates, live weather conditions, a 7-day forecast, and a visit-timing score — so you know what the commute actually feels like before you sign.",
    answerIcon: <MapPin className="h-5 w-5 text-emerald-600" />,
  },
];

const SOLUTIONS = [
  {
    icon: <ShieldCheck className="h-5 w-5 text-emerald-600" />,
    title: "InstaVerify™",
    text: "GPS-enforced on-site photo verification. Landlords must be physically present at the property to upload photos.",
  },
  {
    icon: <Users className="h-5 w-5 text-emerald-600" />,
    title: "ListingShield",
    text: "Tenants flag fake listings with one tap. Community warnings appear automatically — protecting every future visitor.",
  },
  {
    icon: <MapPin className="h-5 w-5 text-emerald-600" />,
    title: "Live Context",
    text: "Real-time weather, walk-time estimates, nearby places, and price benchmarks — so you never visit a property blind.",
  },
  {
    icon: <Home className="h-5 w-5 text-emerald-600" />,
    title: "Zero Commission",
    text: "Landlords list for free. We never take a cut of your rent or sale — keeping our incentives aligned with yours.",
  },
];

const FOUNDERS = [
  { name: "Revanth Kumar Masalati", role: "Co-Founder & CEO", city: "Anantapur", initial: "R" },
  { name: "Vijayakumar Reddy Jadapula", role: "Co-Founder & CPO", city: "Anantapur", initial: "V" },
];

export default function About() {
  return (
    <div className="flex flex-col">

      {/* ── Hero ── */}
      <section
        className="relative py-20 md:py-28 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0a2e1f 0%, #1E3932 60%, #00754A 100%)" }}
      >
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 20% 80%, #cba258 0%, transparent 50%), radial-gradient(circle at 80% 20%, #00754A 0%, transparent 50%)" }}
        />
        <div className="container px-4 md:px-6 relative z-10 text-center max-w-3xl mx-auto">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-emerald-300 mb-4">Our Mission</span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6" style={{ letterSpacing: "-0.02em" }}>
            Making India's Rental Market<br />
            <span style={{ color: "#cba258" }}>Honest Again</span>
          </h1>
          <p className="text-lg md:text-xl text-white/70 leading-relaxed mb-8">
            Half of every rental listing in India is fraudulent. We built tolet.live to change that —
            one verified property, one protected tenant at a time.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/properties">
              <Button className="rounded-full font-semibold" style={{ backgroundColor: "#00754A", color: "#fff" }}>
                <Search className="h-4 w-4 mr-2" /> Browse Properties
              </Button>
            </Link>
            <Link href="/post-property">
              <Button variant="outline" className="rounded-full font-semibold bg-white/10 border-white/30 text-white hover:bg-white/20">
                <Home className="h-4 w-4 mr-2" /> List Your Property
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-12 bg-white dark:bg-card border-b border-border/60">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
            {STATS.map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-3xl md:text-4xl font-bold text-primary">{value}</p>
                <p className="text-sm text-muted-foreground mt-1 font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why We Exist ── */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-red-500 mb-3 block">Why We Exist</span>
            <h2 className="text-3xl md:text-4xl font-bold leading-tight" style={{ letterSpacing: "-0.02em" }}>
              Two lies that cost Indian tenants billions every year
            </h2>
            <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
              We didn't build tolet.live because the market needed another portal. We built it because the two most fundamental things tenants rely on — listings and commute times — are both systematically dishonest.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            {PROBLEMS.map(({ tag, tagColor, icon, iconBg, iconColor, headline, subhead, body, points, answer, answerIcon }) => (
              <div key={tag} className="rounded-3xl border border-border/60 bg-white dark:bg-card overflow-hidden shadow-sm">
                <div className="p-6 md:p-8">
                  <div className="flex items-start gap-5 mb-5">
                    <div
                      className="shrink-0 h-14 w-14 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: iconBg, color: iconColor }}
                    >
                      {icon}
                    </div>
                    <div>
                      <span
                        className="text-xs font-bold uppercase tracking-widest mb-1 block"
                        style={{ color: tagColor }}
                      >
                        {tag}
                      </span>
                      <h3 className="text-xl md:text-2xl font-bold leading-snug" style={{ letterSpacing: "-0.02em" }}>
                        {headline}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">{subhead}</p>
                    </div>
                  </div>

                  <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-5 border-l-2 pl-4 border-border/60">
                    {body}
                  </p>

                  <ul className="grid sm:grid-cols-2 gap-2 mb-6">
                    {points.map(({ icon: pIcon, text }) => (
                      <li key={text} className="flex items-start gap-2.5 text-sm text-foreground/80">
                        <span className="shrink-0 mt-0.5">{pIcon}</span>
                        {text}
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 p-4 border border-emerald-100 dark:border-emerald-900/40">
                    <span className="shrink-0 mt-0.5">{answerIcon}</span>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 block mb-1">How tolet.live fixes this</span>
                      <p className="text-sm text-emerald-900 dark:text-emerald-100 leading-relaxed">{answer}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Our Solution ── */}
      <section className="py-16 md:py-20 bg-white dark:bg-background">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-3 block">Our Solution</span>
            <h2 className="text-3xl md:text-4xl font-bold" style={{ letterSpacing: "-0.02em" }}>
              Trust built into every layer
            </h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              We didn't just build a listing portal. We rethought every touchpoint where fraud enters the system.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {SOLUTIONS.map(({ icon, title, text }) => (
              <div key={title} className="flex gap-4 p-6 rounded-2xl border border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors">
                <span className="shrink-0 h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
                  {icon}
                </span>
                <div>
                  <h3 className="font-bold text-foreground mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-3 block">Our Values</span>
            <h2 className="text-3xl md:text-4xl font-bold" style={{ letterSpacing: "-0.02em" }}>
              What we stand for
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {VALUES.map(({ icon, title, body }) => (
              <div key={title} className="p-6 rounded-2xl border border-border/60 bg-white dark:bg-card">
                <span className="inline-flex h-11 w-11 rounded-2xl bg-primary/10 text-primary items-center justify-center mb-4">
                  {icon}
                </span>
                <h3 className="font-bold text-lg mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Our Story ── */}
      <section className="py-16 md:py-20 bg-white dark:bg-background">
        <div className="container px-4 md:px-6 max-w-3xl mx-auto text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-3 block">Our Story</span>
          <h2 className="text-3xl md:text-4xl font-bold mb-6" style={{ letterSpacing: "-0.02em" }}>
            Two people from Anantapur. One very unfair market.
          </h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed text-left">
            <p>
              Revanth and Vijayakumar grew up watching people around them get burned by India's broken rental market —
              fake listings, broker runaround, leases signed without ever seeing the property in daylight.
              When they moved cities for work, they experienced it firsthand.
            </p>
            <p>
              In 2024 they decided to build the platform they wished had existed. Just the two of them — from Anantapur —
              with AI doing the heavy lifting on engineering, design, data, and scale. No VC funding. No large team.
              Just a clear problem, a sharp solution, and the conviction that two focused people with the right tools
              can build something that works for millions.
            </p>
            <p>
              tolet.live is what happens when you refuse to accept a broken status quo and have the technology to do something about it.
            </p>
          </div>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container px-4 md:px-6 max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-3 block">The Team</span>
            <h2 className="text-3xl md:text-4xl font-bold" style={{ letterSpacing: "-0.02em" }}>
              Two founders. AI as the co-pilot.
            </h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              No large team. No office politics. Just two people from Andhra Pradesh who decided to fix
              India's rental market — and used AI to punch far above their weight.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 mb-8">
            {FOUNDERS.map(({ name, role, city, initial }) => (
              <div key={name} className="flex items-center gap-5 p-6 rounded-2xl border border-border/60 bg-white dark:bg-card shadow-sm">
                <div
                  className="shrink-0 h-20 w-20 rounded-2xl flex items-center justify-center text-white text-3xl font-bold"
                  style={{ background: "linear-gradient(135deg, #00754A, #1E3932)" }}
                >
                  {initial}
                </div>
                <div>
                  <p className="font-bold text-lg text-foreground leading-tight">{name}</p>
                  <p className="text-sm font-medium text-primary mt-0.5">{role}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 text-primary" />
                    {city}, Andhra Pradesh
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* AI co-pilot card */}
          <div className="flex items-center gap-5 p-6 rounded-2xl border border-border/60 bg-white dark:bg-card shadow-sm"
            style={{ borderColor: "#d1fae5" }}>
            <div
              className="shrink-0 h-20 w-20 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #ecfdf5, #d1fae5)" }}
            >
              <Cpu className="h-9 w-9 text-emerald-600" />
            </div>
            <div>
              <p className="font-bold text-lg text-foreground leading-tight">AI Co-Pilot</p>
              <p className="text-sm font-medium text-emerald-600 mt-0.5">Engineering · Design · Data · Scale</p>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed max-w-sm">
                Every feature on this platform — from InstaVerify™ to the 7-day forecast to Commute Reality™ — was built with AI as a full creative and engineering partner.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section
        className="py-16 md:py-20"
        style={{ background: "linear-gradient(135deg, #1E3932, #00754A)" }}
      >
        <div className="container px-4 md:px-6 text-center max-w-2xl mx-auto">
          <Building2 className="h-10 w-10 text-white/50 mx-auto mb-4" />
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ letterSpacing: "-0.02em" }}>
            Ready to find a home you can trust?
          </h2>
          <p className="text-white/70 mb-8 leading-relaxed">
            Join 25 lakh tenants who found their home through tolet.live — India's most transparent property portal.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/properties?forRent=true">
              <Button className="rounded-full font-semibold px-8" style={{ backgroundColor: "#fff", color: "#006241" }}>
                Find a Rental <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Link href="/post-property">
              <Button className="rounded-full font-semibold px-8 bg-white/10 text-white border border-white/30 hover:bg-white/20">
                <Star className="h-4 w-4 mr-2" /> List for Free
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex items-center justify-center gap-6 text-white/60 text-sm">
            <div className="flex items-center gap-1.5">
              <Phone className="h-4 w-4" />
              1800-123-4567
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              Bengaluru, India
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
