import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, sql, desc } from "drizzle-orm";

export const statsRoutes = new Hono()
  // Overall stats
  .get("/", async (c) => {
    const [totals] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "approved"));

    const byCategory = await db
      .select({
        category: schema.manifestations.categorySlug,
        count: sql<number>`count(*)`,
      })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "approved"))
      .groupBy(schema.manifestations.categorySlug)
      .orderBy(desc(sql`count(*)`));

    const byState = await db
      .select({
        uf: schema.manifestations.stateUf,
        count: sql<number>`count(*)`,
      })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "approved"))
      .groupBy(schema.manifestations.stateUf)
      .orderBy(desc(sql`count(*)`));

    return c.json(
      {
        total: totals?.count ?? 0,
        byCategory,
        byState,
      },
      200
    );
  })

  // Word cloud data
  .get("/wordcloud", async (c) => {
    const rows = await db
      .select({ keywords: schema.manifestations.keywords })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "approved"));

    const freq: Record<string, number> = {};
    for (const row of rows) {
      if (!row.keywords) continue;
      try {
        const words: string[] = JSON.parse(row.keywords);
        for (const w of words) {
          const key = w.toLowerCase().trim();
          if (key) freq[key] = (freq[key] ?? 0) + 1;
        }
      } catch {}
    }

    const cloud = Object.entries(freq)
      .map(([text, value]) => ({ text, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 60);

    return c.json({ cloud }, 200);
  })

  // Map data (by UF)
  .get("/map", async (c) => {
    const rows = await db
      .select({
        uf: schema.manifestations.stateUf,
        count: sql<number>`count(*)`,
      })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "approved"))
      .groupBy(schema.manifestations.stateUf);

    const map: Record<string, number> = {};
    for (const row of rows) {
      if (row.uf) map[row.uf] = row.count;
    }
    return c.json({ map }, 200);
  })

  // Admin stats (all statuses)
  .get("/admin", async (c) => {
    const [total] = await db.select({ count: sql<number>`count(*)` }).from(schema.manifestations);
    const [pending] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "pending"));
    const [approved] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "approved"));
    const [rejected] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "rejected"));
    const [review] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.manifestations)
      .where(eq(schema.manifestations.status, "review"));

    return c.json(
      {
        total: total?.count ?? 0,
        pending: pending?.count ?? 0,
        approved: approved?.count ?? 0,
        rejected: rejected?.count ?? 0,
        review: review?.count ?? 0,
      },
      200
    );
  });
