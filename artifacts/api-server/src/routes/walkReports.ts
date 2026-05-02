import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, walkReportsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const WALK_SPEED_KMH = 5;
const CITY_MULTIPLIERS: Record<string, number> = {
  Bengaluru: 1.72, Bangalore: 1.72,
  "Delhi NCR": 1.78, Delhi: 1.78, Noida: 1.75, Gurgaon: 1.73, Gurugram: 1.73,
  Mumbai: 1.68, Hyderabad: 1.62, Chennai: 1.60, Pune: 1.58,
  Kolkata: 1.65, Ahmedabad: 1.55, Jaipur: 1.52,
};

function estimatePeakMin(km: number, city: string, signals: number, crowd: string, obstacles: string): number {
  const cityMult = CITY_MULTIPLIERS[city] ?? 1.60;
  const crowdMult: Record<string, number> = { low: 0, medium: 0.14, high: 0.28 };
  const obsMult: Record<string, number> = { none: 0, some: 0.10, many: 0.22 };
  const straight = (km / WALK_SPEED_KMH) * 60;
  let t = straight * cityMult;
  t += signals * 0.75;
  t += t * ((crowdMult[crowd] ?? 0.14) + (obsMult[obstacles] ?? 0));
  return Math.round(t);
}

function modeOf(arr: string[]): string {
  const freq: Record<string, number> = {};
  for (const v of arr) freq[v] = (freq[v] ?? 0) + 1;
  return Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? arr[0];
}

/* GET /api/properties/:id/walk-reports */
router.get("/properties/:id/walk-reports", async (req, res) => {
  const propertyId = parseInt(req.params.id, 10);
  if (isNaN(propertyId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const rows = await db
    .select()
    .from(walkReportsTable)
    .where(eq(walkReportsTable.propertyId, propertyId))
    .orderBy(walkReportsTable.destinationName, walkReportsTable.createdAt);

  /* Group by destination name */
  const groups: Record<string, typeof rows> = {};
  for (const r of rows) {
    if (!groups[r.destinationName]) groups[r.destinationName] = [];
    groups[r.destinationName].push(r);
  }

  const summaries = Object.values(groups).map((g) => {
    const minutes = g.map((r) => r.actualMinutes);
    const avg = minutes.reduce((a, b) => a + b, 0) / minutes.length;
    const km = g[0].destinationKm;

    /* Accuracy score: 0-100. Compare avg actual vs algorithm estimate using avg conditions */
    const avgSignals = g.reduce((a, b) => a + b.signals, 0) / g.length;
    const topCrowd = modeOf(g.map((r) => r.crowdLevel));
    const topObs = modeOf(g.map((r) => r.obstacles));
    const estimated = estimatePeakMin(km, "", Math.round(avgSignals), topCrowd, topObs);
    const ratio = estimated > 0 ? avg / estimated : 1;
    /* Perfect = ratio near 1; score drops as ratio diverges from 1 */
    const deviation = Math.abs(ratio - 1);
    const accuracyScore = Math.max(0, Math.round(100 - deviation * 120));

    return {
      destinationName: g[0].destinationName,
      destinationKm: km,
      count: g.length,
      avgMinutes: Math.round(avg * 10) / 10,
      minMinutes: Math.min(...minutes),
      maxMinutes: Math.max(...minutes),
      avgSignals: Math.round(avgSignals * 10) / 10,
      topCrowdLevel: topCrowd,
      topObstacles: topObs,
      accuracyScore,
      lastReportedAt: g[g.length - 1].createdAt.toISOString(),
    };
  });

  res.json(summaries);
});

/* POST /api/properties/:id/walk-reports */
router.post("/properties/:id/walk-reports", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const propertyId = parseInt(req.params.id, 10);
  if (isNaN(propertyId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const bodySchema = z.object({
    destinationName: z.string().min(1).max(200),
    destinationKm: z.number().positive(),
    actualMinutes: z.number().int().min(1).max(300),
    signals: z.number().int().min(0).max(30).optional().default(0),
    crowdLevel: z.enum(["low", "medium", "high"]).optional().default("medium"),
    obstacles: z.enum(["none", "some", "many"]).optional().default("none"),
  });

  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() }); return; }

  const { destinationName, destinationKm, actualMinutes, signals, crowdLevel, obstacles } = parsed.data;

  await db.insert(walkReportsTable).values({
    propertyId, userId, destinationName, destinationKm,
    actualMinutes, signals, crowdLevel, obstacles,
  });

  /* Return updated summary for this destination */
  const all = await db
    .select()
    .from(walkReportsTable)
    .where(eq(walkReportsTable.propertyId, propertyId));

  const g = all.filter((r) => r.destinationName === destinationName);
  const minutes = g.map((r) => r.actualMinutes);
  const avg = minutes.reduce((a, b) => a + b, 0) / minutes.length;
  const avgSignals = g.reduce((a, b) => a + b.signals, 0) / g.length;
  const topCrowd = modeOf(g.map((r) => r.crowdLevel));
  const topObs = modeOf(g.map((r) => r.obstacles));
  const estimated = estimatePeakMin(destinationKm, "", Math.round(avgSignals), topCrowd, topObs);
  const deviation = Math.abs((estimated > 0 ? avg / estimated : 1) - 1);
  const accuracyScore = Math.max(0, Math.round(100 - deviation * 120));

  res.status(201).json({
    destinationName,
    destinationKm,
    count: g.length,
    avgMinutes: Math.round(avg * 10) / 10,
    minMinutes: Math.min(...minutes),
    maxMinutes: Math.max(...minutes),
    avgSignals: Math.round(avgSignals * 10) / 10,
    topCrowdLevel: topCrowd,
    topObstacles: topObs,
    accuracyScore,
    lastReportedAt: g[g.length - 1].createdAt.toISOString(),
  });
});

export default router;
