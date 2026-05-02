import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";

export const walkReportsTable = pgTable("walk_reports", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull(),
  userId: text("user_id").notNull(),
  destinationName: text("destination_name").notNull(),
  destinationKm: real("destination_km").notNull(),
  actualMinutes: integer("actual_minutes").notNull(),
  signals: integer("signals").notNull().default(0),
  crowdLevel: text("crowd_level").notNull().default("medium"),
  obstacles: text("obstacles").notNull().default("none"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type WalkReport = typeof walkReportsTable.$inferSelect;
export type InsertWalkReport = typeof walkReportsTable.$inferInsert;
