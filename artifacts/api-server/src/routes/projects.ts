import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, projectsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const createProjectSchema = z.object({
  name: z.string().min(3),
  developerName: z.string().min(2),
  city: z.string().min(1),
  locality: z.string().min(2),
  priceRange: z.string().min(1),
  propertyTypes: z.array(z.string()).min(1),
  imageUrl: z.string().url().optional(),
  launchYear: z.number().int().min(2000).max(2035).optional(),
  possession: z.string().min(1),
  unitsTotal: z.number().int().positive().optional(),
  description: z.string().optional(),
  contactName: z.string().min(2),
  contactPhone: z.string().min(10),
});

/* GET /projects — list all, optional city filter */
router.get("/projects", async (req, res) => {
  try {
    const city = req.query.city as string | undefined;
    let query = db.select().from(projectsTable).orderBy(desc(projectsTable.postedAt));
    const projects = await (city
      ? db.select().from(projectsTable).where(eq(projectsTable.city, city)).orderBy(desc(projectsTable.postedAt))
      : db.select().from(projectsTable).orderBy(desc(projectsTable.postedAt)));
    return res.json(projects);
  } catch (err) {
    req.log.error({ err }, "Failed to list projects");
    return res.status(500).json({ error: "Internal server error" });
  }
});

/* GET /projects/mine — auth required */
router.get("/projects/mine", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  try {
    const projects = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.postedBy, userId))
      .orderBy(desc(projectsTable.postedAt));
    return res.json(projects);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch my projects");
    return res.status(500).json({ error: "Internal server error" });
  }
});

/* GET /projects/trending */
router.get("/projects/trending", async (req, res) => {
  try {
    const projects = await db.select().from(projectsTable).orderBy(desc(projectsTable.postedAt));
    return res.json(projects);
  } catch (err) {
    req.log.error({ err }, "Failed to list trending projects");
    return res.status(500).json({ error: "Internal server error" });
  }
});

/* POST /projects — auth required */
router.post("/projects", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = createProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
  }

  const data = parsed.data;
  try {
    const [project] = await db
      .insert(projectsTable)
      .values({
        name: data.name,
        developerName: data.developerName,
        city: data.city,
        locality: data.locality,
        priceRange: data.priceRange,
        propertyTypes: data.propertyTypes,
        imageUrl: data.imageUrl,
        launchYear: data.launchYear,
        possession: data.possession,
        unitsTotal: data.unitsTotal,
        description: data.description,
        contactName: data.contactName,
        contactPhone: data.contactPhone,
        postedBy: userId,
        verified: false,
      })
      .returning();
    return res.status(201).json(project);
  } catch (err) {
    req.log.error({ err }, "Failed to create project");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
