import { pgTable, serial, text, real, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  developerName: text("developer_name").notNull(),
  city: text("city").notNull(),
  locality: text("locality").notNull(),
  priceRange: text("price_range").notNull(),
  propertyTypes: text("property_types").array().notNull().default([]),
  imageUrl: text("image_url"),
  launchYear: integer("launch_year"),
  possession: text("possession").notNull(),
  rating: real("rating"),
  unitsTotal: integer("units_total"),
  verified: boolean("verified").notNull().default(false),
  description: text("description"),
  contactName: text("contact_name"),
  contactPhone: text("contact_phone"),
  postedBy: text("posted_by"),
  postedAt: timestamp("posted_at").notNull().defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projectsTable).omit({ id: true });
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projectsTable.$inferSelect;
