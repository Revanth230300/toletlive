import { Router } from "express";
import { db } from "@workspace/db";
import { developersTable } from "@workspace/db";

const router = Router();

router.get("/developers/featured", async (req, res) => {
  try {
    const developers = await db.select().from(developersTable);
    return res.json(developers);
  } catch (err) {
    req.log.error({ err }, "Failed to list featured developers");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
