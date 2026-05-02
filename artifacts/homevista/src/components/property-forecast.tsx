import { useGetPropertyForecast, getGetPropertyForecastQueryKey, type ForecastDay } from "@workspace/api-client-react";
import { Wind, Droplets, CalendarDays, Star } from "lucide-react";
import { cn } from "@/lib/utils";

/* ── Visit score styling ── */
const SCORE_STYLES = {
  great: {
    card: "border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/60 dark:bg-emerald-950/20",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    icon: <Star className="h-2.5 w-2.5 fill-current" />,
    label: "Great day",
    bar: "bg-emerald-400",
  },
  ok: {
    card: "border-amber-200 dark:border-amber-800/50 bg-amber-50/40 dark:bg-amber-950/10",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    icon: null,
    label: "Okay",
    bar: "bg-amber-400",
  },
  poor: {
    card: "border-red-200 dark:border-red-800/50 bg-red-50/40 dark:bg-red-950/10",
    badge: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    icon: null,
    label: "Poor",
    bar: "bg-red-400",
  },
};

/* ── Precipitation probability bar ── */
function PrecipBar({ value }: { value: number }) {
  const color =
    value >= 70 ? "bg-blue-500" :
    value >= 40 ? "bg-blue-400" :
    "bg-blue-200 dark:bg-blue-800";
  return (
    <div className="w-full h-1 rounded-full bg-border/40 overflow-hidden">
      <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${value}%` }} />
    </div>
  );
}

/* ── Single day card ── */
function DayCard({ day, isToday }: { day: ForecastDay; isToday: boolean }) {
  const s = SCORE_STYLES[day.visitScore];
  return (
    <div className={cn(
      "flex flex-col items-center gap-2 rounded-2xl border px-3 py-3.5 min-w-[88px] shrink-0 relative",
      s.card,
      isToday && "ring-2 ring-primary/40",
    )}>
      {/* Day name */}
      <p className={cn("text-[11px] font-bold uppercase tracking-wide", isToday ? "text-primary" : "text-muted-foreground")}>
        {day.dayName}
      </p>

      {/* Weather emoji */}
      <span className="text-2xl leading-none">{day.emoji}</span>

      {/* Temp range */}
      <div className="text-center leading-tight">
        <p className="text-sm font-bold text-foreground">{Math.round(day.tempMax)}°</p>
        <p className="text-xs text-muted-foreground">{Math.round(day.tempMin)}°</p>
      </div>

      {/* Rain probability */}
      <div className="w-full space-y-1">
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <Droplets className="h-2.5 w-2.5" />
          <span className="font-semibold">{day.precipitationProbability}%</span>
        </div>
        <PrecipBar value={day.precipitationProbability} />
      </div>

      {/* Rain amount (only when meaningful) */}
      {day.precipitationMm > 0.5 && (
        <p className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">
          {day.precipitationMm.toFixed(1)} mm
        </p>
      )}

      {/* Visit score badge */}
      <span className={cn("inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full", s.badge)}>
        {s.icon}
        {s.label}
      </span>
    </div>
  );
}

/* ── Skeleton ── */
function ForecastSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-5 w-40 rounded bg-muted animate-pulse" />
      <div className="flex gap-2 overflow-hidden">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="min-w-[88px] h-44 rounded-2xl bg-muted animate-pulse" />
        ))}
      </div>
    </div>
  );
}

/* ── Summary row above cards ── */
function ForecastSummary({ days }: { days: ForecastDay[] }) {
  const greatDays = days.filter(d => d.visitScore === "great");
  const rainyDays = days.filter(d => d.precipitationProbability >= 60);
  const avgMax = Math.round(days.reduce((s, d) => s + d.tempMax, 0) / days.length);

  return (
    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
      {greatDays.length > 0 && (
        <span className="flex items-center gap-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-full font-semibold">
          <Star className="h-3 w-3 fill-current" />
          {greatDays.length} great {greatDays.length === 1 ? "day" : "days"} to visit
        </span>
      )}
      {rainyDays.length > 0 && (
        <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-full font-semibold">
          🌧️ Rain likely on {rainyDays.length} {rainyDays.length === 1 ? "day" : "days"}
        </span>
      )}
      <span className="bg-muted px-2.5 py-1 rounded-full font-semibold">
        🌡️ Avg high {avgMax}°C this week
      </span>
    </div>
  );
}

/* ── Main export ── */
export function PropertyForecastWidget({ propertyId }: { propertyId: number }) {
  const { data, isLoading, isError } = useGetPropertyForecast(propertyId, {
    query: {
      queryKey: getGetPropertyForecastQueryKey(propertyId),
      staleTime: 30 * 60 * 1000,
      retry: 1,
    },
  });

  if (isLoading) return <ForecastSkeleton />;

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-dashed border-border/50 bg-muted/10 px-5 py-4 text-sm text-muted-foreground text-center">
        Forecast unavailable for this location.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Summary chips */}
      <ForecastSummary days={data.days} />

      {/* Horizontal scroll strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 snap-x">
        {data.days.map((day, i) => (
          <div key={day.date} className="snap-start">
            <DayCard day={day} isToday={i === 0} />
          </div>
        ))}
      </div>

      {/* Attribution */}
      <p className="text-[10px] text-muted-foreground">
        Forecast by <span className="font-semibold">Open-Meteo</span> · {data.timezone} · Updated hourly · Free & open-source
      </p>
    </div>
  );
}
