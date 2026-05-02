import { useState } from "react";
import { MissionPopup } from "@/components/mission-popup";
import { useLocation } from "wouter";
import {
  Search,
  MapPin,
  Building,
  ChevronRight,
  TrendingUp,
  Home as HomeIcon,
  Key,
  BedSingle,
  Landmark,
  Store,
  Bell,
  ArrowRight,
} from "lucide-react";
import { AiAdvisor } from "@/components/ai-advisor";
import {
  useListTrendingProjects,
  useListCities,
  useListFeaturedDevelopers,
  useGetPriceTrends,
  useListProperties,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { PropertyCard } from "@/components/property-card";
import { ProjectCard } from "@/components/project-card";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const CATEGORIES = [
  { label: "Buy",        icon: HomeIcon, href: "/properties?forRent=false" },
  { label: "Rent",       icon: Key,      href: "/properties?forRent=true" },
  { label: "PG",         icon: BedSingle,href: "/properties" },
  { label: "Plots",      icon: Landmark, href: "/properties" },
  { label: "Commercial", icon: Store,    href: "/properties" },
];

const POPULAR_CITIES = ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Chennai", "Pune", "Kolkata", "Ahmedabad", "Noida", "Gurugram"];

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [tab, setTab] = useState<"buy" | "rent" | "pg">("buy");

  const { data: trendingProjects, isLoading: isLoadingProjects } = useListTrendingProjects();
  const { data: cities } = useListCities();
  const { data: developers } = useListFeaturedDevelopers();
  const { data: propertiesList, isLoading: isLoadingProperties } = useListProperties({
    limit: 6,
    forRent: tab === "rent" || tab === "pg",
    type: tab === "pg" ? "PG" : undefined,
  });
  const { data: priceTrends } = useGetPriceTrends();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (tab === "pg") {
      params.set("forRent", "true");
      params.set("type", "PG");
    } else {
      params.set("forRent", tab === "rent" ? "true" : "false");
    }
    if (searchQuery) params.set("city", searchQuery);
    setLocation(`/properties?${params.toString()}`);
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">

      <MissionPopup />

      {/* ── Full-bleed hero ── */}
      <section className="relative min-h-[80vh] md:min-h-[88vh] flex flex-col items-center justify-center overflow-hidden">

        {/* Background photo */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=85&auto=format&fit=crop"
            alt="Modern home"
            className="w-full h-full object-cover"
          />
          {/* Gradient overlay — dark at edges, lighter in center so search card reads cleanly */}
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to bottom, rgba(20,40,30,0.52) 0%, rgba(20,40,30,0.30) 45%, rgba(20,40,30,0.55) 100%)",
            }}
          />
        </div>

        {/* Hero content */}
        <div className="relative z-10 w-full max-w-2xl mx-auto px-4 flex flex-col items-center gap-4 md:gap-6">

          {/* Headline */}
          <div className="text-center">
            <p
              className="text-xs font-semibold uppercase tracking-widest mb-3 text-white/70"
            >
              India's Most Trusted Real Estate Portal
            </p>
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight"
              style={{ letterSpacing: "-0.02em", textShadow: "0 2px 12px rgba(0,0,0,0.3)" }}
            >
              Find Your Perfect Home
            </h1>
          </div>

          {/* Floating search card */}
          <div
            className="w-full bg-white rounded-2xl p-5 md:p-6"
            style={{ boxShadow: "0 0 6px rgba(0,0,0,0.24), 0 8px 24px rgba(0,0,0,0.18)" }}
          >
            {/* Buy / Rent / PG toggle */}
            <div className="flex gap-1 mb-4">
              {(["Buy", "Rent", "PG"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t.toLowerCase() as "buy" | "rent" | "pg")}
                  className="px-5 py-1.5 text-sm font-semibold rounded-full transition-all"
                  style={
                    tab === t.toLowerCase()
                      ? { backgroundColor: "#00754A", color: "#fff", border: "1px solid #00754A" }
                      : { backgroundColor: "transparent", color: "rgba(0,0,0,0.58)", border: "1px solid rgba(0,0,0,0.18)" }
                  }
                >
                  {t}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "rgba(0,0,0,0.40)" }} />
                <Input
                  placeholder="Search by city, locality, or landmark…"
                  className="pl-10 h-12 text-sm bg-stone-50 border-stone-200 rounded-xl focus:border-[#00754A] focus:ring-[#00754A]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                className="h-12 px-7 font-semibold text-sm shrink-0"
                style={{
                  backgroundColor: "#00754A",
                  color: "#fff",
                  borderRadius: "50px",
                  border: "1px solid #00754A",
                  letterSpacing: "-0.01em",
                }}
              >
                Search Properties
              </Button>
            </form>

            {/* Quick-city links */}
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-stone-100">
              <span className="text-xs font-medium" style={{ color: "rgba(0,0,0,0.40)" }}>Popular:</span>
              {POPULAR_CITIES.map((city) => (
                <button
                  key={city}
                  onClick={() => setLocation(`/properties?city=${city}`)}
                  className="text-xs font-semibold hover:underline transition-colors"
                  style={{ color: "#006241" }}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {/* Category quick-links below card */}
          <div className="flex gap-5 md:gap-8 overflow-x-auto pb-1 w-full justify-center">
            {CATEGORIES.map(({ label, icon: Icon, href }) => (
              <button
                key={label}
                onClick={() => setLocation(href)}
                className="flex flex-col items-center gap-1.5 shrink-0 group"
              >
                <div
                  className="h-13 w-13 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: "rgba(255,255,255,0.18)", backdropFilter: "blur(4px)", width: 52, height: 52 }}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <span className="text-xs font-semibold text-white/90 whitespace-nowrap">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile location / notif bar — floats top */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between md:hidden z-20">
          <button className="flex items-center gap-1 text-white font-semibold text-sm bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <MapPin className="h-3.5 w-3.5" />
            Bengaluru
            <svg className="h-3 w-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          <button className="p-2 rounded-full bg-white/15 backdrop-blur-sm">
            <Bell className="h-5 w-5 text-white" />
          </button>
        </div>
      </section>

      {/* ── Featured Properties ── */}
      <section className="py-12 md:py-16 px-4 md:px-6">
        <div className="container">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#00754A", letterSpacing: "0.08em" }}>
                Handpicked for you
              </p>
              <h2 className="text-2xl md:text-3xl font-bold" style={{ letterSpacing: "-0.02em" }}>Featured Properties</h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="font-semibold gap-1"
              style={{ color: "#00754A" }}
              onClick={() => setLocation("/properties")}
            >
              See all <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Buy / Rent / PG toggle */}
          <div className="flex gap-2 mb-6">
            {(["Buy", "Rent", "PG"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t.toLowerCase() as "buy" | "rent" | "pg")}
                className="px-5 py-1.5 rounded-full text-sm font-semibold border transition-all"
                style={
                  tab === t.toLowerCase()
                    ? { backgroundColor: "#00754A", color: "#fff", border: "1px solid #00754A" }
                    : { backgroundColor: "transparent", color: "rgba(0,0,0,0.55)", border: "1px solid rgba(0,0,0,0.18)" }
                }
              >
                {t}
              </button>
            ))}
          </div>

          {isLoadingProperties ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`space-y-3 ${i >= 4 ? "hidden md:block" : ""}`}>
                  <Skeleton className="h-52 w-full rounded-2xl" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {propertiesList?.properties.map((property, i) => (
                <div key={property.id} className={i >= 4 ? "hidden md:block" : ""}>
                  <PropertyCard property={property} />
                </div>
              ))}
            </div>
          )}

          <Button
            variant="outline"
            className="w-full mt-6 h-11 font-semibold md:hidden"
            onClick={() => setLocation("/properties")}
          >
            View All Properties
          </Button>
        </div>
      </section>

      {/* ── AI Property Advisor ── */}
      <AiAdvisor />

      {/* ── Popular Cities ── */}
      <section className="py-12 md:py-16 px-4 md:px-6" style={{ backgroundColor: "#f2f0eb" }}>
        <div className="container">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#00754A", letterSpacing: "0.08em" }}>
                Explore by location
              </p>
              <h2 className="text-2xl md:text-3xl font-bold" style={{ letterSpacing: "-0.02em" }}>Top Cities</h2>
            </div>
            <Button variant="ghost" size="sm" className="font-semibold gap-1" style={{ color: "#00754A" }}>
              See all <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-3 md:gap-4">
            {(cities && cities.length > 0
              ? cities.slice(0, 6).map((c) => ({ name: c.name, count: c.propertiesCount, img: c.imageUrl }))
              : POPULAR_CITIES.map((name) => ({ name, count: null, img: null }))
            ).map(({ name, count, img }) => (
              <button
                key={name}
                onClick={() => setLocation(`/properties?city=${name}`)}
                className="flex flex-col items-center gap-2 group"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-muted relative shadow-sm">
                  {img ? (
                    <img src={img} alt={name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, #d4e9e2 0%, #b8d9cc 100%)" }}>
                      <MapPin className="h-6 w-6" style={{ color: "#006241" }} />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/15 group-hover:bg-black/5 transition-colors rounded-2xl" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-bold" style={{ color: "rgba(0,0,0,0.80)" }}>{name}</p>
                  {count != null && <p className="text-[10px]" style={{ color: "rgba(0,0,0,0.45)" }}>{count} props</p>}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── House Green feature band ── */}
      <section
        className="py-14 md:py-20 px-4 md:px-6"
        style={{ backgroundColor: "#1E3932" }}
      >
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "rgba(255,255,255,0.55)", letterSpacing: "0.1em" }}>
                List for free
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ letterSpacing: "-0.02em", lineHeight: 1.2 }}>
                Sell or rent your property faster than ever
              </h2>
              <p className="text-base mb-7" style={{ color: "rgba(255,255,255,0.70)", lineHeight: 1.6 }}>
                Post your property on tolet.live for free and reach lakhs of genuine buyers and tenants across India.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => setLocation("/post-property")}
                  className="font-semibold"
                  style={{ backgroundColor: "#fff", color: "#00754A", border: "1px solid #fff", borderRadius: "50px", padding: "10px 24px" }}
                >
                  Post Property Free
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setLocation("/properties")}
                  className="font-semibold"
                  style={{ color: "#fff", border: "1px solid rgba(255,255,255,0.50)", borderRadius: "50px", padding: "10px 24px" }}
                >
                  Browse Listings <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
            <div className="hidden md:grid grid-cols-2 gap-4 shrink-0">
              {[
                { num: "2M+", label: "Properties Listed" },
                { num: "500K+", label: "Happy Families" },
                { num: "50+", label: "Cities Covered" },
                { num: "4.8★", label: "App Rating" },
              ].map(({ num, label }) => (
                <div
                  key={label}
                  className="rounded-2xl px-6 py-5 text-center"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                >
                  <p className="text-2xl font-bold text-white mb-1" style={{ letterSpacing: "-0.02em" }}>{num}</p>
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.60)" }}>{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Trending Projects ── */}
      {trendingProjects && trendingProjects.length > 0 && (
        <section className="py-12 md:py-16 px-4 md:px-6">
          <div className="container">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#00754A", letterSpacing: "0.08em" }}>
                  New launches
                </p>
                <h2 className="text-2xl md:text-3xl font-bold" style={{ letterSpacing: "-0.02em" }}>Trending Projects</h2>
              </div>
            </div>
            {isLoadingProjects ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-60 w-full rounded-2xl" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {trendingProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Market Trends + Developers ── */}
      <section className="py-12 md:py-16 px-4 md:px-6 pb-20 md:pb-16" style={{ backgroundColor: "#f2f0eb" }}>
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-5 w-5" style={{ color: "#00754A" }} />
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#00754A", letterSpacing: "0.08em" }}>Insights</p>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-1" style={{ letterSpacing: "-0.02em" }}>Market Trends</h2>
              <p className="text-sm mb-5" style={{ color: "rgba(0,0,0,0.55)" }}>Avg. price per sq.ft in top cities</p>

              <Card className="p-5 shadow-sm rounded-2xl border-0" style={{ backgroundColor: "#fff" }}>
                {priceTrends && priceTrends.length > 0 ? (
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={priceTrends} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false} />
                        <XAxis dataKey="month" stroke="rgba(0,0,0,0.35)" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="rgba(0,0,0,0.35)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#fff", borderColor: "rgba(0,0,0,0.08)", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.10)" }}
                          itemStyle={{ color: "rgba(0,0,0,0.80)" }}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="avgPricePerSqft" name="Avg ₹/sq.ft" stroke="#00754A" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[260px] flex items-center justify-center text-sm" style={{ color: "rgba(0,0,0,0.40)" }}>
                    No trend data available
                  </div>
                )}
              </Card>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <Building className="h-5 w-5" style={{ color: "#00754A" }} />
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#00754A", letterSpacing: "0.08em" }}>Partners</p>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-1" style={{ letterSpacing: "-0.02em" }}>Top Developers</h2>
              <p className="text-sm mb-5" style={{ color: "rgba(0,0,0,0.55)" }}>Leading real estate brands in India</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {developers?.slice(0, 4).map((dev) => (
                  <Card key={dev.id} className="p-4 shadow-sm rounded-2xl border-0 hover:shadow-md transition-shadow flex flex-col gap-3" style={{ backgroundColor: "#fff" }}>
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-stone-100 flex items-center justify-center overflow-hidden shrink-0">
                        {dev.logoUrl
                          ? <img src={dev.logoUrl} alt={dev.name} className="w-full h-full object-cover" />
                          : <Building className="h-5 w-5" style={{ color: "rgba(0,0,0,0.35)" }} />
                        }
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm truncate">{dev.name}</h3>
                        <p className="text-xs" style={{ color: "rgba(0,0,0,0.45)" }}>{dev.yearsActive} yrs exp</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs pt-3 mt-auto" style={{ borderTop: "1px solid rgba(0,0,0,0.07)" }}>
                      <span style={{ color: "rgba(0,0,0,0.50)" }}>{dev.projectsCompleted} Projects</span>
                      <span
                        className="font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: "#d4e9e2", color: "#006241" }}
                      >
                        {dev.cities.length} Cities
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
