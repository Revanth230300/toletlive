import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const FRAUD_REASONS = [
  "fake_photos",
  "property_unavailable",
  "bait_and_switch",
  "wrong_location",
  "fake_contact",
  "price_mismatch",
  "other",
] as const;

export type FraudReason = (typeof FRAUD_REASONS)[number];

export const fraudReportsTable = pgTable("fraud_reports", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull(),
  userId: text("user_id").notNull(),
  reason: text("reason").$type<FraudReason>().notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type FraudReport = typeof fraudReportsTable.$inferSelect;
export type InsertFraudReport = typeof fraudReportsTable.$inferInsert;
