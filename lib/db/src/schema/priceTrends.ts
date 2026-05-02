import { pgTable, serial, text, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const priceTrendsTable = pgTable("price_trends", {
  id: serial("id").primaryKey(),
  month: text("month").notNull(),
  city: text("city").notNull(),
  avgPricePerSqft: real("avg_price_per_sqft").notNull(),
  changePercent: real("change_percent").notNull().default(0),
});

export const insertPriceTrendSchema = createInsertSchema(priceTrendsTable).omit({ id: true });
export type InsertPriceTrend = z.infer<typeof insertPriceTrendSchema>;
export type PriceTrend = typeof priceTrendsTable.$inferSelect;
