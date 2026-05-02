import { pgTable, serial, text, real, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const verificationsTable = pgTable("verifications", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull(),
  userId: text("user_id").notNull(),
  targetLat: real("target_lat").notNull(),
  targetLong: real("target_long").notNull(),
  photos: jsonb("photos").notNull().default([]),
  photoCount: integer("photo_count").notNull().default(0),
  minDistanceMeters: real("min_distance_meters"),
  avgAccuracyMeters: real("avg_accuracy_meters"),
  score: integer("score").notNull().default(0),
  badge: text("badge"),
  status: text("status").notNull().default("pending"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertVerificationSchema = createInsertSchema(verificationsTable).omit({ id: true, createdAt: true });
export type InsertVerification = z.infer<typeof insertVerificationSchema>;
export type Verification = typeof verificationsTable.$inferSelect;
