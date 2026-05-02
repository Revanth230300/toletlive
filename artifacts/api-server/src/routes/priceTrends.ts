import { Router } from "express";
import { db } from "@workspace/db";
import { priceTrendsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetPriceTrendsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/price-trends", async (req, res) => {
  try {
    const parsed = GetPriceTrendsQueryParams.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid query params" });
    }
    const { city } = parsed.data;
    const rows = city
      ? await db.select().from(priceTrendsTable).where(eq(priceTrendsTable.city, city))
      : await db.select().from(priceTrendsTable);
    return res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Failed to get price trends");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
