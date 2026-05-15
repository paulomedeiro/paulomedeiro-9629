import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import { Send, CheckCircle, AlertCircle, ChevronDown } from "lucide-react";

const UF_LIST = [
  "AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT",
  "PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"
];

interface FormData {
  tiredOf: string;
  wantsChange: string;
  stateUf: string;
  submitterName: string;
  submitterEmail: string;
  acceptedTerms: boolean;
}

export default function ManifestationForm() {
  const [form, setForm] = useState<FormData>({
    tiredOf: "",
    wantsChange: "",
    stateUf: "",
    submitterName: "",
    submitterEmail: "",
    acceptedTerms: false,
  });
  const [showOptional, setShowOptional] = useState(false);

  const mutation = useMutation({
    mutationFn: async (data: Omit<FormData, "acceptedTerms"> & { acceptedTerms: boolean }) => {
      const res = await fetch("/api/manifestations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(json.error || "Erro ao enviar"));
      return json;
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.tiredOf.trim() || form.tiredOf.length < 10) return;
    if (!form.acceptedTerms) return;
    mutation.mutate({
      tiredOf: form.tiredOf,
      wantsChange: form.wantsChange || undefined,
      stateUf: form.stateUf || undefined,
      submitterName: form.submitterName || undefined,
      submitterEmail: form.submitterEmail || undefined,
      acceptedTerms: true,
    } as any);
  };

  if (mutation.isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-4 py-12 text-center"
      >
        <CheckCircle className="text-[#e63946]" size={56} />
        <h3 className="text-2xl font-bold font-sora">Manifestação registrada.</h3>
        <p className="text-[#adb5bd] max-w-md">
          Sua voz foi ouvida. Nossa IA irá analisar e anonimizar seu relato. Obrigado por participar.
        </p>
        <button
          onClick={() => { mutation.reset(); setForm({ tiredOf: "", wantsChange: "", stateUf: "", submitterName: "", submitterEmail: "", acceptedTerms: false }); }}
          className="mt-2 text-sm text-[#e63946] underline underline-offset-4"
        >
          Enviar outra manifestação
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Main textarea */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-[#adb5bd]">
          Eu cansei de… <span className="text-[#e63946]">*</span>
        </label>
        <textarea
          value={form.tiredOf}
          onChange={(e) => setForm((f) => ({ ...f, tiredOf: e.target.value }))}
          placeholder="Descreva do que você está cansado. Seja específico sobre o problema, não sobre pessoas."
          rows={5}
          maxLength={2000}
          required
          className="w-full rounded-xl bg-[#1a1a1a] border border-[#222] text-white placeholder-[#555] px-4 py-3 text-sm resize-y focus:outline-none focus:border-[#e63946] transition-colors"
        />
        <span className="text-xs text-[#555] text-right">{form.tiredOf.length}/2000</span>
      </div>

      {/* Change */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-[#adb5bd]">O que gostaria que mudasse?</label>
        <textarea
          value={form.wantsChange}
          onChange={(e) => setForm((f) => ({ ...f, wantsChange: e.target.value }))}
          placeholder="Opcional — descreva uma mudança que você gostaria de ver."
          rows={3}
          maxLength={2000}
          className="w-full rounded-xl bg-[#1a1a1a] border border-[#222] text-white placeholder-[#555] px-4 py-3 text-sm resize-y focus:outline-none focus:border-[#e63946] transition-colors"
        />
      </div>

      {/* State */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-[#adb5bd]">Seu estado (UF)</label>
        <div className="relative">
          <select
            value={form.stateUf}
            onChange={(e) => setForm((f) => ({ ...f, stateUf: e.target.value }))}
            className="w-full appearance-none rounded-xl bg-[#1a1a1a] border border-[#222] text-white px-4 py-3 text-sm focus:outline-none focus:border-[#e63946] transition-colors"
          >
            <option value="">Selecione (opcional)</option>
            {UF_LIST.map((uf) => (
              <option key={uf} value={uf}>{uf}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] pointer-events-none" />
        </div>
      </div>

      {/* Optional fields toggle */}
      <button
        type="button"
        onClick={() => setShowOptional((v) => !v)}
        className="text-left text-sm text-[#adb5bd] flex items-center gap-2 hover:text-white transition-colors"
      >
        <ChevronDown size={14} className={`transition-transform ${showOptional ? "rotate-180" : ""}`} />
        Campos opcionais (nome e e-mail — nunca exibidos publicamente)
      </button>

      <AnimatePresence>
        {showOptional && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden flex flex-col gap-4"
          >
            <div className="p-3 rounded-xl bg-[#1a1a1a] border border-[#222] text-xs text-[#adb5bd]">
              Seus dados de contato são completamente opcionais e <strong className="text-white">nunca serão exibidos publicamente</strong>. Usados apenas para eventual comunicação sobre seu relato.
            </div>
            <input
              type="text"
              value={form.submitterName}
              onChange={(e) => setForm((f) => ({ ...f, submitterName: e.target.value }))}
              placeholder="Seu nome (opcional)"
              maxLength={100}
              className="w-full rounded-xl bg-[#1a1a1a] border border-[#222] text-white placeholder-[#555] px-4 py-3 text-sm focus:outline-none focus:border-[#e63946] transition-colors"
            />
            <input
              type="email"
              value={form.submitterEmail}
              onChange={(e) => setForm((f) => ({ ...f, submitterEmail: e.target.value }))}
              placeholder="Seu e-mail (opcional)"
              maxLength={200}
              className="w-full rounded-xl bg-[#1a1a1a] border border-[#222] text-white placeholder-[#555] px-4 py-3 text-sm focus:outline-none focus:border-[#e63946] transition-colors"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terms */}
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={form.acceptedTerms}
          onChange={(e) => setForm((f) => ({ ...f, acceptedTerms: e.target.checked }))}
          className="mt-0.5 w-4 h-4 accent-[#e63946]"
        />
        <span className="text-xs text-[#adb5bd] leading-relaxed">
          Li e aceito os{" "}
          <a href="/termos" target="_blank" className="text-[#e63946] underline underline-offset-2">Termos de Uso</a>
          {" "}e a{" "}
          <a href="/privacidade" target="_blank" className="text-[#e63946] underline underline-offset-2">Política de Privacidade</a>.
          Entendo que meu relato será anonimizado antes de qualquer exibição pública.
        </span>
      </label>

      {mutation.isError && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-900/20 border border-red-800 text-red-400 text-sm">
          <AlertCircle size={16} />
          Erro ao enviar. Tente novamente.
        </div>
      )}

      <button
        type="submit"
        disabled={mutation.isPending || !form.acceptedTerms || form.tiredOf.length < 10}
        className="flex items-center justify-center gap-2 bg-[#e63946] hover:bg-[#c1121f] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-full py-4 px-8 text-base transition-colors"
      >
        {mutation.isPending ? (
          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <Send size={18} />
        )}
        {mutation.isPending ? "Enviando…" : "Registrar Manifestação"}
      </button>
    </form>
  );
}
