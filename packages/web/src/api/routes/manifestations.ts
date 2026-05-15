import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc, sql } from "drizzle-orm";
import { analyzeAndUpdate } from "../services/ai-analysis";
import { requireAuth, authMiddleware } from "../middleware/auth";
import { z } from "zod";

const submitSchema = z.object({
  tiredOf: z.string().min(10, "Mínimo 10 caracteres").max(2000),
  wantsChange: z.string().max(2000).optional(),
  stateUf: z.string().length(2).optional(),
  submitterName: z.string().max(100).optional(),
  submitterEmail: z.string().email().max(200).optional(),
  acceptedTerms: z.boolean().refine((v) => v === true, "Você deve aceitar os termos"),
});

export const manifestationsRoutes = new Hono()
  // PUBLIC: Submit
  .post("/", async (c) => {
    const body = await c.req.json();
    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: parsed.error.flatten().fieldErrors }, 400);
    }
    const { tiredOf, wantsChange, stateUf, submitterName, submitterEmail } = parsed.data;

    const [row] = await db
      .insert(schema.manifestations)
      .values({
        tiredOf,
        wantsChange: wantsChange || null,
        stateUf: stateUf?.toUpperCase() || null,
        submitterName: submitterName || null,
        submitterEmail: submitterEmail || null,
        status: "pending",
      })
      .returning();

    // Fire-and-forget AI analysis
    analyzeAndUpdate(row.id).catch((e) => console.error("AI job error:", e));

    return c.json({ success: true, id: row.id }, 201);
  })

  // PUBLIC: Feed (approved only, anonymized)
  .get("/feed", async (c) => {
    const items = await db
      .select({
        id: schema.manifestations.id,
        aiSummary: schema.manifestations.aiSummary,
        categorySlug: schema.manifestations.categorySlug,
        stateUf: schema.manifestations.stateUf,
        createdAt: schema.manifestations.createdAt,
      })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "approved"))
      .orderBy(desc(schema.manifestations.createdAt))
      .limit(20);

    return c.json({ items }, 200);
  })

  // ADMIN: List all with filters
  .use("/admin/*", authMiddleware)
  .get("/admin/list", requireAuth, async (c) => {
    const status = c.req.query("status");
    const query = db
      .select()
      .from(schema.manifestations)
      .orderBy(desc(schema.manifestations.createdAt))
      .limit(100);

    const items = status
      ? await db
          .select()
          .from(schema.manifestations)
          .where(eq(schema.manifestations.status, status))
          .orderBy(desc(schema.manifestations.createdAt))
          .limit(100)
      : await query;

    return c.json({ items }, 200);
  })

  // ADMIN: Update status
  .patch("/admin/:id", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    const { status } = await c.req.json();
    if (!["approved", "rejected", "review", "pending"].includes(status)) {
      return c.json({ error: "Invalid status" }, 400);
    }
    await db
      .update(schema.manifestations)
      .set({ status })
      .where(eq(schema.manifestations.id, id));
    return c.json({ success: true }, 200);
  })

  // ADMIN: Reprocess with AI
  .post("/admin/:id/reprocess", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    await db
      .update(schema.manifestations)
      .set({ status: "pending", processedAt: null })
      .where(eq(schema.manifestations.id, id));
    analyzeAndUpdate(id).catch((e) => console.error("Reprocess error:", e));
    return c.json({ success: true }, 200);
  });
