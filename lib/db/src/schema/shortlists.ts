import { pgTable, serial, text, integer, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const shortlistsTable = pgTable(
  "shortlists",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    propertyId: integer("property_id").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("shortlists_user_property_idx").on(table.userId, table.propertyId)],
);

export type Shortlist = typeof shortlistsTable.$inferSelect;
export const shortlistPropertyIdSchema = z.object({ propertyId: z.number().int() });
