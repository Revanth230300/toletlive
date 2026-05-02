import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { verificationsTable, propertiesTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";

const router = Router();

/* ── Haversine distance in metres ── */
function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const dphi = ((lat2 - lat1) * Math.PI) / 180;
  const dlambda = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dphi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dlambda / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/* ── Score calculation ── */
function calcScore(photos: VerificationPhotoInput[], targetLat: number, targetLong: number): { score: number; badge: string } {
  if (photos.length === 0) return { score: 0, badge: "attempted" };

  let score = 10; // base for having at least one photo

  const validPhotos = photos.filter((p) => {
    const dist = haversineMeters(p.lat, p.long, targetLat, targetLong);
    return dist <= 100;
  });

  // Up to 5 valid photos, 12 pts each
  score += Math.min(validPhotos.length, 5) * 12;

  // All photos within 50m bonus
  const allWithin50 = photos.every((p) => haversineMeters(p.lat, p.long, targetLat, targetLong) <= 50);
  if (allWithin50 && photos.length >= 2) score += 10;

  // GPS accuracy bonus (average)
  const avgAccuracy = photos.reduce((s, p) => s + p.accuracy, 0) / photos.length;
  if (avgAccuracy < 10) score += 15;
  else if (avgAccuracy < 25) score += 10;
  else if (avgAccuracy < 50) score += 5;

  const capped = Math.min(score, 100);

  let badge: string;
  if (capped >= 80) badge = "fully-verified";
  else if (capped >= 60) badge = "geo-verified";
  else if (capped >= 40) badge = "partially-verified";
  else badge = "attempted";

  return { score: capped, badge };
}

const VerificationPhotoSchema = z.object({
  objectPath: z.string(),
  url: z.string().optional(),
  lat: z.number(),
  long: z.number(),
  accuracy: z.number(),
  distanceMeters: z.number(),
  timestamp: z.string(),
  captureIndex: z.number().int(),
});

type VerificationPhotoInput = z.infer<typeof VerificationPhotoSchema>;

const CreateVerificationBodySchema = z.object({
  targetLat: z.number(),
  targetLong: z.number(),
  photos: z.array(VerificationPhotoSchema).min(1).max(8),
});

/* ── POST /properties/:id/verifications ── */
router.post("/properties/:id/verifications", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const propertyId = parseInt(req.params.id, 10);
  if (isNaN(propertyId)) {
    return res.status(400).json({ error: "Invalid property id" });
  }

  const parsed = CreateVerificationBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });
  }

  const { targetLat, targetLong, photos } = parsed.data;

  try {
    const [property] = await db.select({ id: propertiesTable.id }).from(propertiesTable).where(eq(propertiesTable.id, propertyId));
    if (!property) {
      return res.status(404).json({ error: "Property not found" });
    }

    const { score, badge } = calcScore(photos, targetLat, targetLong);

    const distances = photos.map((p) => haversineMeters(p.lat, p.long, targetLat, targetLong));
    const minDistanceMeters = Math.min(...distances);
    const avgAccuracyMeters = photos.reduce((s, p) => s + p.accuracy, 0) / photos.length;

    const [verification] = await db
      .insert(verificationsTable)
      .values({
        propertyId,
        userId,
        targetLat,
        targetLong,
        photos: photos as unknown as object[],
        photoCount: photos.length,
        minDistanceMeters,
        avgAccuracyMeters,
        score,
        badge,
        status: "completed",
        completedAt: new Date(),
      })
      .returning();

    // Mark property as verified if score is good enough
    if (score >= 60) {
      await db.update(propertiesTable).set({ verified: true }).where(eq(propertiesTable.id, propertyId));
    }

    return res.status(201).json(verification);
  } catch (err) {
    req.log.error({ err }, "Failed to create verification");
    return res.status(500).json({ error: "Internal server error" });
  }
});

/* ── GET /properties/:id/verification ── */
router.get("/properties/:id/verification", async (req, res) => {
  const propertyId = parseInt(req.params.id, 10);
  if (isNaN(propertyId)) {
    return res.status(400).json({ error: "Invalid property id" });
  }

  try {
    const [verification] = await db
      .select()
      .from(verificationsTable)
      .where(and(eq(verificationsTable.propertyId, propertyId), eq(verificationsTable.status, "completed")))
      .orderBy(desc(verificationsTable.score))
      .limit(1);

    if (!verification) {
      return res.status(404).json({ error: "No verification found" });
    }

    return res.json(verification);
  } catch (err) {
    req.log.error({ err }, "Failed to get verification" );
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
