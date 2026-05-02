import { Router } from "express";
import { db, fraudReportsTable, propertiesTable, FRAUD_REASONS } from "@workspace/db";
import { eq, and, count, sql } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { z } from "zod/v4";

const router = Router();

const createSchema = z.object({
  reason: z.enum(FRAUD_REASONS),
  comment: z.string().max(500).optional(),
});

/* GET /api/properties/:id/fraud-reports/summary */
router.get("/properties/:id/fraud-reports/summary", async (req, res) => {
  const propertyId = parseInt(req.params.id, 10);
  if (isNaN(propertyId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const rows = await db
    .select({ reason: fraudReportsTable.reason, cnt: count() })
    .from(fraudReportsTable)
    .where(eq(fraudReportsTable.propertyId, propertyId))
    .groupBy(fraudReportsTable.reason);

  const total = rows.reduce((s, r) => s + Number(r.cnt), 0);
  const breakdown: Record<string, number> = {};
  for (const r of rows) breakdown[r.reason] = Number(r.cnt);

  res.json({ total, breakdown });
});

/* POST /api/properties/:id/fraud-reports */
router.post("/properties/:id/fraud-reports", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const propertyId = parseInt(req.params.id, 10);
  if (isNaN(propertyId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid body" }); return; }

  /* Check property exists */
  const [prop] = await db
    .select({ id: propertiesTable.id })
    .from(propertiesTable)
    .where(eq(propertiesTable.id, propertyId))
    .limit(1);
  if (!prop) { res.status(404).json({ error: "Property not found" }); return; }

  /* One report per user per property */
  const [existing] = await db
    .select({ id: fraudReportsTable.id })
    .from(fraudReportsTable)
    .where(and(
      eq(fraudReportsTable.propertyId, propertyId),
      eq(fraudReportsTable.userId, userId),
    ))
    .limit(1);

  if (existing) {
    res.status(400).json({ error: "already_reported", message: "You have already reported this listing." });
    return;
  }

  await db.insert(fraudReportsTable).values({
    propertyId,
    userId,
    reason: parsed.data.reason,
    comment: parsed.data.comment ?? null,
  });

  /* Return updated total */
  const [{ total }] = await db
    .select({ total: count() })
    .from(fraudReportsTable)
    .where(eq(fraudReportsTable.propertyId, propertyId));

  res.status(201).json({ success: true, total: Number(total) });
});

export default router;
