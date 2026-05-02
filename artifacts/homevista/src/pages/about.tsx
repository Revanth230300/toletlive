import { Link } from "wouter";
import {
  ShieldCheck, Eye, Users, TrendingUp, MapPin, Star,
  AlertTriangle, Home, Search, Phone, ArrowRight, Building2,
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

const PROBLEM_POINTS = [
  { icon: <AlertTriangle className="h-5 w-5 text-red-500" />, text: "Fake photos from luxury projects used to advertise rundown flats" },
  { icon: <AlertTriangle className="h-5 w-5 text-red-500" />, text: "Properties listed as 'available' after they were rented months ago" },
  { icon: <AlertTriangle className="h-5 w-5 text-red-500" />, text: "Bait-and-switch pricing — quoted rent doubles once you visit" },
  { icon: <AlertTriangle className="h-5 w-5 text-red-500" />, text: "Brokers demanding one-to-two month commissions for zero value-add" },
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

const TEAM = [
  { name: "Aarav Mehta", role: "Co-Founder & CEO", city: "Bengaluru", initial: "A" },
  { name: "Priya Nair", role: "Co-Founder & CPO", city: "Mumbai", initial: "P" },
  { name: "Rohan Iyer", role: "Head of Engineering", city: "Hyderabad", initial: "R" },
  { name: "Sneha Gupta", role: "Head of Trust & Safety", city: "Delhi NCR", initial: "S" },
  { name: "Vikram Rao", role: "Head of Growth", city: "Chennai", initial: "V" },
  { name: "Neha Sharma", role: "Head of Design", city: "Pune", initial: "N" },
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

      {/* ── The Problem ── */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-red-500 mb-3 block">Why We Exist</span>
              <h2 className="text-3xl md:text-4xl font-bold leading-tight mb-4" style={{ letterSpacing: "-0.02em" }}>
                India's rental market is broken — and tenants pay the price
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Every year, millions of Indians relocating for work or education waste weeks chasing phantom listings,
                paying broker commissions for properties they never see, or losing advance deposits to fraudulent landlords.
                We lived this problem ourselves. We built the solution.
              </p>
              <ul className="flex flex-col gap-3">
                {PROBLEM_POINTS.map(({ icon, text }) => (
                  <li key={text} className="flex items-start gap-3 text-sm text-foreground/80">
                    <span className="shrink-0 mt-0.5">{icon}</span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80&auto=format&fit=crop"
                alt="Indian apartment search"
                className="w-full h-80 object-cover"
              />
            </div>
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
            Born out of frustration, built with purpose
          </h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed text-left">
            <p>
              In 2022, our founders spent three months trying to find a 2BHK in Bengaluru. They visited over 40 properties —
              most of which looked nothing like the listed photos. Two were already occupied. One didn't exist at the address given.
              They paid ₹28,000 in broker fees and still moved into a place they hadn't seen in daylight.
            </p>
            <p>
              They quit their jobs and started tolet.live with one goal: build the property portal they wished had existed.
              A platform where every photo is GPS-verified, every listing is community-monitored, and renters get full context —
              weather, walk times, nearby amenities — before they ever pick up the phone.
            </p>
            <p>
              Today we serve tenants, homeowners, and landlords across 100+ Indian cities. We're backed by the belief that
              real estate can be honest — and that technology, transparency, and community accountability can make it so.
            </p>
          </div>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-3 block">The Team</span>
            <h2 className="text-3xl md:text-4xl font-bold" style={{ letterSpacing: "-0.02em" }}>
              People behind the mission
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {TEAM.map(({ name, role, city, initial }) => (
              <div key={name} className="flex flex-col items-center text-center p-5 rounded-2xl border border-border/60 bg-white dark:bg-card hover:shadow-md transition-shadow">
                <div
                  className="h-16 w-16 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3"
                  style={{ background: "linear-gradient(135deg, #00754A, #1E3932)" }}
                >
                  {initial}
                </div>
                <p className="font-bold text-sm text-foreground">{name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{role}</p>
                <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 text-primary" />
                  {city}
                </div>
              </div>
            ))}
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
