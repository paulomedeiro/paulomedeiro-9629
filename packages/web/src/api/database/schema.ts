import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export * from "./auth-schema";

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  color: text("color").notNull().default("#e63946"),
});

export const manifestations = sqliteTable("manifestations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tiredOf: text("tired_of").notNull(),
  wantsChange: text("wants_change"),
  stateUf: text("state_uf"),
  // name/email opcionais, nunca expostos publicamente
  submitterName: text("submitter_name"),
  submitterEmail: text("submitter_email"),
  // IA
  status: text("status").notNull().default("pending"), // pending | approved | rejected | review
  categorySlug: text("category_slug"),
  aiSummary: text("ai_summary"),
  keywords: text("keywords"), // JSON array
  aiFlagged: integer("ai_flagged").notNull().default(0),
  aiFlagReason: text("ai_flag_reason"),
  // timestamps
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  processedAt: integer("processed_at", { mode: "timestamp" }),
});

export type Manifestation = typeof manifestations.$inferSelect;
export type NewManifestation = typeof manifestations.$inferInsert;
export type Category = typeof categories.$inferSelect;
