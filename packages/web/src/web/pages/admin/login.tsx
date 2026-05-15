import { useState } from "react";
import { useLocation } from "wouter";
import { authClient, captureToken } from "../../lib/auth";
import { AlertCircle } from "lucide-react";

export default function AdminLogin() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = await authClient.signIn.email(
      { email, password },
      {
        onSuccess: captureToken,
        onError: (ctx) => setError(ctx.error.message || "Credenciais inválidas"),
      }
    );
    setLoading(false);
    if (!result.error) navigate("/admin");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-3xl font-black mb-2" style={{ fontFamily: "Sora, sans-serif" }}>
            #<span className="text-[#e63946]">eucansei</span>
          </div>
          <p className="text-sm text-[#555]">Painel Administrativo</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-[#111] border border-[#222] rounded-2xl p-6 flex flex-col gap-4">
          <h1 className="text-lg font-bold">Entrar</h1>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-[#adb5bd]">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="admin@eucansei.com.br"
              className="rounded-xl bg-[#1a1a1a] border border-[#222] text-white px-3 py-2.5 text-sm focus:outline-none focus:border-[#e63946] transition-colors"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-[#adb5bd]">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="rounded-xl bg-[#1a1a1a] border border-[#222] text-white px-3 py-2.5 text-sm focus:outline-none focus:border-[#e63946] transition-colors"
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle size={14} />
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="bg-[#e63946] hover:bg-[#c1121f] disabled:opacity-40 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <p className="text-center text-xs text-[#555] mt-4">
          <a href="/" className="hover:text-[#adb5bd] transition-colors">← Voltar ao site</a>
        </p>
      </div>
    </div>
  );
}
