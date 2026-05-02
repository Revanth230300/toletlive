import { useState } from "react";
import { useLocation } from "wouter";
import {
  Search,
  MapPin,
  Building,
  ChevronRight,
  TrendingUp,
  SlidersHorizontal,
  Home as HomeIcon,
  Key,
  BedSingle,
  Landmark,
  Store,
  Bell,
} from "lucide-react";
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
import { formatIndianCurrency } from "@/lib/format";

const CATEGORIES = [
  { label: "Buy", icon: HomeIcon, color: "bg-emerald-100 text-emerald-700", href: "/properties?forRent=false" },
  { label: "Rent", icon: Key, color: "bg-blue-100 text-blue-700", href: "/properties?forRent=true" },
  { label: "PG", icon: BedSingle, color: "bg-orange-100 text-orange-700", href: "/properties" },
  { label: "Plots", icon: Landmark, color: "bg-yellow-100 text-yellow-700", href: "/properties" },
  { label: "Commercial", icon: Store, color: "bg-purple-100 text-purple-700", href: "/properties" },
];

const POPULAR_CITIES = [
  "Bangalore", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune",
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [forRent, setForRent] = useState(false);

  const { data: trendingProjects, isLoading: isLoadingProjects } = useListTrendingProjects();
  const { data: cities } = useListCities();
  const { data: developers } = useListFeaturedDevelopers();
  const { data: propertiesList, isLoading: isLoadingProperties } = useListProperties({ limit: 6, forRent });
  const { data: priceTrends } = useGetPriceTrends();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("forRent", forRent ? "true" : "false");
    if (searchQuery) params.set("city", searchQuery);
    setLocation(`/properties?${params.toString()}`);
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] pb-16 md:pb-0">

      {/* ── Hero search bar ── */}
      <section className="bg-gradient-to-br from-primary/10 via-primary/5 to-background pt-8 pb-10 px-4 md:px-6">
        <div className="container max-w-3xl mx-auto">

          {/* Mobile top bar */}
          <div className="flex items-center justify-between mb-5 md:hidden">
            <button
              className="flex items-center gap-1.5 text-foreground font-semibold text-base"
              onClick={() => {}}
            >
              <MapPin className="h-4 w-4 text-primary" />
              Bangalore
              <svg className="h-3.5 w-3.5 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <button className="relative p-2 rounded-full hover:bg-muted transition-colors">
              <Bell className="h-5 w-5 text-foreground" />
            </button>
          </div>

          {/* Headline - desktop only */}
          <div className="hidden md:block text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-3">
              Find Your Dream Home
            </h1>
            <p className="text-lg text-muted-foreground">
              Search across lakhs of properties in India's top cities
            </p>
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
              <Input
                placeholder="Search locality, landmark, project..."
                className="pl-10 h-12 rounded-xl text-base bg-background shadow-sm border-border/60"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-xl border-border/60 shrink-0"
              onClick={() => setLocation("/properties")}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
            <Button type="submit" className="h-12 px-5 rounded-xl font-semibold shadow-sm shrink-0 hidden md:flex">
              Search
            </Button>
          </form>

          {/* Category tabs */}
          <div className="flex gap-4 mt-5 overflow-x-auto pb-1 scrollbar-hide">
            {CATEGORIES.map(({ label, icon: Icon, color, href }) => (
              <button
                key={label}
                onClick={() => setLocation(href)}
                className={`flex flex-col items-center gap-2 shrink-0 group`}
              >
                <div className={`h-14 w-14 rounded-2xl ${color} flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-semibold text-foreground/80 whitespace-nowrap">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Properties ── */}
      <section className="py-8 md:py-14 px-4 md:px-6">
        <div className="container">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Featured Properties</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Handpicked listings for you</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary font-semibold hover:text-primary"
              onClick={() => setLocation("/properties")}
            >
              See all <ChevronRight className="ml-0.5 h-4 w-4" />
            </Button>
          </div>

          {/* Buy / Rent toggle */}
          <div className="flex gap-2 mb-5">
            <button
              onClick={() => setForRent(false)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
                !forRent ? "bg-primary text-white border-primary" : "border-border/60 text-muted-foreground hover:border-primary/40"
              }`}
            >
              Buy
            </button>
            <button
              onClick={() => setForRent(true)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
                forRent ? "bg-primary text-white border-primary" : "border-border/60 text-muted-foreground hover:border-primary/40"
              }`}
            >
              Rent
            </button>
          </div>

          {isLoadingProperties ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-52 w-full rounded-2xl" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {propertiesList?.properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}

          <Button
            variant="outline"
            className="w-full mt-6 rounded-xl h-11 font-semibold md:hidden"
            onClick={() => setLocation("/properties")}
          >
            View All Properties
          </Button>
        </div>
      </section>

      {/* ── Popular Cities ── */}
      <section className="py-8 md:py-14 bg-muted/30 px-4 md:px-6">
        <div className="container">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-bold tracking-tight">Top Cities</h2>
            <Button variant="ghost" size="sm" className="text-primary font-semibold hover:text-primary">
              See all <ChevronRight className="ml-0.5 h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {(cities && cities.length > 0
              ? cities.slice(0, 6).map((c) => ({ name: c.name, count: c.propertiesCount, img: c.imageUrl }))
              : POPULAR_CITIES.map((name) => ({ name, count: null, img: null }))
            ).map(({ name, count, img }) => (
              <button
                key={name}
                onClick={() => setLocation(`/properties?city=${name}`)}
                className="flex flex-col items-center gap-2 group"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-muted relative">
                  {img ? (
                    <img
                      src={img}
                      alt={name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <MapPin className="h-6 w-6 text-primary/60" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors rounded-2xl" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold text-foreground">{name}</p>
                  {count != null && (
                    <p className="text-[10px] text-muted-foreground">{count} props</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trending Projects ── */}
      {trendingProjects && trendingProjects.length > 0 && (
        <section className="py-8 md:py-14 px-4 md:px-6">
          <div className="container">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Trending Projects</h2>
                <p className="text-sm text-muted-foreground mt-0.5">Most sought-after new launches</p>
              </div>
            </div>

            {isLoadingProjects ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-60 w-full rounded-2xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {trendingProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Market Trends + Developers ── */}
      <section className="py-8 md:py-14 bg-muted/30 px-4 md:px-6">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

            {/* Price Trends */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-bold tracking-tight">Market Trends</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-5">Avg. price per sq.ft in top cities</p>

              <Card className="p-5 border-border/50 shadow-sm rounded-2xl">
                {priceTrends && priceTrends.length > 0 ? (
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={priceTrends} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                        <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "hsl(var(--background))", borderColor: "hsl(var(--border))", borderRadius: "8px" }}
                          itemStyle={{ color: "hsl(var(--foreground))" }}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="avgPricePerSqft" name="Avg ₹/sq.ft" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[260px] flex items-center justify-center text-muted-foreground text-sm">
                    No trend data available
                  </div>
                )}
              </Card>
            </div>

            {/* Top Developers */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Building className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-bold tracking-tight">Top Developers</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-5">Leading real estate brands in India</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {developers?.slice(0, 4).map((dev) => (
                  <Card key={dev.id} className="p-4 border-border/50 shadow-sm rounded-2xl hover:shadow-md transition-shadow flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-muted flex items-center justify-center overflow-hidden shrink-0">
                        {dev.logoUrl ? (
                          <img src={dev.logoUrl} alt={dev.name} className="w-full h-full object-cover" />
                        ) : (
                          <Building className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm truncate">{dev.name}</h3>
                        <p className="text-xs text-muted-foreground">{dev.yearsActive} yrs exp</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs border-t pt-3 mt-auto">
                      <span className="text-muted-foreground">{dev.projectsCompleted} Projects</span>
                      <span className="bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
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
