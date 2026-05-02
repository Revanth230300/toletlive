import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { subscriptionsTable, UpsertSubscriptionBody, SUBSCRIPTION_PLANS } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/subscriptions/mine", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const [existing] = await db
      .select()
      .from(subscriptionsTable)
      .where(eq(subscriptionsTable.userId, userId));

    if (!existing) {
      return res.json({
        id: null,
        userId,
        plan: "free",
        status: "active",
        startedAt: new Date().toISOString(),
        expiresAt: null,
        createdAt: new Date().toISOString(),
      });
    }
    return res.json({
      ...existing,
      startedAt: existing.startedAt.toISOString(),
      expiresAt: existing.expiresAt?.toISOString() ?? null,
      createdAt: existing.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get subscription");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/subscriptions", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const parsed = UpsertSubscriptionBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request body" });
    }
    const { plan } = parsed.data;

    const expiresAt =
      plan === "free"
        ? null
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const [existing] = await db
      .select()
      .from(subscriptionsTable)
      .where(eq(subscriptionsTable.userId, userId));

    let result;
    if (existing) {
      [result] = await db
        .update(subscriptionsTable)
        .set({ plan, status: "active", startedAt: new Date(), expiresAt })
        .where(eq(subscriptionsTable.userId, userId))
        .returning();
    } else {
      [result] = await db
        .insert(subscriptionsTable)
        .values({ userId, plan, status: "active", startedAt: new Date(), expiresAt })
        .returning();
    }

    return res.status(201).json({
      ...result,
      startedAt: result.startedAt.toISOString(),
      expiresAt: result.expiresAt?.toISOString() ?? null,
      createdAt: result.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to upsert subscription");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/subscriptions/mine", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    await db
      .update(subscriptionsTable)
      .set({ status: "cancelled" })
      .where(eq(subscriptionsTable.userId, userId));
    return res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to cancel subscription");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
