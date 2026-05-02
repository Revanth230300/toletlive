import { pgTable, serial, text, boolean, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  price: real("price").notNull(),
  pricePerSqft: real("price_per_sqft"),
  bhk: text("bhk").notNull(),
  area: real("area").notNull(),
  city: text("city").notNull(),
  locality: text("locality").notNull(),
  address: text("address"),
  propertyType: text("property_type").notNull(),
  images: text("images").array().notNull().default([]),
  amenities: text("amenities").array().notNull().default([]),
  verified: boolean("verified").notNull().default(false),
  forRent: boolean("for_rent").notNull().default(false),
  furnishing: text("furnishing"),
  floor: integer("floor"),
  totalFloors: integer("total_floors"),
  facing: text("facing"),
  contactName: text("contact_name"),
  contactPhone: text("contact_phone"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  postedAt: timestamp("posted_at").notNull().defaultNow(),
  postedBy: text("posted_by"),
  viewCount: integer("view_count").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({ id: true, postedAt: true });
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
