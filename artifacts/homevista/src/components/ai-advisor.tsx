import { useState } from "react";
import { useLocation } from "wouter";
import { Sparkles, ChevronDown, ChevronUp, Loader2, MapPin, Star } from "lucide-react";
import { useGetAiRecommendations, AiRecommendedProperty } from "@workspace/api-client-react";
import { useListProperties } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/property-card";
import { Skeleton } from "@/components/ui/skeleton";

const CITIES = ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Chennai", "Pune"];
const BHK_OPTIONS = ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "4+ BHK"];
const LIFESTYLE_OPTIONS = [
  "Near metro",
  "Gated community",
  "Pet-friendly",
  "Near schools",
  "Quiet area",
  "Near hospital",
  "Swimming pool",
  "Gym",
];
const BUDGET_OPTIONS_BUY = [
  { label: "Under ₹50L", value: 5000000 },
  { label: "₹50L – 1Cr", value: 10000000 },
  { label: "₹1Cr – 2Cr", value: 20000000 },
  { label: "₹2Cr – 5Cr", value: 50000000 },
  { label: "₹5Cr+", value: 999999999 },
];
const BUDGET_OPTIONS_RENT = [
  { label: "Under ₹15K/mo", value: 15000 },
  { label: "₹15K – 30K/mo", value: 30000 },
  { label: "₹30K – 60K/mo", value: 60000 },
  { label: "₹60K – 1L/mo", value: 100000 },
  { label: "₹1L+/mo", value: 999999 },
];

interface RecommendationCardProps {
  rec: AiRecommendedProperty;
  property: ReturnType<typeof useListProperties>["data"] extends { properties: infer P } ? (P extends (infer T)[] ? T : never) : never;
}

function RecommendationCard({ rec, property }: RecommendationCardProps) {
  const scoreColor =
    rec.matchScore >= 80
      ? { bg: "#d4e9e2", text: "#006241" }
      : rec.matchScore >= 60
      ? { bg: "#fff7d4", text: "#7c5a00" }
      : { bg: "#f2f0eb", text: "rgba(0,0,0,0.55)" };

  return (
    <div
      className="rounded-2xl overflow-hidden border-0 shadow-sm hover:shadow-md transition-all duration-200"
      style={{ backgroundColor: "#fff" }}
    >
      <PropertyCard property={property} />
      {/* AI insight strip */}
      <div className="px-4 pb-4 -mt-2">
        <div
          className="rounded-xl p-3 flex flex-col gap-1"
          style={{ backgroundColor: "#f2f0eb" }}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: "#00754A" }} />
              <span className="text-xs font-bold" style={{ color: "#00754A" }}>AI Pick</span>
            </div>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: scoreColor.bg, color: scoreColor.text }}
            >
              {rec.matchScore}% match
            </span>
          </div>
          <p className="text-xs font-semibold" style={{ color: "rgba(0,0,0,0.75)" }}>
            {rec.headline}
          </p>
          <p className="text-xs leading-relaxed" style={{ color: "rgba(0,0,0,0.55)" }}>
            {rec.whyItFits}
          </p>
        </div>
      </div>
    </div>
  );
}

