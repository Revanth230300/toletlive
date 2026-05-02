import { Router } from "express";
import { db } from "@workspace/db";
import { citiesTable } from "@workspace/db";

const router = Router();

router.get("/cities", async (req, res) => {
  try {
    const cities = await db.select().from(citiesTable);
    return res.json(cities);
  } catch (err) {
    req.log.error({ err }, "Failed to list cities");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
