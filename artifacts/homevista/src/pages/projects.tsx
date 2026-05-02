import { useState } from "react";
import { Link } from "wouter";
import { MapPin, Plus, Building2, Search, Star, ShieldCheck, Calendar, Home } from "lucide-react";
import { useListProjects } from "@workspace/api-client-react";
import { ProjectCard } from "@/components/project-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatIndianCurrency } from "@/lib/format";

const CITIES = [
  "Bengaluru", "Mumbai", "Pune", "Hyderabad", "Chennai",
  "Delhi NCR", "Kolkata", "Ahmedabad", "Noida", "Gurugram",
];

function ProjectSkeleton() {
  return (
    <div className="rounded-2xl border border-border/50 overflow-hidden animate-pulse bg-card">
      <div className="aspect-video bg-muted" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2" />
        <div className="h-3 bg-muted rounded w-2/3" />
      </div>
    </div>
  );
}

export default function Projects() {
  const [cityFilter, setCityFilter] = useState("all");
  const [search, setSearch] = useState("");

  const { data: projects, isLoading } = useListProjects(
    cityFilter !== "all" ? { city: cityFilter } : {}
  );

  const filtered = (projects ?? []).filter((p) =>
    search.trim() === "" ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.developerName.toLowerCase().includes(search.toLowerCase()) ||
    p.locality.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero banner ── */}
      <section
        className="py-12 md:py-16"
        style={{ background: "linear-gradient(135deg, #1E3932 0%, #00754A 100%)" }}
      >
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-300 mb-2 block">New Developments</span>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2" style={{ letterSpacing: "-0.02em" }}>
                Real Estate Projects
              </h1>
              <p className="text-white/70 text-sm md:text-base max-w-xl">
                Discover upcoming and new-launch residential projects across India, directly from verified developers.
              </p>
            </div>
            <Link href="/post-project">
              <Button
                className="shrink-0 rounded-full font-semibold"
                style={{ backgroundColor: "#fff", color: "#006241" }}
              >
                <Plus className="h-4 w-4 mr-2" />
                List Your Project
              </Button>
            </Link>
          </div>

          {/* Filters */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by project name, developer, or locality..."
                className="pl-9 bg-white/95 border-0 rounded-xl"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger className="sm:w-48 bg-white/95 border-0 rounded-xl">
                <SelectValue placeholder="All Cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {CITIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* ── Listings ── */}
      <section className="py-10">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <ProjectSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
              <Building2 className="h-14 w-14 text-muted-foreground/30" />
              <div>
                <p className="text-lg font-semibold text-foreground">No projects found</p>
                <p className="text-muted-foreground text-sm mt-1">
                  {search || cityFilter !== "all"
                    ? "Try adjusting your filters."
                    : "Be the first to list a project in your city."}
                </p>
              </div>
              <Link href="/post-project">
                <Button className="rounded-full" style={{ backgroundColor: "#00754A", color: "#fff" }}>
                  <Plus className="h-4 w-4 mr-2" /> List Your Project
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-6">
                {filtered.length} project{filtered.length !== 1 ? "s" : ""} found
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── Developer CTA ── */}
      <section className="py-16 bg-muted/40 border-t border-border/50">
        <div className="container px-4 md:px-6 max-w-3xl mx-auto text-center">
          <Building2 className="h-10 w-10 text-primary mx-auto mb-4" />
          <h2 className="text-2xl md:text-3xl font-bold mb-3" style={{ letterSpacing: "-0.02em" }}>
            Are you a developer or builder?
          </h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            List your new launch or upcoming project on tolet.live for free. Reach verified home buyers directly — no middlemen, no commissions.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/post-project">
              <Button className="rounded-full font-semibold px-8" style={{ backgroundColor: "#00754A", color: "#fff" }}>
                <Plus className="h-4 w-4 mr-2" /> List a Project Free
              </Button>
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-4 max-w-sm mx-auto">
            {[
              { icon: <ShieldCheck className="h-5 w-5 text-primary" />, label: "Verified Badge" },
              { icon: <Star className="h-5 w-5 text-amber-500" />, label: "Buyer Reviews" },
              { icon: <Calendar className="h-5 w-5 text-primary" />, label: "Possession Tracking" },
            ].map(({ icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1.5 text-xs text-muted-foreground font-medium">
                {icon}
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
