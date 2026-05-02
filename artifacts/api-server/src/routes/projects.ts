import { Router } from "express";
import { db } from "@workspace/db";
import { projectsTable } from "@workspace/db";

const router = Router();

router.get("/projects/trending", async (req, res) => {
  try {
    const projects = await db.select().from(projectsTable);
    return res.json(projects);
  } catch (err) {
    req.log.error({ err }, "Failed to list trending projects");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
