import { Router } from "express";
import { db } from "@workspace/db";
import { propertiesTable as properties } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { GetAiRecommendationsBody } from "@workspace/api-zod";
import { and, eq, gte, lte, sql } from "drizzle-orm";

const router = Router();

router.post("/ai/recommend", async (req, res) => {
  const parsed = GetAiRecommendationsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
    return;
  }

  const { city, forRent, budget, bhk, lifestyle = [] } = parsed.data;

  const filters = [eq(properties.active, true)];
  if (city) filters.push(eq(properties.city, city));
  if (typeof forRent === "boolean") filters.push(eq(properties.forRent, forRent));
  if (budget) filters.push(lte(properties.price, budget));
  if (bhk) filters.push(eq(properties.bhk, bhk));

  const candidates = await db
    .select({
      id: properties.id,
      title: properties.title,
      city: properties.city,
      locality: properties.locality,
      propertyType: properties.propertyType,
      bhk: properties.bhk,
      price: properties.price,
      area: properties.area,
      forRent: properties.forRent,
      furnishing: properties.furnishing,
      amenities: properties.amenities,
      verified: properties.verified,
      description: properties.description,
    })
    .from(properties)
    .where(and(...filters))
    .orderBy(sql`RANDOM()`)
    .limit(20);

  if (candidates.length === 0) {
    res.json({
      recommendations: [],
      summary: "No properties found matching your criteria. Try broadening your search filters.",
    });
    return;
  }

  const userPrefsText = [
    city ? `City: ${city}` : null,
    typeof forRent === "boolean" ? `Looking to: ${forRent ? "Rent" : "Buy"}` : null,
    budget ? `Budget: ₹${budget.toLocaleString("en-IN")}` : null,
    bhk ? `BHK preference: ${bhk}` : null,
    lifestyle.length > 0 ? `Lifestyle preferences: ${lifestyle.join(", ")}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const propertyListText = candidates
    .map(
      (p, i) =>
        `[${i + 1}] ID:${p.id} | ${p.title} | ${p.bhk} | ${p.propertyType} | ${p.city}, ${p.locality} | ₹${p.price?.toLocaleString("en-IN")} | ${p.area} sqft | ${p.forRent ? "Rent" : "Sale"} | Furnishing: ${p.furnishing ?? "N/A"} | Amenities: ${(p.amenities ?? []).slice(0, 4).join(", ")} | Verified: ${p.verified}`
    )
    .join("\n");

  const systemPrompt = `You are an expert Indian real estate advisor helping buyers and renters find their perfect home. You understand the Indian property market deeply — localities, property types, pricing, amenities, and lifestyle fit.

Your task: Given user preferences and a list of property listings, select the TOP 5 most suitable properties and explain why each is a great match. Be specific, warm, and genuinely helpful. Write in a style that feels like a knowledgeable friend guiding them.

IMPORTANT: Return ONLY valid JSON matching this exact schema:
{
  "recommendations": [
    {
      "propertyId": <number>,
      "matchScore": <0-100>,
      "headline": "<one punchy line about why this fits>",
      "whyItFits": "<2-3 sentences: specific reasons this property matches their needs, mention actual details from the listing>"
    }
  ],
  "summary": "<2-3 sentences: a warm, helpful overview of what you found for them>"
}

Order by matchScore descending. Only include properties from the provided list. Return exactly 5 recommendations (or fewer if fewer candidates exist).`;

  const userMessage = `User Preferences:\n${userPrefsText || "No specific preferences provided — recommend the best overall picks."}\n\nAvailable Properties:\n${propertyListText}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 2048,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  let parsed2: { recommendations?: unknown[]; summary?: string };
  try {
    parsed2 = JSON.parse(raw);
  } catch {
    req.log.error({ raw }, "Failed to parse OpenAI JSON response");
    res.status(500).json({ error: "AI returned an invalid response. Please try again." });
    return;
  }

  res.json({
    recommendations: parsed2.recommendations ?? [],
    summary: parsed2.summary ?? "Here are your personalised property recommendations.",
  });
});

export default router;
