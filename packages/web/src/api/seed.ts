import { db } from "./database";
import * as schema from "./database/schema";

const CATEGORIES = [
  { name: "Corrupção", slug: "corrupcao", color: "#e63946" },
  { name: "Violência", slug: "violencia", color: "#f4a261" },
  { name: "Saúde", slug: "saude", color: "#2a9d8f" },
  { name: "Educação", slug: "educacao", color: "#457b9d" },
  { name: "Saneamento", slug: "saneamento", color: "#1d8aaa" },
  { name: "Burocracia", slug: "burocracia", color: "#8338ec" },
  { name: "Impostos", slug: "impostos", color: "#fb8500" },
  { name: "Segurança Pública", slug: "seguranca-publica", color: "#d62828" },
  { name: "Abandono Urbano", slug: "abandono-urbano", color: "#6d6875" },
  { name: "Crime Organizado", slug: "crime-organizado", color: "#c77dff" },
  { name: "Outros", slug: "outros", color: "#adb5bd" },
];

async function seed() {
  for (const cat of CATEGORIES) {
    try {
      await db.insert(schema.categories).values(cat).onConflictDoNothing();
    } catch {}
  }
  console.log("Categories seeded.");
}

seed().catch(console.error);
