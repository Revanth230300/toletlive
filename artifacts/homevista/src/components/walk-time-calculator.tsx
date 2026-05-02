import { useState, useMemo } from "react";
import { FootprintsIcon, ChevronDown, AlertTriangle, CheckCircle2, XCircle, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { NearbyPlace } from "@/components/property-map";

/* ── City peak multipliers (research-backed) ── */
const CITY_MULTIPLIERS: Record<string, number> = {
  Bengaluru: 1.72,
  Bangalore: 1.72,
  "Delhi NCR": 1.78,
  Delhi: 1.78,
  Noida: 1.75,
  Gurgaon: 1.73,
  Gurugram: 1.73,
  Mumbai: 1.68,
  Hyderabad: 1.62,
  Chennai: 1.60,
  Pune: 1.58,
  Kolkata: 1.65,
  Ahmedabad: 1.55,
  Jaipur: 1.52,
};

const WALK_SPEED_KMH = 5;

type CrowdLevel = "low" | "medium" | "high";
type ObstacleLevel = "none" | "some" | "many";

const CROWD_MULTIPLIERS: Record<CrowdLevel, number> = { low: 0, medium: 0.14, high: 0.28 };
const OBSTACLE_MULTIPLIERS: Record<ObstacleLevel, number> = { none: 0, some: 0.10, many: 0.22 };

/* ── Parse "350 m" / "1.2 km" → km ── */
function parseDistanceKm(dist: string): number {
  const m = dist.match(/([\d.]+)\s*(km|m)/i);
  if (!m) return 0;
  const val = parseFloat(m[1]);
  return m[2].toLowerCase() === "km" ? val : val / 1000;
}

/* ── Core calculation ── */
interface WalkCalc {
  straightLineMin: number;
  peakMin: number;
  rangeMin: [number, number];
  ratio: number;
  badge: "green" | "orange" | "red";
  badgeLabel: string;
  badgeDesc: string;
}

function calculate(
  distanceKm: number,
  city: string,
  signals: number,
  crowd: CrowdLevel,
  obstacles: ObstacleLevel,
): WalkCalc {
  const cityMultiplier = CITY_MULTIPLIERS[city] ?? 1.60;
  const straightLineMin = (distanceKm / WALK_SPEED_KMH) * 60;

  /* Base peak time (city road-network multiplier) */
  let peakTime = straightLineMin * cityMultiplier;
  /* Signal wait: avg 45 s per signal */
  peakTime += signals * 0.75;
  /* Crowd + obstacle surcharge on the peak base */
  peakTime += peakTime * (CROWD_MULTIPLIERS[crowd] + OBSTACLE_MULTIPLIERS[obstacles]);

  const peakMin = Math.round(peakTime);
  const rangeMin: [number, number] = [Math.max(1, Math.round(peakTime * 0.87)), Math.round(peakTime * 1.14)];

  const ratio = straightLineMin > 0 ? peakTime / straightLineMin : 1;

  let badge: WalkCalc["badge"];
  let badgeLabel: string;
  let badgeDesc: string;

  if (ratio < 1.4) {
    badge = "green";
    badgeLabel = "Realistic";
    badgeDesc = "Straight-line distance gives a fair estimate for this route.";
  } else if (ratio < 2.1) {
    badge = "orange";
    badgeLabel = "Somewhat misleading";
    badgeDesc = "Straight-line time understates the real walk significantly.";
  } else {
    badge = "red";
    badgeLabel = "Highly inaccurate";
    badgeDesc = "\"X min walk\" claims on this listing are likely far off.";
  }

  return { straightLineMin: Math.round(straightLineMin), peakMin, rangeMin, ratio, badge, badgeLabel, badgeDesc };
}

/* ── Sub-components ── */
function ToggleGroup<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; emoji?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex-1 text-xs font-semibold py-2 px-1 rounded-xl border transition-all",
            value === opt.value
              ? "bg-foreground text-background border-foreground"
              : "border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
          )}
        >
          {opt.emoji && <span className="mr-1">{opt.emoji}</span>}
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function BadgeChip({ badge, label }: { badge: "green" | "orange" | "red"; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold",
        badge === "green" && "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
        badge === "orange" && "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
        badge === "red" && "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      )}
    >
      {badge === "green" && <CheckCircle2 className="h-3.5 w-3.5" />}
      {badge === "orange" && <AlertTriangle className="h-3.5 w-3.5" />}
      {badge === "red" && <XCircle className="h-3.5 w-3.5" />}
      {label}
    </span>
  );
}

