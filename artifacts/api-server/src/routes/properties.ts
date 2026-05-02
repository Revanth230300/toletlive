import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { propertiesTable, enquiriesTable } from "@workspace/db";
import { ListPropertiesQueryParams, CreatePropertyBody, GetPropertyParams, CreateEnquiryBody } from "@workspace/api-zod";
import { eq, and, gte, lte, sql, desc } from "drizzle-orm";

const router = Router();

router.get("/properties/summary", async (req, res) => {
  try {
    const allProps = await db.select().from(propertiesTable);
    const totalProperties = allProps.length;
    const totalForSale = allProps.filter((p) => !p.forRent).length;
    const totalForRent = allProps.filter((p) => p.forRent).length;
    const verifiedCount = allProps.filter((p) => p.verified).length;
    const cities = new Set(allProps.map((p) => p.city));
    const citiesCount = cities.size;
    const avgPrice = totalProperties > 0 ? allProps.reduce((sum, p) => sum + p.price, 0) / totalProperties : 0;
    return res.json({ totalProperties, totalForSale, totalForRent, verifiedCount, citiesCount, avgPrice });
  } catch (err) {
    req.log.error({ err }, "Failed to get property summary");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/properties/mine", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const properties = await db
      .select()
      .from(propertiesTable)
      .where(eq(propertiesTable.postedBy, userId));
    return res.json({ properties, total: properties.length });
  } catch (err) {
    req.log.error({ err }, "Failed to get my listings");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/properties", async (req, res) => {
  try {
    // zod.coerce.boolean() treats the string "false" as true (Boolean("false") === true).
    // Pre-convert string booleans to real booleans before Zod parses them.
    const rawQuery = { ...req.query };
    for (const field of ["forRent", "verified"] as const) {
      if (rawQuery[field] === "true") (rawQuery as Record<string, unknown>)[field] = true;
      else if (rawQuery[field] === "false") (rawQuery as Record<string, unknown>)[field] = false;
    }
    const parsed = ListPropertiesQueryParams.safeParse(rawQuery);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid query params" });
    }
    const { city, type, bhk, minPrice, maxPrice, verified, forRent, page = 1, limit = 12 } = parsed.data;

    const conditions = [];
    if (city) conditions.push(eq(propertiesTable.city, city));
    if (type) conditions.push(eq(propertiesTable.propertyType, type));
    if (bhk) conditions.push(eq(propertiesTable.bhk, bhk));
    if (minPrice !== undefined) conditions.push(gte(propertiesTable.price, minPrice));
    if (maxPrice !== undefined) conditions.push(lte(propertiesTable.price, maxPrice));
    if (verified !== undefined) conditions.push(eq(propertiesTable.verified, verified));
    if (forRent !== undefined) conditions.push(eq(propertiesTable.forRent, forRent));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const allMatchingProps = await db.select().from(propertiesTable).where(whereClause);
    const total = allMatchingProps.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const properties = allMatchingProps.slice(offset, offset + limit);

    return res.json({ properties, total, page, limit, totalPages });
  } catch (err) {
    req.log.error({ err }, "Failed to list properties");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/properties/:id", async (req, res) => {
  try {
    const parsed = GetPropertyParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid property id" });
    }
    const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, parsed.data.id));
    if (!property) {
      return res.status(404).json({ error: "Property not found" });
    }
    // Increment view count asynchronously
    db.update(propertiesTable)
      .set({ viewCount: sql`${propertiesTable.viewCount} + 1` })
      .where(eq(propertiesTable.id, parsed.data.id))
      .catch(() => {});
    return res.json({ ...property, viewCount: property.viewCount + 1 });
  } catch (err) {
    req.log.error({ err }, "Failed to get property");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/properties/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const [existing] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
    if (!existing) return res.status(404).json({ error: "Not found" });
    if (existing.postedBy !== userId) return res.status(403).json({ error: "Forbidden" });

    await db.delete(propertiesTable).where(eq(propertiesTable.id, id));
    return res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete property");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/properties/:id/edit", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const [existing] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
    if (!existing) return res.status(404).json({ error: "Not found" });
    if (existing.postedBy !== userId) return res.status(403).json({ error: "Forbidden" });

    const body = req.body as Record<string, unknown>;
    const allowed = ["title","description","price","bhk","area","city","locality","address",
      "propertyType","amenities","forRent","furnishing","contactName","contactPhone","images","pricePerSqft"];
    const updates: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body && body[key] !== undefined) updates[key] = body[key];
    }
    if (typeof updates.price === "number" && typeof updates.area === "number") {
      updates.pricePerSqft = updates.price / updates.area;
    }

    const [updated] = await db
      .update(propertiesTable)
      .set(updates as any)
      .where(eq(propertiesTable.id, id))
      .returning();
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Failed to update property");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/properties/:id/status", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const { active } = req.body as { active: boolean };
    if (typeof active !== "boolean") return res.status(400).json({ error: "active must be a boolean" });

    const [existing] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
    if (!existing) return res.status(404).json({ error: "Not found" });
    if (existing.postedBy !== userId) return res.status(403).json({ error: "Forbidden" });

    const [updated] = await db
      .update(propertiesTable)
      .set({ active })
      .where(eq(propertiesTable.id, id))
      .returning();
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Failed to update property status");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/properties/:id/enquiries", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const [property] = await db.select({ id: propertiesTable.id }).from(propertiesTable).where(eq(propertiesTable.id, id));
    if (!property) return res.status(404).json({ error: "Property not found" });

    const parsed = CreateEnquiryBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request body", details: parsed.error });

    const [enquiry] = await db.insert(enquiriesTable).values({
      propertyId: id,
      name: parsed.data.name,
      phone: parsed.data.phone,
      message: parsed.data.message,
    }).returning();
    return res.status(201).json(enquiry);
  } catch (err) {
    req.log.error({ err }, "Failed to create enquiry");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/properties/:id/enquiries", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const [property] = await db.select({ id: propertiesTable.id, postedBy: propertiesTable.postedBy }).from(propertiesTable).where(eq(propertiesTable.id, id));
    if (!property) return res.status(404).json({ error: "Property not found" });
    if (property.postedBy !== userId) return res.status(403).json({ error: "Forbidden" });

    const enquiries = await db.select().from(enquiriesTable).where(eq(enquiriesTable.propertyId, id)).orderBy(desc(enquiriesTable.createdAt));
    return res.json({ enquiries, total: enquiries.length });
  } catch (err) {
    req.log.error({ err }, "Failed to get enquiries");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/properties", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const parsed = CreatePropertyBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request body", details: parsed.error });
    }
    const data = parsed.data;
    const [property] = await db.insert(propertiesTable).values({
      title: data.title,
      description: data.description,
      price: data.price,
      bhk: data.bhk,
      area: data.area,
      city: data.city,
      locality: data.locality,
      address: data.address,
      propertyType: data.propertyType,
      amenities: data.amenities ?? [],
      forRent: data.forRent,
      furnishing: data.furnishing,
      contactName: data.contactName,
      contactPhone: data.contactPhone,
      images: data.images ?? [],
      verified: false,
      pricePerSqft: data.price / data.area,
      postedBy: userId ?? null,
    }).returning();
    return res.status(201).json(property);
  } catch (err) {
    req.log.error({ err }, "Failed to create property");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
