import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

const HATE_WORDS = [
  "matar", "morte", "morra", "explodir", "bomba", "ameaça", "ameaço", "vou te", "vou matar",
  "nazista", "genocídio", "exterminar", "judeu lixo", "negro lixo", "favelado", "viado merda",
];
const PERSONAL_DATA_PATTERNS = [
  /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/, // CPF
  /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/, // CNPJ
  /\b[A-Z][a-z]+ [A-Z][a-z]+ [A-Z][a-z]+\b/, // Nome completo (3 palavras maiúsculas)
  /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i, // email
  /\(\d{2}\)\s?\d{4,5}-\d{4}/, // telefone
];

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  "corrupcao": ["corrupção", "corrupto", "desvio", "propina", "suborno", "nepotismo", "caixa dois", "lavagem"],
  "violencia": ["violência", "assalto", "roubo", "crime", "homicídio", "assassinato", "matar", "tiro", "bala"],
  "saude": ["saúde", "hospital", "médico", "ubs", "sus", "remédio", "medicamento", "fila", "ambulância"],
  "educacao": ["educação", "escola", "professor", "aluno", "ensino", "colégio", "universidade", "faculdade"],
  "saneamento": ["saneamento", "esgoto", "água", "enchente", "alagamento", "lixo", "lixão", "resíduo"],
  "burocracia": ["burocracia", "documentação", "cartório", "certidão", "processo", "lentidão", "fila"],
  "impostos": ["imposto", "tributo", "carga tributária", "irpf", "nota fiscal", "taxas", "multa"],
  "seguranca-publica": ["segurança", "polícia", "bandido", "tráfico", "milícia", "udi", "delegacia"],
  "abandono-urbano": ["buraco", "calçada", "rua", "iluminação", "praça", "parque", "manutenção", "abandono"],
  "crime-organizado": ["facção", "pcc", "cv", "tráfico", "organização criminosa", "extorsão"],
};

function localAnalysis(tiredOf: string, wantsChange: string) {
  const text = `${tiredOf} ${wantsChange || ""}`.toLowerCase();

  // Check for hate speech / threats
  for (const word of HATE_WORDS) {
    if (text.includes(word)) {
      return {
        status: "rejected" as const,
        aiSummary: null,
        categorySlug: "outros",
        keywords: [],
        aiFlagged: 1,
        aiFlagReason: "Conteúdo com linguagem de ódio ou ameaça detectado automaticamente.",
      };
    }
  }

  // Check for personal data
  for (const pattern of PERSONAL_DATA_PATTERNS) {
    if (pattern.test(text)) {
      return {
        status: "review" as const,
        aiSummary: tiredOf.slice(0, 120) + (tiredOf.length > 120 ? "…" : ""),
        categorySlug: "outros",
        keywords: [],
        aiFlagged: 1,
        aiFlagReason: "Possível dado pessoal detectado — enviado para revisão manual.",
      };
    }
  }

  // Named accusations (e.g. "Fulano de Tal fez...") — rough heuristic
  const namedAccusation = /[A-Z][a-záéíóúãõ]+\s[A-Z][a-záéíóúãõ]+\s(fez|roubou|desviou|fraudou|matou|agrediu)/;
  if (namedAccusation.test(`${tiredOf} ${wantsChange || ""}`)) {
    return {
      status: "review" as const,
      aiSummary: tiredOf.slice(0, 120) + (tiredOf.length > 120 ? "…" : ""),
      categorySlug: "outros",
      keywords: [],
      aiFlagged: 1,
      aiFlagReason: "Possível acusação nominal detectada — enviado para revisão manual.",
    };
  }

  // Categorize by keywords
  let bestCategory = "outros";
  let bestScore = 0;
  const foundKeywords: string[] = [];

  for (const [slug, words] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const word of words) {
      if (text.includes(word)) {
        score++;
        if (!foundKeywords.includes(word) && foundKeywords.length < 5) {
          foundKeywords.push(word);
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = slug;
    }
  }

  // Build summary from first ~120 chars, sanitized
  const summary = tiredOf
    .replace(/[A-Z][a-záéíóúãõ]+\s[A-Z][a-záéíóúãõ]+/g, "[pessoa]") // remove names
    .slice(0, 150)
    .trim();

  return {
    status: "review" as const, // fallback goes to review for manual moderation
    aiSummary: summary + (tiredOf.length > 150 ? "…" : ""),
    categorySlug: bestCategory,
    keywords: foundKeywords,
    aiFlagged: 0,
    aiFlagReason: null,
  };
}

async function aiAnalysis(tiredOf: string, wantsChange: string) {
  const { createGateway, generateText } = await import("ai");

  const gateway = createGateway({
    baseURL: process.env.AI_GATEWAY_BASE_URL,
    apiKey: process.env.AI_GATEWAY_API_KEY,
  });

  const prompt = `Você é um moderador de uma plataforma cívica brasileira apartidária.
Analise a seguinte manifestação de um cidadão e retorne um JSON com:
- "summary": string — resumo anonimizado em português, máximo 150 caracteres. NUNCA inclua nomes de pessoas, CPF, e-mail, endereço, ou dados identificáveis. Foque no tema e sentimento geral.
- "category": um dos slugs: corrupcao | violencia | saude | educacao | saneamento | burocracia | impostos | seguranca-publica | abandono-urbano | crime-organizado | outros
- "keywords": array de até 5 palavras-chave temáticas (sem nomes próprios)
- "status": "approved" | "review" | "rejected"
  - "rejected": ameaças, discurso de ódio, conteúdo ilegal, ofensas de cunho racial/sexual
  - "review": acusações com nomes próprios, dados pessoais detectados, conteúdo ambíguo
  - "approved": críticas legítimas a sistemas, instituições ou situações genéricas
- "flag_reason": string ou null — motivo se status for review ou rejected

MANIFESTAÇÃO:
Cansou de: ${tiredOf}
${wantsChange ? `Quer que mude: ${wantsChange}` : ""}

Responda APENAS com JSON válido, sem markdown.`;

  const { text } = await generateText({
    model: gateway("openai/gpt-5.4-mini"),
    prompt,
    maxTokens: 400,
  });

  const json = JSON.parse(text.trim());
  return {
    status: json.status as "approved" | "review" | "rejected",
    aiSummary: json.summary as string,
    categorySlug: json.category as string,
    keywords: Array.isArray(json.keywords) ? json.keywords : [],
    aiFlagged: json.status !== "approved" ? 1 : 0,
    aiFlagReason: json.flag_reason || null,
  };
}

export async function analyzeAndUpdate(manifestationId: number) {
  const [row] = await db
    .select()
    .from(schema.manifestations)
    .where(eq(schema.manifestations.id, manifestationId));

  if (!row) return;

  let result;
  const hasGateway = !!(process.env.AI_GATEWAY_BASE_URL && process.env.AI_GATEWAY_API_KEY);

  try {
    if (hasGateway) {
      result = await aiAnalysis(row.tiredOf, row.wantsChange || "");
    } else {
      result = localAnalysis(row.tiredOf, row.wantsChange || "");
    }
  } catch (err) {
    console.error("AI analysis failed, falling back to local:", err);
    result = localAnalysis(row.tiredOf, row.wantsChange || "");
  }

  await db
    .update(schema.manifestations)
    .set({
      status: result.status,
      aiSummary: result.aiSummary,
      categorySlug: result.categorySlug,
      keywords: JSON.stringify(result.keywords),
      aiFlagged: result.aiFlagged,
      aiFlagReason: result.aiFlagReason,
      processedAt: new Date(),
    })
    .where(eq(schema.manifestations.id, manifestationId));
}