/* ── Main component ── */
interface WalkTimeCalculatorProps {
  city: string;
  places: NearbyPlace[];
}

export function WalkTimeCalculator({ city, places }: WalkTimeCalculatorProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [customKm, setCustomKm] = useState("0.5");
  const [signals, setSignals] = useState(3);
  const [crowd, setCrowd] = useState<CrowdLevel>("medium");
  const [obstacles, setObstacles] = useState<ObstacleLevel>("some");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  /* Resolved distance */
  const distanceKm = useMemo<number>(() => {
    if (selectedIdx !== null && places[selectedIdx]) {
      return parseDistanceKm(places[selectedIdx].distance);
    }
    const v = parseFloat(customKm);
    return isNaN(v) || v <= 0 ? 0 : v;
  }, [selectedIdx, places, customKm]);

  const hasDistance = distanceKm > 0;
  const result = useMemo<WalkCalc | null>(() => {
    if (!hasDistance) return null;
    return calculate(distanceKm, city, signals, crowd, obstacles);
  }, [distanceKm, city, signals, crowd, obstacles, hasDistance]);

  const cityMultiplier = CITY_MULTIPLIERS[city] ?? 1.60;
  const selectedPlace = selectedIdx !== null ? places[selectedIdx] : null;

  return (
    <Card className="border-border/50 rounded-2xl overflow-hidden">
      <CardHeader className="bg-muted/30 border-b py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <FootprintsIcon className="h-5 w-5 text-primary" />
          Peak-Hour Walk Estimator
          <span className="ml-auto flex items-center gap-1 text-[11px] font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            <Info className="h-3 w-3" />
            {city} ×{cityMultiplier.toFixed(2)} peak
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className="p-5 space-y-5">

        {/* ── Destination picker ── */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Destination</p>

          {places.length > 0 ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-border/60 bg-card text-sm hover:border-primary/40 transition-colors"
              >
                <span className="flex items-center gap-2 min-w-0">
                  {selectedPlace ? (
                    <>
                      <span className="text-base">{selectedPlace.icon}</span>
                      <span className="font-medium truncate">{selectedPlace.name}</span>
                      <span className="text-muted-foreground shrink-0 text-xs">({selectedPlace.distance})</span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Select a nearby place…</span>
                  )}
                </span>
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground shrink-0 transition-transform", dropdownOpen && "rotate-180")} />
              </button>

              {dropdownOpen && (
                <div className="absolute z-20 mt-1 w-full bg-popover border border-border/60 rounded-xl shadow-lg overflow-hidden">
                  <button
                    onClick={() => { setSelectedIdx(null); setDropdownOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-sm text-muted-foreground hover:bg-muted/50 transition-colors border-b border-border/40"
                  >
                    ✏️ Enter custom distance
                  </button>
                  {places.map((p, i) => (
                    <button
                      key={p.name}
                      onClick={() => { setSelectedIdx(i); setDropdownOpen(false); }}
                      className="w-full px-4 py-2.5 text-left text-sm hover:bg-muted/50 transition-colors flex items-center gap-2.5"
                    >
                      <span className="text-base">{p.icon}</span>
                      <span className="flex-1 min-w-0">
                        <span className="font-medium block truncate">{p.name}</span>
                        <span className="text-xs text-muted-foreground">{p.type}</span>
                      </span>
                      <span className="text-xs font-semibold text-primary shrink-0">{p.distance}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {/* Custom distance input */}
          {(selectedIdx === null || places.length === 0) && (
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={customKm}
                step="0.1"
                min="0.1"
                max="10"
                onChange={(e) => setCustomKm(e.target.value)}
                className="w-24 h-10 rounded-xl border border-border/60 bg-card px-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <span className="text-sm text-muted-foreground">km straight-line distance</span>
            </div>
          )}
        </div>

        {/* ── Walk conditions ── */}
        <div className="space-y-4 pt-1 border-t border-border/40">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide pt-1">Log Walk Conditions</p>

          {/* Signals */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">🚦 Signals / Crossings</span>
              <span className="font-bold text-primary">{signals}</span>
            </div>
            <Slider
              value={[signals]}
              min={0}
              max={15}
              step={1}
              onValueChange={([v]) => setSignals(v)}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>0 (clear stretch)</span>
              <span>15 (stop every 50m)</span>
            </div>
          </div>

          {/* Crowd */}
          <div className="space-y-2">
            <p className="text-sm font-medium">🧍 Crowd Level</p>
            <ToggleGroup
              value={crowd}
              onChange={(v) => setCrowd(v as CrowdLevel)}
              options={[
                { value: "low" as const, label: "Low", emoji: "😌" },
                { value: "medium" as const, label: "Medium", emoji: "😐" },
                { value: "high" as const, label: "Peak", emoji: "😤" },
              ]}
            />
          </div>

          {/* Obstacles */}
          <div className="space-y-2">
            <p className="text-sm font-medium">🚧 Obstacles</p>
            <ToggleGroup
              value={obstacles}
              onChange={(v) => setObstacles(v as ObstacleLevel)}
              options={[
                { value: "none" as const, label: "None" },
                { value: "some" as const, label: "Some" },
                { value: "many" as const, label: "Many" },
              ]}
            />
            <p className="text-[10px] text-muted-foreground">Footpath damage, encroachments, construction, puddles</p>
          </div>
        </div>

        {/* ── Result ── */}
        {result && (
          <div className="rounded-2xl border border-border/60 bg-muted/20 overflow-hidden">
            {/* Summary bar */}
            <div className="bg-card px-4 py-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground font-medium">
                  {selectedPlace ? `${selectedPlace.icon} ${selectedPlace.name}` : `Custom (${distanceKm.toFixed(1)} km)`}
                </p>
                <BadgeChip badge={result.badge} label={result.badgeLabel} />
              </div>

              {/* Main output line */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-sky-400 shrink-0" />
                  Straight-line estimate:{" "}
                  <span className="font-bold text-foreground">
                    {result.straightLineMin < 1 ? "<1" : result.straightLineMin} min
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full shrink-0",
                      result.badge === "green" && "bg-emerald-500",
                      result.badge === "orange" && "bg-amber-500",
                      result.badge === "red" && "bg-red-500",
                    )}
                  />
                  <span className="font-bold text-foreground text-base">
                    Real peak-hour walk: {result.rangeMin[0]}–{result.rangeMin[1]} min
                  </span>
                </div>
              </div>

              {/* Formatted summary line */}
              <div
                className={cn(
                  "mt-1 text-[11px] font-medium px-3 py-2 rounded-xl",
                  result.badge === "green" && "bg-emerald-50 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300",
                  result.badge === "orange" && "bg-amber-50 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300",
                  result.badge === "red" && "bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300",
                )}
              >
                {result.badgeDesc}
              </div>
            </div>

            {/* Breakdown */}
            <div className="px-4 py-3 border-t border-border/40 space-y-1">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">How it's calculated</p>
              {[
                { label: `Road-network factor (${city})`, value: `×${cityMultiplier.toFixed(2)}` },
                { label: `Signals (${signals} × ~45 s)`, value: `+${Math.round(signals * 0.75)} min` },
                { label: `Crowd surcharge (${crowd})`, value: `+${Math.round(CROWD_MULTIPLIERS[crowd] * 100)}%` },
                { label: `Obstacles (${obstacles})`, value: `+${Math.round(OBSTACLE_MULTIPLIERS[obstacles] * 100)}%` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-semibold text-foreground">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!result && (
          <div className="rounded-2xl border border-dashed border-border/60 bg-muted/10 px-4 py-5 text-center text-sm text-muted-foreground">
            Select a destination or enter a distance to calculate peak-hour walk time.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
