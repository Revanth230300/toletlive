import { Router } from "express";
import { db, propertiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

/* WMO weather-code → { description, emoji } */
function wmoInfo(code: number): { description: string; emoji: string } {
  if (code === 0)  return { description: "Clear sky",        emoji: "☀️" };
  if (code === 1)  return { description: "Mainly clear",     emoji: "🌤️" };
  if (code === 2)  return { description: "Partly cloudy",    emoji: "⛅" };
  if (code === 3)  return { description: "Overcast",         emoji: "🌥️" };
  if (code <= 48)  return { description: "Foggy",            emoji: "🌫️" };
  if (code <= 55)  return { description: "Drizzle",          emoji: "🌦️" };
  if (code <= 67)  return { description: "Rain",             emoji: "🌧️" };
  if (code <= 77)  return { description: "Snow",             emoji: "❄️" };
  if (code <= 82)  return { description: "Rain showers",     emoji: "🌦️" };
  if (code <= 86)  return { description: "Snow showers",     emoji: "🌨️" };
  if (code <= 99)  return { description: "Thunderstorm",     emoji: "⛈️" };
  return { description: "Unknown", emoji: "🌡️" };
}

function visitScore(precipProb: number, tempMax: number, wcode: number): "great" | "ok" | "poor" {
  if (precipProb >= 70 || wcode >= 61) return "poor";
  if (precipProb >= 40 || tempMax >= 38) return "ok";
  return "great";
}

function dayName(iso: string, idx: number): string {
  if (idx === 0) return "Today";
  if (idx === 1) return "Tomorrow";
  return new Date(iso + "T12:00:00").toLocaleDateString("en-IN", { weekday: "short" });
}

/* GET /api/properties/:id/forecast */
router.get("/properties/:id/forecast", async (req, res) => {
  const propertyId = parseInt(req.params.id, 10);
  if (isNaN(propertyId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [property] = await db
    .select({ latitude: propertiesTable.latitude, longitude: propertiesTable.longitude })
    .from(propertiesTable)
    .where(eq(propertiesTable.id, propertyId))
    .limit(1);

  if (!property) { res.status(404).json({ error: "Property not found" }); return; }
  if (property.latitude == null || property.longitude == null) {
    res.status(404).json({ error: "Property has no coordinates" }); return;
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(property.latitude));
  url.searchParams.set("longitude", String(property.longitude));
  url.searchParams.set("daily", [
    "temperature_2m_max",
    "temperature_2m_min",
    "precipitation_sum",
    "precipitation_probability_max",
    "windspeed_10m_max",
    "weathercode",
  ].join(","));
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "7");

  const upstream = await fetch(url.toString());
  if (!upstream.ok) { res.status(503).json({ error: "Forecast service error" }); return; }

  const data = await upstream.json();
  const d = data.daily;

  const days = (d.time as string[]).map((iso: string, i: number) => {
    const precipProb: number = d.precipitation_probability_max[i] ?? 0;
    const tempMax: number = d.temperature_2m_max[i] ?? 0;
    const wcode: number = d.weathercode[i] ?? 0;
    const { description, emoji } = wmoInfo(wcode);
    return {
      date: iso,
      dayName: dayName(iso, i),
      tempMax,
      tempMin: d.temperature_2m_min[i] ?? 0,
      precipitationMm: d.precipitation_sum[i] ?? 0,
      precipitationProbability: precipProb,
      windspeedMax: d.windspeed_10m_max[i] ?? 0,
      weatherCode: wcode,
      description,
      emoji,
      visitScore: visitScore(precipProb, tempMax, wcode),
    };
  });

  res.json({ timezone: data.timezone, days });
});

export default router;
