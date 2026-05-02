import { useGetPropertyWeather, getGetPropertyWeatherQueryKey, type PropertyWeather } from "@workspace/api-client-react";
import { Cloud, Droplets, Wind, Thermometer, CloudRain, Sun, CloudDrizzle, Zap, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

/* ── Helpers ── */
function WeatherIcon({ description, size = 5 }: { description: string; size?: number }) {
  const cls = `h-${size} w-${size}`;
  const d = description.toLowerCase();
  if (d.includes("heavy rain")) return <CloudRain className={cn(cls, "text-blue-500")} />;
  if (d.includes("rain") || d.includes("drizzle")) return <CloudDrizzle className={cn(cls, "text-blue-400")} />;
  if (d.includes("extremely hot")) return <Zap className={cn(cls, "text-orange-600")} />;
  if (d.includes("hot")) return <Sun className={cn(cls, "text-orange-400")} />;
  if (d.includes("warm") || d.includes("pleasant")) return <Sun className={cn(cls, "text-yellow-400")} />;
  return <Cloud className={cn(cls, "text-slate-400")} />;
}

function ComfortBadge({ score, label }: { score: PropertyWeather["walkComfortScore"]; label: string }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
      score === "good" && "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
      score === "ok" && "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
      score === "bad" && "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
    )}>
      <span>{score === "good" ? "🟢" : score === "ok" ? "🟡" : "🔴"}</span>
      {label}
    </span>
  );
}

function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <div className="text-muted-foreground">{icon}</div>
      <p className="text-lg font-bold leading-none text-foreground">{value}</p>
      {sub && <p className="text-[10px] text-muted-foreground leading-none">{sub}</p>}
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

/* ── Skeleton loader ── */
function WeatherSkeleton() {
  return (
    <div className="rounded-2xl border border-border/50 bg-muted/10 p-5 animate-pulse space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-muted" />
        <div className="space-y-2">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="h-3 w-20 rounded bg-muted" />
        </div>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div className="h-5 w-5 rounded bg-muted" />
            <div className="h-5 w-10 rounded bg-muted" />
            <div className="h-3 w-12 rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Wind direction arrow ── */
function WindArrow({ deg }: { deg: number | null | undefined }) {
  if (deg == null) return null;
  return (
    <span
      className="inline-block text-muted-foreground"
      style={{ transform: `rotate(${deg}deg)`, display: "inline-block" }}
      title={`${deg}°`}
    >↑</span>
  );
}

/* ── Main component ── */
export function PropertyWeatherWidget({ propertyId }: { propertyId: number }) {
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isError } = useGetPropertyWeather(propertyId, {
    query: {
      queryKey: getGetPropertyWeatherQueryKey(propertyId),
      retry: 1,
      staleTime: 3 * 60 * 1000,
    },
  });

  async function handleRefresh() {
    setRefreshing(true);
    await qc.invalidateQueries({ queryKey: getGetPropertyWeatherQueryKey(propertyId) });
    setRefreshing(false);
  }

  if (isLoading) return <WeatherSkeleton />;

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-dashed border-border/50 bg-muted/10 px-5 py-4 text-sm text-muted-foreground text-center">
        No weather station found within 2 km of this property.
      </div>
    );
  }

  const hasRain = data.rainIntensity != null && data.rainIntensity > 0;
  const fetchedTime = new Date(data.fetchedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/40 bg-muted/20">
        <div className="flex items-center gap-3">
          <div className={cn(
            "h-11 w-11 rounded-full flex items-center justify-center",
            data.walkComfortScore === "good" && "bg-emerald-100 dark:bg-emerald-900/30",
            data.walkComfortScore === "ok" && "bg-amber-100 dark:bg-amber-900/30",
            data.walkComfortScore === "bad" && "bg-red-100 dark:bg-red-900/30",
          )}>
            <WeatherIcon description={data.description} size={6} />
          </div>
          <div>
            <p className="font-bold text-foreground leading-tight">{data.description}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live · updated {fetchedTime} · Powered by <span className="font-semibold">WeatherUnion</span>
            </p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-muted"
          title="Refresh weather"
        >
          <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
        </button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-4 divide-x divide-border/40 border-b border-border/40">
        <div className="py-4 px-2">
          <Stat
            icon={<Thermometer className="h-4 w-4 mx-auto" />}
            label="Temp"
            value={data.temperature != null ? `${data.temperature}°C` : "—"}
            sub={data.heatIndex != null && data.temperature != null && Math.abs(data.heatIndex - data.temperature) > 1
              ? `feels ${data.heatIndex}°C`
              : undefined}
          />
        </div>
        <div className="py-4 px-2">
          <Stat
            icon={<Droplets className="h-4 w-4 mx-auto" />}
            label="Humidity"
            value={data.humidity != null ? `${data.humidity}%` : "—"}
          />
        </div>
        <div className="py-4 px-2">
          <Stat
            icon={<Wind className="h-4 w-4 mx-auto" />}
            label="Wind"
            value={data.windSpeed != null ? `${data.windSpeed} m/s` : "—"}
            sub={data.windDirectionLabel
              ? `${data.windDirectionLabel} ${data.windDirection != null ? `${data.windDirection}°` : ""}`
              : undefined}
          />
        </div>
        <div className="py-4 px-2">
          <Stat
            icon={<CloudRain className="h-4 w-4 mx-auto" />}
            label="Rain"
            value={data.rainIntensity != null ? `${data.rainIntensity} mm/h` : "—"}
            sub={data.rainAccumulation != null && data.rainAccumulation > 0
              ? `${data.rainAccumulation} mm today`
              : undefined}
          />
        </div>
      </div>

      {/* Walk comfort footer */}
      <div className="px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Walk comfort</span>
        </div>
        <ComfortBadge score={data.walkComfortScore} label={data.walkComfortLabel} />
      </div>

      {/* Rain warning banner */}
      {hasRain && (
        <div className="px-5 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-t border-blue-200 dark:border-blue-800/40 text-xs text-blue-700 dark:text-blue-300 font-medium flex items-center gap-2">
          <CloudRain className="h-3.5 w-3.5 shrink-0" />
          Currently raining — walk times may be longer than estimated.
        </div>
      )}

      {/* Data source */}
      <div className="px-5 py-2 border-t border-border/30 bg-muted/10">
        <p className="text-[10px] text-muted-foreground">
          {data.deviceType === 1 ? "Automated weather station" : "Community sensor"} · ~96% accuracy
        </p>
      </div>
    </div>
  );
}
