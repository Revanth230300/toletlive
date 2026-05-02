import { Router } from "express";
import { db } from "@workspace/db";
import { propertiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const BASE = "https://www.weatherunion.com/gw/weather/external/v0";

interface WULocalityData {
  temperature: number | null;
  humidity: number | null;
  wind_speed: number | null;
  wind_direction: number | null;
  rain_intensity: number | null;
  rain_accumulation: number | null;
  aqi_pm_10: number | null;
  aqi_pm_2_point_5: number | null;
}

interface WUResponse {
  status: number | string;
  message: string;
  device_type?: number;
  locality_weather_data?: WULocalityData;
}

function weatherDesc(temp: number | null, rain: number | null, humidity: number | null): string {
  if (rain !== null && rain > 5) return "Heavy rain";
  if (rain !== null && rain > 1) return "Light rain";
  if (rain !== null && rain > 0) return "Drizzle";
  if (temp === null) return "Unknown";
  if (temp >= 40) return "Extremely hot";
  if (temp >= 35) return "Very hot";
  if (temp >= 30) return "Hot";
  if (temp >= 25) return "Warm";
  if (temp >= 20) return "Pleasant";
  if (temp >= 15) return "Cool";
  return "Cold";
}

function heatIndex(temp: number, humidity: number): number {
  // Simplified Steadman formula (°C)
  const T = temp;
  const H = humidity;
  const hi =
    -8.78469475556 +
    1.61139411 * T +
    2.33854883889 * H +
    -0.14611605 * T * H +
    -0.012308094 * T * T +
    -0.0164248277778 * H * H +
    0.002211732 * T * T * H +
    0.00072546 * T * H * H +
    -0.000003582 * T * T * H * H;
  return Math.round(hi * 10) / 10;
}

function walkComfort(temp: number | null, rain: number | null, humidity: number | null): { score: "good" | "ok" | "bad"; label: string } {
  if (rain !== null && rain > 1) return { score: "bad", label: "Raining — carry umbrella" };
  if (temp === null) return { score: "ok", label: "Unknown conditions" };
  if (temp >= 38) return { score: "bad", label: "Too hot to walk comfortably" };
  if (temp >= 32 && humidity !== null && humidity > 70) return { score: "bad", label: "Hot & humid — walk early morning" };
  if (temp >= 32) return { score: "ok", label: "Warm — best to walk in shade" };
  if (temp >= 22 && temp < 32) return { score: "good", label: "Good walking conditions" };
  if (temp >= 15) return { score: "ok", label: "Cool — light jacket recommended" };
  return { score: "ok", label: "Cold — dress warmly" };
}

/* GET /api/properties/:id/weather */
router.get("/properties/:id/weather", async (req, res) => {
  const propertyId = parseInt(req.params.id, 10);
  if (isNaN(propertyId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [property] = await db
    .select({ latitude: propertiesTable.latitude, longitude: propertiesTable.longitude, city: propertiesTable.city })
    .from(propertiesTable)
    .where(eq(propertiesTable.id, propertyId))
    .limit(1);

  if (!property) { res.status(404).json({ error: "Property not found" }); return; }
  if (property.latitude == null || property.longitude == null) {
    res.status(404).json({ error: "Property has no coordinates" }); return;
  }

  const apiKey = process.env.WEATHER_UNION_API_KEY;
  if (!apiKey) { res.status(503).json({ error: "Weather API not configured" }); return; }

  const url = `${BASE}/get_weather_data?latitude=${property.latitude}&longitude=${property.longitude}`;
  const upstream = await fetch(url, { headers: { "x-zomato-api-key": apiKey } });

  if (!upstream.ok) { res.status(503).json({ error: "Weather upstream error" }); return; }

  const data: WUResponse = await upstream.json();

  const statusOk = String(data.status) === "200";
  if (!statusOk || !data.locality_weather_data) {
    res.status(404).json({ error: "No weather station found nearby" }); return;
  }

  const d = data.locality_weather_data;
  /* WeatherUnion returns 0 for missing values — treat 0 humidity/temp as null */
  const temp = (d.temperature && d.temperature !== 0) ? d.temperature : null;
  const humidity = (d.humidity && d.humidity !== 0) ? d.humidity : null;
  const windSpeed = d.wind_speed ?? null;
  const windDir = (d.wind_direction && d.wind_direction !== 0) ? d.wind_direction : null;
  const rain = d.rain_intensity ?? null;
  const rainAcc = d.rain_accumulation ?? null;
  const aqiPm10 = d.aqi_pm_10 ?? null;
  const aqiPm25 = d.aqi_pm_2_point_5 ?? null;

  const hi = temp !== null && humidity !== null ? heatIndex(temp, humidity) : null;
  const comfort = walkComfort(temp, rain, humidity);
  const description = weatherDesc(temp, rain, humidity);

  const windDirLabel = windDir != null ? compassDir(windDir) : null;

  res.json({
    temperature: temp,
    humidity,
    windSpeed,
    windDirection: windDir,
    windDirectionLabel: windDirLabel,
    rainIntensity: rain,
    rainAccumulation: rainAcc,
    aqiPm10,
    aqiPm25,
    deviceType: data.device_type ?? 0,
    description,
    heatIndex: hi,
    walkComfortScore: comfort.score,
    walkComfortLabel: comfort.label,
    fetchedAt: new Date().toISOString(),
  });
});

function compassDir(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

export default router;
