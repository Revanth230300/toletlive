import { useState, useMemo } from "react";
import {
  FootprintsIcon, ChevronDown, AlertTriangle, CheckCircle2, XCircle,
  Info, Users, Send, ChevronUp, Loader2, Clock, CloudRain, Thermometer, Wind,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@clerk/react";
import { useLocation } from "wouter";
import {
  useGetWalkReports,
  useCreateWalkReport,
  getGetWalkReportsQueryKey,
  useGetPropertyWeather,
  getGetPropertyWeatherQueryKey,
  type WalkReportSummary,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { NearbyPlace } from "@/components/property-map";

/* ── City peak multipliers ── */
const CITY_MULTIPLIERS: Record<string, number> = {
  Bengaluru: 1.72, Bangalore: 1.72,
  "Delhi NCR": 1.78, Delhi: 1.78, Noida: 1.75, Gurgaon: 1.73, Gurugram: 1.73,
  Mumbai: 1.68, Hyderabad: 1.62, Chennai: 1.60, Pune: 1.58,
  Kolkata: 1.65, Ahmedabad: 1.55, Jaipur: 1.52,
};
const WALK_SPEED_KMH = 5;
type CrowdLevel = "low" | "medium" | "high";
type ObstacleLevel = "none" | "some" | "many";
const CROWD_MULTIPLIERS: Record<CrowdLevel, number> = { low: 0, medium: 0.14, high: 0.28 };
const OBSTACLE_MULTIPLIERS: Record<ObstacleLevel, number> = { none: 0, some: 0.10, many: 0.22 };
const CROWD_LABELS: Record<CrowdLevel, string> = { low: "Light", medium: "Moderate", high: "Peak crowd" };
const OBS_LABELS: Record<ObstacleLevel, string> = { none: "Clear footpath", some: "Some obstacles", many: "Heavy obstacles" };

function parseDistanceKm(dist: string): number {
  const m = dist.match(/([\d.]+)\s*(km|m)/i);
  if (!m) return 0;
  const val = parseFloat(m[1]);
  return m[2].toLowerCase() === "km" ? val : val / 1000;
}

interface WalkCalc {
  straightLineMin: number;
  peakMin: number;
  rangeMin: [number, number];
  ratio: number;
  badge: "green" | "orange" | "red";
  badgeLabel: string;
  badgeDesc: string;
}

function calculate(distanceKm: number, city: string, signals: number, crowd: CrowdLevel, obstacles: ObstacleLevel): WalkCalc {
  const cityMult = CITY_MULTIPLIERS[city] ?? 1.60;
  const straight = (distanceKm / WALK_SPEED_KMH) * 60;
  let t = straight * cityMult;
  t += signals * 0.75;
  t += t * (CROWD_MULTIPLIERS[crowd] + OBSTACLE_MULTIPLIERS[obstacles]);
  const peak = Math.round(t);
  const range: [number, number] = [Math.max(1, Math.round(t * 0.87)), Math.round(t * 1.14)];
  const ratio = straight > 0 ? t / straight : 1;
  let badge: "green" | "orange" | "red";
  let badgeLabel: string;
  let badgeDesc: string;
  if (ratio < 1.4) { badge = "green"; badgeLabel = "Realistic"; badgeDesc = "Straight-line gives a fair estimate for this route."; }
  else if (ratio < 2.1) { badge = "orange"; badgeLabel = "Somewhat misleading"; badgeDesc = "Straight-line understates the real walk significantly."; }
  else { badge = "red"; badgeLabel = "Highly inaccurate"; badgeDesc = "\"X min walk\" claims on this listing are likely far off."; }
  return { straightLineMin: Math.round(straight), peakMin: peak, rangeMin: range, ratio, badge, badgeLabel, badgeDesc };
}

/* ── Weather penalty ── */
interface WeatherAdj {
  penalty: number;       // fractional multiplier to add to time, e.g. 0.25 = +25%
  icon: React.ReactNode;
  label: string;
  color: "blue" | "orange" | "red";
}

function deriveWeatherAdj(weather: {
  rainIntensity?: number | null;
  temperature?: number | null;
  humidity?: number | null;
  walkComfortScore?: string;
} | null | undefined): WeatherAdj | null {
  if (!weather) return null;
  const rain = weather.rainIntensity ?? 0;
  const temp = weather.temperature ?? null;
  const hum = weather.humidity ?? null;

  if (rain > 5)
    return { penalty: 0.35, icon: <CloudRain className="h-3.5 w-3.5 shrink-0" />, label: `Heavy rain (${rain} mm/h) — +35% time`, color: "blue" };
  if (rain > 1)
    return { penalty: 0.20, icon: <CloudRain className="h-3.5 w-3.5 shrink-0" />, label: `Raining (${rain} mm/h) — +20% time`, color: "blue" };
  if (rain > 0)
    return { penalty: 0.10, icon: <CloudRain className="h-3.5 w-3.5 shrink-0" />, label: `Drizzle — +10% time`, color: "blue" };
  if (temp !== null && temp >= 38)
    return { penalty: 0.15, icon: <Thermometer className="h-3.5 w-3.5 shrink-0" />, label: `Extreme heat (${temp}°C) — +15% time`, color: "red" };
  if (temp !== null && temp >= 32 && hum !== null && hum > 70)
    return { penalty: 0.10, icon: <Wind className="h-3.5 w-3.5 shrink-0" />, label: `Hot & humid (${temp}°C, ${hum}%) — +10% time`, color: "orange" };
  return null;
}

/* ── Crowd accuracy badge from real reports ── */
function crowdBadge(score: number): { badge: "green" | "orange" | "red"; label: string } {
  if (score >= 78) return { badge: "green", label: "Algorithm matches reality" };
  if (score >= 50) return { badge: "orange", label: "Algorithm somewhat off" };
  return { badge: "red", label: "Algorithm underestimates" };
}

/* ── Small reusable components ── */
function BadgeChip({ badge, label, size = "sm" }: { badge: "green" | "orange" | "red"; label: string; size?: "sm" | "xs" }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1 rounded-full font-bold",
      size === "sm" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[10px]",
      badge === "green" && "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
      badge === "orange" && "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
      badge === "red" && "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
    )}>
      {badge === "green" && <CheckCircle2 className="h-3 w-3" />}
      {badge === "orange" && <AlertTriangle className="h-3 w-3" />}
      {badge === "red" && <XCircle className="h-3 w-3" />}
      {label}
    </span>
  );
}

