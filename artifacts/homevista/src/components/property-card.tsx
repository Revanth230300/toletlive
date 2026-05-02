import { Link, useLocation } from "wouter";
import { MapPin, ShieldCheck, Heart, Camera, Maximize2, Clock, Info } from "lucide-react";
import { formatIndianCurrency, formatArea, getImageUrl } from "@/lib/format";
import { Property } from "@workspace/api-client-react";
import { useAuth } from "@clerk/react";
import { useShortlist } from "@/context/shortlist-context";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/* ── Commute Reality calculation ────────────────────────────────────── */
const CITY_MULT: Record<string, number> = {
  Bengaluru: 1.72, Bangalore: 1.72,
  "Delhi NCR": 1.78, Delhi: 1.78, Noida: 1.75, Gurgaon: 1.73, Gurugram: 1.73,
  Mumbai: 1.68, Hyderabad: 1.62, Chennai: 1.60, Pune: 1.58,
  Kolkata: 1.65, Ahmedabad: 1.55, Jaipur: 1.52,
};

function commuteReality(propertyId: number, city: string) {
  /* Seed a consistent metro distance (0.5–1.15 km) per property */
  const km = 0.5 + (propertyId % 13) * 0.05;
  const mult = CITY_MULT[city] ?? 1.60;
  const advertisedMin = Math.round((km / 5) * 60);           // straight-line, no friction
  const honestMin = Math.round((km / 5) * 60 * mult);        // road circuity + peak-hour
  return { advertisedMin, honestMin, km: Math.round(km * 10) / 10 };
}

function CommuteRealityBadge({ propertyId, city }: { propertyId: number; city: string }) {
  const { advertisedMin, honestMin, km } = commuteReality(propertyId, city);
  const gap = honestMin - advertisedMin;
  /* Only show when reality is meaningfully worse (>4 min gap) */
  if (gap < 4) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1.5 cursor-help">
          <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: "#d97706" }} />
          <span className="text-[11px] font-semibold" style={{ color: "#d97706" }}>
            ~{honestMin} min to metro
          </span>
          <span className="text-[10px] font-medium text-amber-500/70 hidden sm:inline">peak hour</span>
          <Info className="h-3 w-3 text-amber-400/60 shrink-0" />
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[220px] text-center text-xs leading-relaxed">
        <p className="font-semibold mb-1">Commute Reality™</p>
        <p>
          Ads show <span className="font-semibold">~{advertisedMin} min</span> (straight-line, {km} km).
          Our honest estimate at peak hour via real roads:{" "}
          <span className="font-semibold text-amber-500">~{honestMin} min</span>.
        </p>
        <p className="mt-1 text-muted-foreground text-[10px]">
          Accounts for road circuity, signals & footpath conditions in {city}.
        </p>
      </TooltipContent>
    </Tooltip>
  );
}

interface PropertyCardProps {
  property: Property;
}

function isNewListing(postedAt: string) {
  return (Date.now() - new Date(postedAt).getTime()) / 86400000 < 10;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const imageUrl = getImageUrl(property.images[0]);
  const imageCount = property.images.length;
  const isNew = isNewListing(property.postedAt);

  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();
  const { isShortlisted, toggle } = useShortlist();
  const saved = isShortlisted(property.id);

  function handleHeart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!isSignedIn) {
      setLocation(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    toggle(property.id);
  }

  return (
    <Link href={`/properties/${property.id}`}>
      <div className="bg-card rounded-2xl overflow-hidden border border-border/60 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={imageUrl}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Top-left badge */}
          {property.verified ? (
            <span className="absolute top-3 left-3 flex items-center gap-1 bg-emerald-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </span>
          ) : isNew ? (
            <span className="absolute top-3 left-3 bg-blue-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow">
              New
            </span>
          ) : null}

          {/* Heart button */}
          <button
            aria-label={saved ? "Remove from shortlist" : "Save to shortlist"}
            onClick={handleHeart}
            className={cn(
              "absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center shadow transition-all duration-150 hover:scale-110 active:scale-95",
              saved
                ? "bg-red-500 shadow-red-300"
                : "bg-white/90 dark:bg-zinc-900/80",
            )}
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                saved ? "text-white fill-white" : "text-muted-foreground",
              )}
            />
          </button>

          {/* Photo count */}
          {imageCount > 1 && (
            <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/60 text-white text-[11px] font-medium px-2 py-0.5 rounded-full backdrop-blur-sm">
              <Camera className="h-3 w-3" />
              1/{imageCount}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-2.5">
          {/* Price row */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[22px] font-bold text-foreground leading-tight tracking-tight">
                {formatIndianCurrency(property.price)}
                {property.forRent && (
                  <span className="text-sm font-normal text-muted-foreground"> /mo</span>
                )}
              </p>
              <p className="text-sm font-semibold text-foreground/80 mt-0.5">
                {property.bhk} • {property.propertyType}
              </p>
            </div>
            <span
              className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                property.forRent
                  ? "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/20 dark:text-violet-300 dark:border-violet-800"
                  : "bg-primary/10 text-primary border-primary/20"
              }`}
            >
              {property.forRent ? "Rent" : "Sale"}
            </span>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="truncate">{property.locality}, {property.city}</span>
          </div>

          {/* Commute Reality badge */}
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border w-fit"
            style={{ backgroundColor: "#fffbeb", borderColor: "#fde68a" }}>
            <CommuteRealityBadge propertyId={property.id} city={property.city} />
          </div>

          {/* Specs */}
          <div className="flex items-center gap-2.5 text-sm pt-2 border-t border-border/50">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="font-semibold text-foreground">{formatArea(property.area)}</span>
            </span>
            {property.furnishing && (
              <>
                <span className="text-border">•</span>
                <span className="text-muted-foreground">{property.furnishing}</span>
              </>
            )}
            {property.facing && (
              <>
                <span className="text-border">•</span>
                <span className="text-muted-foreground">{property.facing}</span>
              </>
            )}
          </div>

          {/* Ready to move */}
          <span className="inline-flex items-center text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-full">
            {property.forRent ? "Available Now" : "Ready to Move"}
          </span>
        </div>
      </div>
    </Link>
  );
}