export function AiAdvisor() {
  const [, setLocation] = useLocation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [forRent, setForRent] = useState(false);
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState<number | null>(null);
  const [bhk, setBhk] = useState("");
  const [lifestyle, setLifestyle] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<AiRecommendedProperty[] | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [propertyIds, setPropertyIds] = useState<number[]>([]);

  const { mutate, isPending, isError } = useGetAiRecommendations();

  const { data: propertiesData } = useListProperties(
    { limit: 20 },
    { query: { enabled: propertyIds.length > 0 } }
  );

  const matchedProperties = propertiesData?.properties.filter((p) =>
    propertyIds.includes(p.id)
  ) ?? [];

  const toggleLifestyle = (tag: string) => {
    setLifestyle((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleFind = () => {
    mutate(
      {
        data: {
          city: city || undefined,
          forRent,
          budget: budget ?? undefined,
          bhk: bhk || undefined,
          lifestyle,
        },
      },
      {
        onSuccess: (data) => {
          setRecommendations(data.recommendations);
          setSummary(data.summary);
          setPropertyIds(data.recommendations.map((r) => r.propertyId));
        },
      }
    );
  };

  const budgetOptions = forRent ? BUDGET_OPTIONS_RENT : BUDGET_OPTIONS_BUY;

  const pillBase: React.CSSProperties = {
    border: "1px solid rgba(0,0,0,0.18)",
    borderRadius: "50px",
    padding: "8px 14px",
    minHeight: "38px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s",
    backgroundColor: "transparent",
    color: "rgba(0,0,0,0.58)",
  };
  const pillActive: React.CSSProperties = {
    ...pillBase,
    backgroundColor: "#00754A",
    color: "#fff",
    border: "1px solid #00754A",
  };

  return (
    <section
      className="py-12 md:py-16 px-4 md:px-6"
      style={{ backgroundColor: "#fff" }}
    >
      <div className="container">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-4 w-4" style={{ color: "#00754A" }} />
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#00754A", letterSpacing: "0.08em" }}>
                Powered by AI
              </p>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ letterSpacing: "-0.02em" }}>
              Find Your Perfect Match
            </h2>
            <p className="text-sm mt-1" style={{ color: "rgba(0,0,0,0.55)" }}>
              Tell us what you're looking for — our AI will pick the best properties for you.
            </p>
          </div>
        </div>

        {/* Preference form card */}
        <div
          className="rounded-2xl p-5 md:p-7 mb-8"
          style={{ backgroundColor: "#f2f0eb" }}
        >
          {/* Buy / Rent */}
          <div className="flex gap-2 mb-6">
            {["Buy", "Rent"].map((tab) => (
              <button
                key={tab}
                onClick={() => { setForRent(tab === "Rent"); setBudget(null); }}
                style={(tab === "Rent") === forRent ? pillActive : pillBase}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* City */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "rgba(0,0,0,0.50)", letterSpacing: "0.07em" }}>
                City
              </p>
              <div className="flex flex-wrap gap-2">
                {CITIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCity(city === c ? "" : c)}
                    style={city === c ? pillActive : pillBase}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Budget */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "rgba(0,0,0,0.50)", letterSpacing: "0.07em" }}>
                Budget
              </p>
              <div className="flex flex-wrap gap-2">
                {budgetOptions.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setBudget(budget === opt.value ? null : opt.value)}
                    style={budget === opt.value ? pillActive : pillBase}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* BHK */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "rgba(0,0,0,0.50)", letterSpacing: "0.07em" }}>
                BHK
              </p>
              <div className="flex flex-wrap gap-2">
                {BHK_OPTIONS.map((b) => (
                  <button
                    key={b}
                    onClick={() => setBhk(bhk === b ? "" : b)}
                    style={bhk === b ? pillActive : pillBase}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Lifestyle */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "rgba(0,0,0,0.50)", letterSpacing: "0.07em" }}>
                Lifestyle <span className="normal-case font-normal" style={{ color: "rgba(0,0,0,0.40)" }}>(optional)</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {LIFESTYLE_OPTIONS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleLifestyle(tag)}
                    style={lifestyle.includes(tag) ? pillActive : pillBase}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:justify-end gap-3">
            <Button
              onClick={handleFind}
              disabled={isPending}
              className="w-full sm:w-auto h-12 px-8 font-semibold text-sm flex items-center justify-center gap-2"
              style={{
                backgroundColor: "#00754A",
                color: "#fff",
                borderRadius: "50px",
                border: "1px solid #00754A",
                letterSpacing: "-0.01em",
                opacity: isPending ? 0.75 : 1,
              }}
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Finding matches…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Find My Perfect Home
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Error state */}
        {isError && (
          <div
            className="rounded-2xl p-5 mb-8 text-center"
            style={{ backgroundColor: "#fff3f3", color: "#c0392b" }}
          >
            <p className="font-semibold text-sm">Something went wrong. Please try again.</p>
          </div>
        )}

        {/* Results */}
        {isPending && (
          <div>
            <div className="h-6 w-64 mb-6 rounded-xl overflow-hidden">
              <Skeleton className="h-full w-full" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-52 w-full rounded-2xl" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-20 w-full rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        )}

        {!isPending && recommendations && recommendations.length === 0 && (
          <div
            className="rounded-2xl p-8 text-center"
            style={{ backgroundColor: "#f2f0eb" }}
          >
            <MapPin className="h-8 w-8 mx-auto mb-3" style={{ color: "rgba(0,0,0,0.30)" }} />
            <p className="font-semibold text-sm mb-1">No matches found</p>
            <p className="text-sm" style={{ color: "rgba(0,0,0,0.50)" }}>
              {summary ?? "Try broadening your search — remove some filters or pick a different city."}
            </p>
          </div>
        )}

        {!isPending && recommendations && recommendations.length > 0 && (
          <div>
            {summary && (
              <div
                className="rounded-2xl p-4 mb-6 flex gap-3 items-start"
                style={{ backgroundColor: "#d4e9e2" }}
              >
                <Sparkles className="h-4 w-4 mt-0.5 shrink-0" style={{ color: "#006241" }} />
                <p className="text-sm leading-relaxed" style={{ color: "#006241", fontWeight: 600 }}>
                  {summary}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {recommendations
                .slice(0, isExpanded ? recommendations.length : 3)
                .map((rec) => {
                  const property = matchedProperties.find((p) => p.id === rec.propertyId);
                  if (!property) return null;
                  return (
                    <RecommendationCard key={rec.propertyId} rec={rec} property={property} />
                  );
                })
                .filter(Boolean)}
            </div>

            {recommendations.length > 3 && (
              <button
                onClick={() => setIsExpanded((v) => !v)}
                className="mt-6 w-full flex items-center justify-center gap-2 text-sm font-semibold py-3 rounded-full border transition-colors"
                style={{ borderColor: "rgba(0,0,0,0.15)", color: "#00754A" }}
              >
                {isExpanded ? (
                  <>Show fewer <ChevronUp className="h-4 w-4" /></>
                ) : (
                  <>Show {recommendations.length - 3} more <ChevronDown className="h-4 w-4" /></>
                )}
              </button>
            )}

            <div className="mt-6 flex justify-center">
              <Button
                variant="ghost"
                onClick={() => {
                  const params = new URLSearchParams();
                  if (city) params.set("city", city);
                  if (typeof forRent === "boolean") params.set("forRent", String(forRent));
                  setLocation(`/properties?${params.toString()}`);
                }}
                className="text-sm font-semibold"
                style={{ color: "#00754A" }}
              >
                Browse all matching properties →
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