function ToggleGroup({ value, options, onChange }: {
  value: string;
  options: { value: string; label: string; emoji?: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => (
        <button key={opt.value} onClick={() => onChange(opt.value)}
          className={cn(
            "flex-1 text-xs font-semibold py-2 px-1 rounded-xl border transition-all",
            value === opt.value
              ? "bg-foreground text-background border-foreground"
              : "border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
          )}>
          {opt.emoji && <span className="mr-1">{opt.emoji}</span>}{opt.label}
        </button>
      ))}
    </div>
  );
}

/* ── Verified Reports Panel ── */
function VerifiedPanel({ report }: { report: WalkReportSummary }) {
  const cb = crowdBadge(report.accuracyScore ?? 0);
  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 bg-card">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold">
            {report.count} verified {report.count === 1 ? "walk" : "walks"}
          </span>
        </div>
        <BadgeChip badge={cb.badge} label={cb.label} size="xs" />
      </div>

      {/* Main number */}
      <div className="px-4 py-3 flex items-center gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-foreground leading-none">{Math.round(report.avgMinutes)}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">avg min</p>
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Range</span>
            <span className="font-semibold text-foreground">{report.minMinutes}–{report.maxMinutes} min</span>
          </div>
          {/* Range bar */}
          <div className="relative h-1.5 rounded-full bg-border/50 overflow-hidden">
            <div
              className="absolute h-full bg-primary rounded-full"
              style={{ left: `${(report.minMinutes / (report.maxMinutes * 1.2)) * 100}%`, right: `${100 - (report.maxMinutes / (report.maxMinutes * 1.2)) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Avg signals</span>
            <span className="font-semibold text-foreground">{report.avgSignals?.toFixed(1) ?? "—"}</span>
          </div>
        </div>
      </div>

      {/* Conditions row */}
      <div className="px-4 pb-3 flex gap-2 flex-wrap">
        {report.topCrowdLevel && (
          <span className="text-[10px] bg-muted px-2 py-1 rounded-full text-muted-foreground font-medium">
            🧍 {CROWD_LABELS[report.topCrowdLevel as CrowdLevel] ?? report.topCrowdLevel}
          </span>
        )}
        {report.topObstacles && (
          <span className="text-[10px] bg-muted px-2 py-1 rounded-full text-muted-foreground font-medium">
            🚧 {OBS_LABELS[report.topObstacles as ObstacleLevel] ?? report.topObstacles}
          </span>
        )}
        {report.lastReportedAt && (
          <span className="text-[10px] bg-muted px-2 py-1 rounded-full text-muted-foreground font-medium">
            <Clock className="inline h-2.5 w-2.5 mr-0.5" />
            {new Date(report.lastReportedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </span>
        )}
      </div>
    </div>
  );
}

/* ── Submit form ── */
function SubmitForm({
  propertyId, destinationName, destinationKm,
  signals, crowd, obstacles,
  onSuccess,
}: {
  propertyId: number;
  destinationName: string;
  destinationKm: number;
  signals: number;
  crowd: CrowdLevel;
  obstacles: ObstacleLevel;
  onSuccess: () => void;
}) {
  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [actualMinutes, setActualMinutes] = useState(15);
  const { mutate, isPending } = useCreateWalkReport({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetWalkReportsQueryKey(propertyId) });
        toast({ title: "Walk time submitted!", description: "Thank you — your data helps others plan better." });
        onSuccess();
      },
      onError: () => toast({ variant: "destructive", title: "Submission failed", description: "Please try again." }),
    },
  });

  if (!isSignedIn) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border/60 px-4 py-3">
        <p className="text-xs text-muted-foreground">Sign in to submit your verified walk time.</p>
        <Button size="sm" variant="outline" className="rounded-full shrink-0 text-xs h-8"
          onClick={() => setLocation(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname)}`)}>
          Sign In
        </Button>
      </div>
    );
  }

  function submit() {
    mutate({
      id: propertyId,
      data: {
        destinationName,
        destinationKm,
        actualMinutes,
        signals,
        crowdLevel: crowd,
        obstacles,
      },
    });
  }

  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-4">
      <p className="text-xs font-semibold text-foreground">How long did the walk actually take?</p>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground font-medium">Actual minutes</span>
          <span className="font-bold text-primary text-lg leading-none">{actualMinutes} min</span>
        </div>
        <Slider value={[actualMinutes]} min={1} max={120} step={1} onValueChange={([v]) => setActualMinutes(v)} />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>1 min</span>
          <span>2 hrs</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5 text-[10px] text-muted-foreground">
        <span className="bg-muted px-2 py-1 rounded-full">🚦 {signals} signals</span>
        <span className="bg-muted px-2 py-1 rounded-full">🧍 {CROWD_LABELS[crowd]}</span>
        <span className="bg-muted px-2 py-1 rounded-full">🚧 {OBS_LABELS[obstacles]}</span>
      </div>
      <Button size="sm" className="w-full rounded-xl gap-2" onClick={submit} disabled={isPending}>
        {isPending ? <><Loader2 className="h-4 w-4 animate-spin" />Submitting…</> : <><Send className="h-4 w-4" />Submit Walk Time</>}
      </Button>
    </div>
  );
}

