import { useQuery } from "@tanstack/react-query";
import { motion, useInView } from "motion/react";
import { useRef, useEffect, useState, lazy, Suspense } from "react";
import {
  AlertTriangle, Shield, Heart, BookOpen, Droplets, FileText,
  DollarSign, Siren, Building2, Skull, ChevronDown, ArrowRight,
  BarChart2, Users, Zap, Eye, Lock, CheckCircle2, XCircle,
  TrendingUp, Globe, MessageSquare
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from "recharts";
import ManifestationForm from "../components/ManifestationForm";

const BrazilMap = lazy(() => import("../components/BrazilMap"));
const WordCloud = lazy(() => import("../components/WordCloud"));

// Animated counter
function Counter({ target, duration = 2 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return <span ref={ref}>{count.toLocaleString("pt-BR")}</span>;
}

// Section wrapper with fade-up animation
function Section({ children, className = "", id = "" }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.section
      ref={ref}
      id={id}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

const CATEGORY_LABELS: Record<string, string> = {
  corrupcao: "Corrupção",
  violencia: "Violência",
  saude: "Saúde",
  educacao: "Educação",
  saneamento: "Saneamento",
  burocracia: "Burocracia",
  impostos: "Impostos",
  "seguranca-publica": "Segurança",
  "abandono-urbano": "Abandono Urbano",
  "crime-organizado": "Crime Org.",
  outros: "Outros",
};

const CATEGORY_COLORS: Record<string, string> = {
  corrupcao: "#e63946",
  violencia: "#f4a261",
  saude: "#2a9d8f",
  educacao: "#457b9d",
  saneamento: "#1d8aaa",
  burocracia: "#8338ec",
  impostos: "#fb8500",
  "seguranca-publica": "#d62828",
  "abandono-urbano": "#6d6875",
  "crime-organizado": "#c77dff",
  outros: "#adb5bd",
};

const PAIN_BLOCKS = [
  { icon: AlertTriangle, label: "Corrupção", color: "#e63946" },
  { icon: Siren, label: "Violência", color: "#f4a261" },
  { icon: Heart, label: "Saúde Pública", color: "#2a9d8f" },
  { icon: BookOpen, label: "Educação", color: "#457b9d" },
  { icon: Droplets, label: "Saneamento", color: "#1d8aaa" },
  { icon: FileText, label: "Burocracia", color: "#8338ec" },
  { icon: DollarSign, label: "Carga Tributária", color: "#fb8500" },
  { icon: Skull, label: "Crime Organizado", color: "#c77dff" },
  { icon: Building2, label: "Abandono Urbano", color: "#6d6875" },
  { icon: Shield, label: "Segurança", color: "#d62828" },
];

export default function LandingPage() {
  const statsQuery = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const res = await fetch("/api/stats");
      return res.json() as Promise<{ total: number; byCategory: { category: string; count: number }[]; byState: { uf: string; count: number }[] }>;
    },
    refetchInterval: 60000,
  });

  const feedQuery = useQuery({
    queryKey: ["feed"],
    queryFn: async () => {
      const res = await fetch("/api/manifestations/feed");
      return res.json() as Promise<{ items: { id: number; aiSummary: string; categorySlug: string; stateUf: string; createdAt: number }[] }>;
    },
    refetchInterval: 30000,
  });

  const wordCloudQuery = useQuery({
    queryKey: ["wordcloud"],
    queryFn: async () => {
      const res = await fetch("/api/stats/wordcloud");
      return res.json() as Promise<{ cloud: { text: string; value: number }[] }>;
    },
  });

  const mapQuery = useQuery({
    queryKey: ["map"],
    queryFn: async () => {
      const res = await fetch("/api/stats/map");
      return res.json() as Promise<{ map: Record<string, number> }>;
    },
  });

  const total = statsQuery.data?.total ?? 0;
  const byCategory = (statsQuery.data?.byCategory ?? []).map((c) => ({
    name: CATEGORY_LABELS[c.category] ?? c.category,
    value: c.count,
    color: CATEGORY_COLORS[c.category] ?? "#adb5bd",
    slug: c.category,
  }));
  const mapData = mapQuery.data?.map ?? {};
  const wordCloud = wordCloudQuery.data?.cloud ?? [];
  const feed = feedQuery.data?.items ?? [];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
      {/* 1. HERO */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 text-center noise overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-radial from-[#3d0007]/30 via-transparent to-transparent" style={{ background: "radial-gradient(ellipse at center top, rgba(61,0,7,0.4) 0%, transparent 60%)" }} />
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10 flex flex-col items-center gap-6 max-w-4xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#e63946]/40 bg-[#e63946]/10 text-[#e63946] text-xs font-semibold tracking-widest uppercase"
          >
            Movimento Cívico Apartidário
          </motion.div>

          <h1 className="text-6xl sm:text-7xl md:text-9xl font-black leading-none tracking-tight" style={{ fontFamily: "Sora, sans-serif" }}>
            <span className="text-white">Eu</span>
            <span className="text-[#e63946]"> cansei.</span>
          </h1>

          <p className="text-lg sm:text-xl text-[#adb5bd] max-w-2xl leading-relaxed">
            Um espaço para brasileiros registrarem do que cansaram.
            Corrupção, violência, má gestão, burocracia, abandono.
            <br />
            <strong className="text-white">Sua voz, anonimizada. Sua indignação, organizada.</strong>
          </p>

          {total > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex items-center gap-2 text-[#adb5bd] text-sm"
            >
              <TrendingUp size={16} className="text-[#e63946]" />
              <span><strong className="text-white text-lg font-bold"><Counter target={total} /></strong> manifestações registradas</span>
            </motion.div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mt-2">
            <a
              href="#manifeste"
              className="flex items-center gap-2 bg-[#e63946] hover:bg-[#c1121f] text-white font-bold px-8 py-4 rounded-full transition-colors text-base"
            >
              Registrar meu cansaço <ArrowRight size={18} />
            </a>
            <a
              href="#mapa"
              className="flex items-center gap-2 border border-[#333] hover:border-[#e63946] text-[#adb5bd] hover:text-white font-medium px-8 py-4 rounded-full transition-colors text-base"
            >
              Ver o mapa <Globe size={18} />
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <ChevronDown size={24} className="text-[#555] animate-bounce" />
        </motion.div>
      </section>

      {/* 2. BLOCOS DE DOR */}
      <Section className="px-4 py-20 max-w-6xl mx-auto" id="dores">
        <div className="text-center mb-12">
          <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-3">O que nos cansa</p>
          <h2 className="text-4xl sm:text-5xl font-bold" style={{ fontFamily: "Sora, sans-serif" }}>
            Problemas que persistem.<br />Promessas que não chegam.
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {PAIN_BLOCKS.map((block, i) => (
            <motion.div
              key={block.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              whileHover={{ scale: 1.04 }}
              className="flex flex-col items-center gap-3 p-4 rounded-2xl bg-[#111] border border-[#222] hover:border-[#333] text-center cursor-default transition-colors"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${block.color}15` }}>
                <block.icon size={24} style={{ color: block.color }} />
              </div>
              <span className="text-sm font-medium text-[#ccc]">{block.label}</span>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* 3. POR QUE EXISTIMOS */}
      <Section className="px-4 py-20 bg-[#111]" id="porque">
        <div className="max-w-4xl mx-auto">
          <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-6">Nossa razão</p>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl sm:text-5xl font-bold mb-6 leading-tight" style={{ fontFamily: "Sora, sans-serif" }}>
                Porque o cansaço coletivo precisa de um endereço.
              </h2>
              <p className="text-[#adb5bd] text-lg leading-relaxed mb-6">
                Nos cansamos de ver problemas que se repetem, de sentir que nossa insatisfação não vai a lugar nenhum.
                O #eucansei existe para transformar frustração dispersa em evidência organizada.
              </p>
              <p className="text-[#adb5bd] text-lg leading-relaxed">
                Não somos partido, não somos movimento ideológico. Somos um repositório de indignação legítima,
                tratada com integridade, privacidade e rigor.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Users, label: "Voz coletiva", desc: "Dados agregados revelam padrões invisíveis no individual." },
                { icon: Lock, label: "Privacidade total", desc: "Zero exposição de dados pessoais. Sempre." },
                { icon: Eye, label: "Transparência", desc: "Metodologia aberta. Resultados públicos." },
                { icon: Zap, label: "IA a serviço", desc: "Tecnologia para organizar, não para vigiar." },
              ].map((item) => (
                <div key={item.label} className="p-4 rounded-2xl bg-[#1a1a1a] border border-[#222]">
                  <item.icon size={20} className="text-[#e63946] mb-2" />
                  <p className="text-sm font-semibold mb-1">{item.label}</p>
                  <p className="text-xs text-[#6c757d] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* 4. MANIFESTO */}
      <Section className="px-4 py-24 relative overflow-hidden" id="manifesto">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "repeating-linear-gradient(45deg, #e63946 0, #e63946 1px, transparent 0, transparent 50%)", backgroundSize: "20px 20px" }} />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-8">Manifesto</p>
          <blockquote className="text-2xl sm:text-3xl font-bold leading-relaxed mb-8" style={{ fontFamily: "Sora, sans-serif" }}>
            "Cansei de pagar impostos altos e receber serviços precários.
            Cansei da corrupção que rouba o futuro dos brasileiros.
            Cansei da insegurança que virou rotina.
            Cansei da burocracia que paralisa o progresso.
            Cansei de ver a cidade abandonada enquanto o dinheiro público desaparece.
            <br /><br />
            <span className="text-[#e63946]">Chega de normalizar o que não é normal.</span>"
          </blockquote>
          <p className="text-[#adb5bd] text-base">
            Este é um manifesto coletivo, construído pelas manifestações de cidadãos brasileiros.
            Sem ideologia, sem partido, sem ódio. Apenas cansaço legítimo.
          </p>
        </div>
      </Section>

      {/* 5. FORMULÁRIO */}
      <Section className="px-4 py-20 bg-[#111]" id="manifeste">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-3">Sua vez</p>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: "Sora, sans-serif" }}>
              Eu cansei de…
            </h2>
            <p className="text-[#adb5bd]">
              Registre sua manifestação. Ela será anonimizada por IA antes de qualquer exibição pública.
            </p>
          </div>
          <div className="rounded-2xl bg-[#0a0a0a] border border-[#222] p-6 sm:p-8">
            <ManifestationForm />
          </div>
        </div>
      </Section>

      {/* 6. COMO A IA ORGANIZA */}
      <Section className="px-4 py-20" id="como-funciona">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-3">Tecnologia</p>
            <h2 className="text-4xl sm:text-5xl font-bold" style={{ fontFamily: "Sora, sans-serif" }}>
              Como a IA organiza
            </h2>
            <p className="text-[#adb5bd] mt-4 max-w-xl mx-auto">
              Cada manifestação passa por um processo rigoroso antes de ser exibida.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: "01", icon: MessageSquare, title: "Recebe", desc: "Seu texto chega ao servidor de forma segura, sem coleta de dados desnecessários." },
              { step: "02", icon: Eye, title: "Analisa", desc: "IA lê o conteúdo, detecta ameaças, dados pessoais e acusações nominais." },
              { step: "03", icon: Lock, title: "Anonimiza", desc: "Nomes, endereços e identificadores são removidos. Apenas o tema fica." },
              { step: "04", icon: BarChart2, title: "Classifica", desc: "O relato recebe uma categoria e palavras-chave temáticas para análise agregada." },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative p-6 rounded-2xl bg-[#111] border border-[#222]"
              >
                <span className="text-5xl font-black text-[#1a1a1a] absolute top-4 right-4 select-none" style={{ fontFamily: "Sora, sans-serif" }}>{item.step}</span>
                <item.icon size={28} className="text-[#e63946] mb-4" />
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-[#adb5bd] leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* 7. MAPA DO CANSAÇO */}
      <Section className="px-4 py-20 bg-[#111]" id="mapa">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-3">Dados por estado</p>
            <h2 className="text-4xl sm:text-5xl font-bold" style={{ fontFamily: "Sora, sans-serif" }}>
              Mapa do Cansaço
            </h2>
            <p className="text-[#adb5bd] mt-3">
              Intensidade de manifestações por estado. Quanto mais vermelho, mais vozes registradas.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <Suspense fallback={<div className="h-80 rounded-2xl bg-[#1a1a1a] animate-pulse" />}>
              <BrazilMap mapData={mapData} />
            </Suspense>
            <div>
              <p className="text-sm font-semibold text-[#adb5bd] mb-4 uppercase tracking-wider">Top estados</p>
              {(mapQuery.data?.map ? Object.entries(mapQuery.data.map).sort((a, b) => b[1] - a[1]).slice(0, 10) : []).map(([uf, count], i) => (
                <div key={uf} className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-bold text-[#555] w-4">{i + 1}</span>
                  <span className="text-sm font-bold w-8 text-[#e63946]">{uf}</span>
                  <div className="flex-1 h-2 rounded-full bg-[#1a1a1a] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#e63946]"
                      style={{ width: `${Math.min((count / (Math.max(...Object.values(mapQuery.data?.map ?? {}), 1))) * 100, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-[#adb5bd] w-12 text-right">{count.toLocaleString("pt-BR")}</span>
                </div>
              ))}
              {!mapQuery.data?.map && <p className="text-sm text-[#555]">Coletando dados…</p>}
            </div>
          </div>

          {/* Stats chart */}
          {byCategory.length > 0 && (
            <div className="mt-12">
              <p className="text-sm font-semibold text-[#adb5bd] mb-4 uppercase tracking-wider">Manifestações por tema</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={byCategory} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: "#6c757d", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#6c757d", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#111", border: "1px solid #222", borderRadius: 8, color: "#fff" }}
                    cursor={{ fill: "#ffffff08" }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {byCategory.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </Section>

      {/* 8. NUVEM DE TEMAS */}
      <Section className="px-4 py-20" id="nuvem">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-3">Palavras do povo</p>
            <h2 className="text-4xl sm:text-5xl font-bold" style={{ fontFamily: "Sora, sans-serif" }}>
              Nuvem de Temas
            </h2>
            <p className="text-[#adb5bd] mt-3">
              As palavras que mais aparecem nas manifestações dos brasileiros.
            </p>
          </div>
          <div className="rounded-2xl bg-[#111] border border-[#222] p-6">
            {wordCloud.length > 0 ? (
              <Suspense fallback={<div className="h-72 animate-pulse" />}>
                <WordCloud words={wordCloud} />
              </Suspense>
            ) : (
              <div className="h-72 flex items-center justify-center text-[#555]">
                A nuvem será exibida quando houver manifestações suficientes.
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* 9. FEED DE MANIFESTAÇÕES */}
      <Section className="px-4 py-20 bg-[#111]" id="feed">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-3">Em tempo real</p>
            <h2 className="text-4xl sm:text-5xl font-bold" style={{ fontFamily: "Sora, sans-serif" }}>
              Manifestações chegando agora
            </h2>
            <p className="text-[#adb5bd] mt-3">
              Resumos anonimizados das manifestações mais recentes. Nenhum dado pessoal é exibido.
            </p>
          </div>
          {feed.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {feed.slice(0, 12).map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                  className="p-4 rounded-2xl bg-[#0a0a0a] border border-[#222] hover:border-[#333] transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        background: `${CATEGORY_COLORS[item.categorySlug] ?? "#adb5bd"}20`,
                        color: CATEGORY_COLORS[item.categorySlug] ?? "#adb5bd"
                      }}
                    >
                      {CATEGORY_LABELS[item.categorySlug] ?? item.categorySlug}
                    </span>
                    {item.stateUf && (
                      <span className="text-xs text-[#555] font-mono">{item.stateUf}</span>
                    )}
                  </div>
                  <p className="text-sm text-[#ccc] leading-relaxed">
                    "{item.aiSummary}"
                  </p>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center text-[#555] py-16">
              As primeiras manifestações aparecerão aqui após aprovação.
            </div>
          )}
        </div>
      </Section>

      {/* 10. PRINCÍPIOS */}
      <Section className="px-4 py-20" id="principios">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-3">Nossos valores</p>
            <h2 className="text-4xl sm:text-5xl font-bold" style={{ fontFamily: "Sora, sans-serif" }}>
              Princípios
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { icon: CheckCircle2, title: "Apartidário por natureza", desc: "Nenhuma afiliação política, nenhuma agenda ideológica. Problemas, não partidos." },
              { icon: Lock, title: "Privacidade inegociável", desc: "Sem CPF, sem documento, sem endereço. Nome e e-mail são opcionais e nunca exibidos." },
              { icon: Eye, title: "Transparência metodológica", desc: "Nossa forma de analisar e classificar é pública e auditável." },
              { icon: Shield, title: "Moderação responsável", desc: "Ameaças, discurso de ódio e acusações nominais são bloqueados antes de qualquer publicação." },
              { icon: Users, title: "Agregação, não exposição", desc: "Nunca exibimos relatos brutos. Apenas resumos anonimizados e estatísticas coletivas." },
              { icon: CheckCircle2, title: "Dados próprios apenas", desc: "Nenhum número externo. Todas as estatísticas são geradas exclusivamente pelos dados desta plataforma." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="flex gap-4 p-5 rounded-2xl bg-[#111] border border-[#222]"
              >
                <item.icon size={22} className="text-[#e63946] mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-bold mb-1">{item.title}</h3>
                  <p className="text-sm text-[#adb5bd] leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* 11. O QUE NÃO SOMOS */}
      <Section className="px-4 py-20 bg-[#111]" id="o-que-nao-somos">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[#e63946] text-xs font-semibold tracking-widest uppercase mb-3">Limites claros</p>
          <h2 className="text-4xl sm:text-5xl font-bold mb-10" style={{ fontFamily: "Sora, sans-serif" }}>
            O que não somos
          </h2>
          <div className="grid sm:grid-cols-2 gap-4 text-left">
            {[
              { text: "Não somos partido político, nem apoiamos candidatos." },
              { text: "Não somos plataforma de extremismo, de qualquer espectro." },
              { text: "Não somos tribuna para acusações pessoais ou nominais sem evidência." },
              { text: "Não somos rede social. Sem curtidas, sem seguidores, sem engajamento vazio." },
              { text: "Não somos uma empresa comercial. Nosso interesse é a cidadania." },
              { text: "Não toleramos discurso de ódio, ameaças ou conteúdo ilegal." },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="flex items-start gap-3 p-4 rounded-xl bg-[#0a0a0a] border border-[#222]"
              >
                <XCircle size={18} className="text-[#e63946] mt-0.5 shrink-0" />
                <span className="text-sm text-[#ccc]">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* 12. RODAPÉ */}
      <footer className="px-4 py-12 border-t border-[#222]">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="text-2xl font-black mb-1" style={{ fontFamily: "Sora, sans-serif" }}>
                #<span className="text-[#e63946]">eucansei</span>
              </div>
              <p className="text-sm text-[#555]">Movimento cívico, pacífico e apartidário.</p>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <a href="/termos" className="text-[#adb5bd] hover:text-white transition-colors">Termos de Uso</a>
              <a href="/privacidade" className="text-[#adb5bd] hover:text-white transition-colors">Política de Privacidade</a>
              <a href="/admin/login" className="text-[#555] hover:text-[#adb5bd] transition-colors">Admin</a>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-[#1a1a1a] text-xs text-[#555]">
            <p>Todas as manifestações são submetidas voluntariamente por cidadãos brasileiros. Nenhum dado pessoal é exibido publicamente. Os resumos exibidos são gerados por inteligência artificial a partir dos relatos originais, com remoção de identificadores pessoais.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
