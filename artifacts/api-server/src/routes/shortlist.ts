import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, shortlistsTable, propertiesTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";

const router = Router();

router.get("/shortlist", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const rows = await db
    .select({ propertyId: shortlistsTable.propertyId })
    .from(shortlistsTable)
    .where(eq(shortlistsTable.userId, userId));
  res.json({ propertyIds: rows.map((r) => r.propertyId) });
});

router.get("/shortlist/properties", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const rows = await db
    .select({ propertyId: shortlistsTable.propertyId })
    .from(shortlistsTable)
    .where(eq(shortlistsTable.userId, userId));

  if (rows.length === 0) {
    res.json([]);
    return;
  }

  const ids = rows.map((r) => r.propertyId);
  const properties = await db
    .select()
    .from(propertiesTable)
    .where(inArray(propertiesTable.id, ids));

  res.json(properties);
});

router.post("/shortlist/:id", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const propertyId = parseInt(req.params.id, 10);
  if (isNaN(propertyId)) {
    res.status(400).json({ error: "Invalid property id" });
    return;
  }

  const existing = await db
    .select({ id: shortlistsTable.id })
    .from(shortlistsTable)
    .where(and(eq(shortlistsTable.userId, userId), eq(shortlistsTable.propertyId, propertyId)))
    .limit(1);

  if (existing.length > 0) {
    await db
      .delete(shortlistsTable)
      .where(and(eq(shortlistsTable.userId, userId), eq(shortlistsTable.propertyId, propertyId)));
    res.json({ shortlisted: false, propertyId });
  } else {
    await db.insert(shortlistsTable).values({ userId, propertyId });
    res.json({ shortlisted: true, propertyId });
  }
});

export default router;