/* ── Main component ── */
interface WalkTimeCalculatorProps {
  propertyId: number;
  city: string;
  places: NearbyPlace[];
}

export function WalkTimeCalculator({ propertyId, city, places }: WalkTimeCalculatorProps) {
  const cityMult = CITY_MULTIPLIERS[city] ?? 1.60;

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [customKm, setCustomKm] = useState("0.5");
  const [signals, setSignals] = useState(3);
  const [crowd, setCrowd] = useState<CrowdLevel>("medium");
  const [obstacles, setObstacles] = useState<ObstacleLevel>("some");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);

  const { data: allReports = [] } = useGetWalkReports(propertyId, {
    query: { queryKey: getGetWalkReportsQueryKey(propertyId) },
  });

  /* Weather — reads from shared cache populated by PropertyWeatherWidget; no extra fetch */
  const { data: weather } = useGetPropertyWeather(propertyId, {
    query: {
      queryKey: getGetPropertyWeatherQueryKey(propertyId),
      staleTime: 3 * 60 * 1000,
      retry: false,
    },
  });
  const weatherAdj = useMemo(() => deriveWeatherAdj(weather), [weather]);

  const distanceKm = useMemo(() => {
    if (selectedIdx !== null && places[selectedIdx]) return parseDistanceKm(places[selectedIdx].distance);
    const v = parseFloat(customKm);
    return isNaN(v) || v <= 0 ? 0 : v;
  }, [selectedIdx, places, customKm]);

  const selectedPlace = selectedIdx !== null ? places[selectedIdx] : null;
  const destinationName = selectedPlace?.name ?? `Custom (${distanceKm.toFixed(1)} km)`;

  /* Find matching crowd-sourced report */
  const matchedReport = useMemo(() => {
    if (!selectedPlace) return null;
    return allReports.find((r) => r.destinationName === selectedPlace.name) ?? null;
  }, [allReports, selectedPlace]);

  const result = useMemo<WalkCalc | null>(() => {
    if (distanceKm <= 0) return null;
    return calculate(distanceKm, city, signals, crowd, obstacles);
  }, [distanceKm, city, signals, crowd, obstacles]);

  return (
    <Card className="border-border/50 rounded-2xl overflow-hidden">
      <CardHeader className="bg-muted/30 border-b py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <FootprintsIcon className="h-5 w-5 text-primary" />
          Peak-Hour Walk Estimator
          <span className="ml-auto flex items-center gap-1 text-[11px] font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            <Info className="h-3 w-3" />
            {city} ×{cityMult.toFixed(2)} peak
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className="p-5 space-y-5">

        {/* ── Destination ── */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Destination</p>
          {places.length > 0 ? (
            <div className="relative">
              <button onClick={() => setDropdownOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-border/60 bg-card text-sm hover:border-primary/40 transition-colors">
                <span className="flex items-center gap-2 min-w-0">
                  {selectedPlace ? (
                    <><span className="text-base">{selectedPlace.icon}</span>
                      <span className="font-medium truncate">{selectedPlace.name}</span>
                      <span className="text-muted-foreground shrink-0 text-xs">({selectedPlace.distance})</span></>
                  ) : <span className="text-muted-foreground">Select a nearby place…</span>}
                </span>
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground shrink-0 transition-transform", dropdownOpen && "rotate-180")} />
              </button>
              {dropdownOpen && (
                <div className="absolute z-20 mt-1 w-full bg-popover border border-border/60 rounded-xl shadow-lg overflow-hidden">
                  <button onClick={() => { setSelectedIdx(null); setDropdownOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-sm text-muted-foreground hover:bg-muted/50 border-b border-border/40">
                    ✏️ Enter custom distance
                  </button>
                  {places.map((p, i) => {
                    const hasReport = allReports.some((r) => r.destinationName === p.name);
                    return (
                      <button key={p.name} onClick={() => { setSelectedIdx(i); setDropdownOpen(false); }}
                        className="w-full px-4 py-2.5 text-left text-sm hover:bg-muted/50 flex items-center gap-2.5">
                        <span className="text-base">{p.icon}</span>
                        <span className="flex-1 min-w-0">
                          <span className="font-medium block truncate">{p.name}</span>
                          <span className="text-xs text-muted-foreground">{p.type}</span>
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {hasReport && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-1.5 py-0.5 rounded-full font-semibold flex items-center gap-0.5">
                              <Users className="h-2.5 w-2.5" /> verified
                            </span>
                          )}
                          <span className="text-xs font-semibold text-primary">{p.distance}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}

          {(selectedIdx === null || places.length === 0) && (
            <div className="flex items-center gap-3">
              <input type="number" value={customKm} step="0.1" min="0.1" max="10"
                onChange={(e) => setCustomKm(e.target.value)}
                className="w-24 h-10 rounded-xl border border-border/60 bg-card px-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/30" />
              <span className="text-sm text-muted-foreground">km straight-line distance</span>
            </div>
          )}
        </div>

        {/* ── Walk conditions ── */}
        <div className="space-y-4 pt-1 border-t border-border/40">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide pt-1">Log Walk Conditions</p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">🚦 Signals / Crossings</span>
              <span className="font-bold text-primary">{signals}</span>
            </div>
            <Slider value={[signals]} min={0} max={15} step={1} onValueChange={([v]) => setSignals(v)} />
            <div className="flex justify-between text-[10px] text-muted-foreground"><span>0 (clear)</span><span>15 (stop every 50m)</span></div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">🧍 Crowd Level</p>
            <ToggleGroup value={crowd} onChange={(v) => setCrowd(v as CrowdLevel)} options={[
              { value: "low", label: "Low", emoji: "😌" },
              { value: "medium", label: "Medium", emoji: "😐" },
              { value: "high", label: "Peak", emoji: "😤" },
            ]} />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">🚧 Obstacles</p>
            <ToggleGroup value={obstacles} onChange={(v) => setObstacles(v as ObstacleLevel)} options={[
              { value: "none", label: "None" },
              { value: "some", label: "Some" },
              { value: "many", label: "Many" },
            ]} />
            <p className="text-[10px] text-muted-foreground">Footpath damage, encroachments, construction, puddles</p>
          </div>
        </div>

        {/* ── Estimate result ── */}
        {result && (() => {
          const p = weatherAdj?.penalty ?? 0;
          const adjLo = Math.round(result.rangeMin[0] * (1 + p));
          const adjHi = Math.round(result.rangeMin[1] * (1 + p));
          const adjusted = p > 0;
          return (
            <div className="rounded-2xl border border-border/60 bg-muted/20 overflow-hidden">
              <div className="bg-card px-4 py-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-muted-foreground font-medium">
                    {selectedPlace ? `${selectedPlace.icon} ${selectedPlace.name}` : `Custom (${distanceKm.toFixed(1)} km)`}
                  </p>
                  <BadgeChip badge={result.badge} label={result.badgeLabel} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-sky-400 shrink-0" />
                    Straight-line: <span className="font-bold text-foreground ml-1">{result.straightLineMin < 1 ? "<1" : result.straightLineMin} min</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className={cn("h-2 w-2 rounded-full shrink-0",
                      result.badge === "green" && "bg-emerald-500",
                      result.badge === "orange" && "bg-amber-500",
                      result.badge === "red" && "bg-red-500")} />
                    <span className="font-bold text-foreground text-base">
                      Real peak-hour walk:{" "}
                      {adjusted ? (
                        <>
                          <span className="line-through text-muted-foreground font-normal text-sm mr-1">
                            {result.rangeMin[0]}–{result.rangeMin[1]}
                          </span>
                          {adjLo}–{adjHi} min
                        </>
                      ) : (
                        <>{result.rangeMin[0]}–{result.rangeMin[1]} min</>
                      )}
                    </span>
                  </div>
                </div>

                {/* Weather adjustment banner */}
                {weatherAdj && (
                  <div className={cn(
                    "flex items-center gap-2 text-[11px] font-semibold px-3 py-2 rounded-xl",
                    weatherAdj.color === "blue" && "bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300",
                    weatherAdj.color === "orange" && "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
                    weatherAdj.color === "red" && "bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300",
                  )}>
                    {weatherAdj.icon}
                    {weatherAdj.label}
                  </div>
                )}

                <div className={cn("text-[11px] font-medium px-3 py-2 rounded-xl",
                  result.badge === "green" && "bg-emerald-50 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300",
                  result.badge === "orange" && "bg-amber-50 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300",
                  result.badge === "red" && "bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300")}>
                  {result.badgeDesc}
                </div>
              </div>
              <div className="px-4 py-3 border-t border-border/40 space-y-1">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Breakdown</p>
                {[
                  { label: `Road-network factor (${city})`, value: `×${cityMult.toFixed(2)}` },
                  { label: `Signals (${signals} × ~45 s)`, value: `+${Math.round(signals * 0.75)} min` },
                  { label: `Crowd (${crowd})`, value: `+${Math.round(CROWD_MULTIPLIERS[crowd] * 100)}%` },
                  { label: `Obstacles (${obstacles})`, value: `+${Math.round(OBSTACLE_MULTIPLIERS[obstacles] * 100)}%` },
                  ...(weatherAdj ? [{ label: `Weather (${weatherAdj.label.split("—")[0].trim()})`, value: `+${Math.round(weatherAdj.penalty * 100)}%` }] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {!result && (
          <div className="rounded-2xl border border-dashed border-border/60 bg-muted/10 px-4 py-5 text-center text-sm text-muted-foreground">
            Select a destination or enter a distance to calculate peak-hour walk time.
          </div>
        )}

        {/* ── Crowd-sourced verified data ── */}
        {matchedReport && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Crowd-Sourced Data
              {result && (
                <span className="ml-2 normal-case font-normal">
                  — estimate vs reality:{" "}
                  <span className={cn("font-bold",
                    crowdBadge(matchedReport.accuracyScore ?? 0).badge === "green" && "text-emerald-600",
                    crowdBadge(matchedReport.accuracyScore ?? 0).badge === "orange" && "text-amber-600",
                    crowdBadge(matchedReport.accuracyScore ?? 0).badge === "red" && "text-red-600")}>
                    {matchedReport.accuracyScore ?? 0}% match
                  </span>
                </span>
              )}
            </p>
            <VerifiedPanel report={matchedReport} />
          </div>
        )}

        {/* ── Submit / contribute ── */}
        {result && (
          <div className="border-t border-border/40 pt-4 space-y-3">
            <button
              onClick={() => setSubmitOpen((v) => !v)}
              className="w-full flex items-center justify-between text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                {matchedReport
                  ? `Add your walk time · ${matchedReport.count} already submitted`
                  : "Be first to submit a verified walk time"}
              </span>
              {submitOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {submitOpen && (
              <SubmitForm
                propertyId={propertyId}
                destinationName={destinationName}
                destinationKm={distanceKm}
                signals={signals}
                crowd={crowd}
                obstacles={obstacles}
                onSuccess={() => setSubmitOpen(false)}
              />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
