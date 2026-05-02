import { pgTable, serial, text, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const developersTable = pgTable("developers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  yearsActive: integer("years_active").notNull().default(0),
  projectsCompleted: integer("projects_completed").notNull().default(0),
  cities: text("cities").array().notNull().default([]),
  rating: real("rating").notNull().default(0),
});

export const insertDeveloperSchema = createInsertSchema(developersTable).omit({ id: true });
export type InsertDeveloper = z.infer<typeof insertDeveloperSchema>;
export type Developer = typeof developersTable.$inferSelect;
