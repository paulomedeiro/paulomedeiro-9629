import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Redirect } from "wouter";
import { authClient, clearToken } from "../../lib/auth";
import {
  CheckCircle2, XCircle, Clock, RefreshCw, LogOut,
  AlertTriangle, BarChart2, Users, Eye
} from "lucide-react";

type Status = "pending" | "approved" | "rejected" | "review" | "all";

interface ManifestationRow {
  id: number;
  tiredOf: string;
  wantsChange: string | null;
  stateUf: string | null;
  status: string;
  categorySlug: string | null;
  aiSummary: string | null;
  keywords: string | null;
  aiFlagged: number;
  aiFlagReason: string | null;
  createdAt: number;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending:  { label: "Pendente",  color: "text-yellow-400",  icon: Clock },
  approved: { label: "Aprovado",  color: "text-green-400",   icon: CheckCircle2 },
  rejected: { label: "Rejeitado", color: "text-red-400",     icon: XCircle },
  review:   { label: "Revisão",   color: "text-orange-400",  icon: AlertTriangle },
};

function useAdminAuth() {
  const { data: session, isPending } = authClient.useSession();
  return { session, isPending };
}

export default function AdminDashboard() {
  const { session, isPending } = useAdminAuth();
  const [, navigate] = useLocation();
  const [filter, setFilter] = useState<Status>("pending");
  const [expanded, setExpanded] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const statsQuery = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const res = await fetch("/api/stats/admin");
      return res.json() as Promise<{ total: number; pending: number; approved: number; rejected: number; review: number }>;
    },
    enabled: !!session,
    refetchInterval: 15000,
  });

  const listQuery = useQuery({
    queryKey: ["admin-list", filter],
    queryFn: async () => {
      const url = filter === "all" ? "/api/manifestations/admin/list" : `/api/manifestations/admin/list?status=${filter}`;
      const res = await fetch(url);
      return res.json() as Promise<{ items: ManifestationRow[] }>;
    },
    enabled: !!session,
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/manifestations/admin/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-list"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });

  const reprocessMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/manifestations/admin/${id}/reprocess`, { method: "POST" });
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-list"] }),
  });

  if (isPending) {
    return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-[#555]">Carregando…</div>;
  }

  if (!session) return <Redirect to="/admin/login" />;

  const stats = statsQuery.data;
  const items = listQuery.data?.items ?? [];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="border-b border-[#222] px-6 py-4 flex items-center justify-between">
        <div className="text-xl font-black" style={{ fontFamily: "Sora, sans-serif" }}>
          #<span className="text-[#e63946]">eucansei</span>
          <span className="text-sm font-normal text-[#555] ml-3">Admin</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-[#555]">{session.user.email}</span>
          <button
            onClick={async () => { await authClient.signOut(); clearToken(); navigate("/admin/login"); }}
            className="flex items-center gap-1.5 text-xs text-[#adb5bd] hover:text-white transition-colors"
          >
            <LogOut size={14} /> Sair
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
          {[
            { label: "Total", value: stats?.total ?? "—", icon: Users, color: "text-white" },
            { label: "Pendentes", value: stats?.pending ?? "—", icon: Clock, color: "text-yellow-400" },
            { label: "Aprovados", value: stats?.approved ?? "—", icon: CheckCircle2, color: "text-green-400" },
            { label: "Revisão", value: stats?.review ?? "—", icon: AlertTriangle, color: "text-orange-400" },
            { label: "Rejeitados", value: stats?.rejected ?? "—", icon: XCircle, color: "text-red-400" },
          ].map((s) => (
            <div key={s.label} className="bg-[#111] border border-[#222] rounded-2xl p-4 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#555]">{s.label}</span>
                <s.icon size={14} className={s.color} />
              </div>
              <span className={`text-2xl font-bold ${s.color}`}>{s.value?.toLocaleString?.("pt-BR") ?? s.value}</span>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(["pending", "review", "approved", "rejected", "all"] as Status[]).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filter === s ? "bg-[#e63946] text-white" : "bg-[#111] border border-[#222] text-[#adb5bd] hover:border-[#444]"
              }`}
            >
              {s === "all" ? "Todos" : STATUS_CONFIG[s]?.label ?? s}
              {s !== "all" && stats && (
                <span className="ml-1.5 text-xs opacity-60">{stats[s as keyof typeof stats]}</span>
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        {listQuery.isLoading ? (
          <div className="text-center py-16 text-[#555]">Carregando…</div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 text-[#555]">Nenhuma manifestação encontrada.</div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const cfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.pending;
              const isExpanded = expanded === item.id;
              const keywords = item.keywords ? (() => { try { return JSON.parse(item.keywords); } catch { return []; } })() : [];
              return (
                <div key={item.id} className="bg-[#111] border border-[#222] rounded-2xl overflow-hidden">
                  <div
                    className="p-4 cursor-pointer hover:bg-[#1a1a1a] transition-colors"
                    onClick={() => setExpanded(isExpanded ? null : item.id)}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <cfg.icon size={14} className={cfg.color} />
                          <span className={`text-xs font-semibold ${cfg.color}`}>{cfg.label}</span>
                          {item.categorySlug && (
                            <span className="text-xs text-[#555] bg-[#1a1a1a] px-2 py-0.5 rounded-full">{item.categorySlug}</span>
                          )}
                          {item.stateUf && <span className="text-xs font-mono text-[#555]">{item.stateUf}</span>}
                          {item.aiFlagged === 1 && (
                            <span className="text-xs text-orange-400 bg-orange-400/10 px-2 py-0.5 rounded-full">IA flagou</span>
                          )}
                        </div>
                        <p className="text-sm text-[#ccc] line-clamp-2">{item.tiredOf}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); updateMutation.mutate({ id: item.id, status: "approved" }); }}
                          disabled={item.status === "approved" || updateMutation.isPending}
                          className="text-xs px-3 py-1.5 rounded-lg bg-green-900/30 text-green-400 hover:bg-green-900/50 disabled:opacity-30 transition-colors"
                        >
                          Aprovar
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); updateMutation.mutate({ id: item.id, status: "review" }); }}
                          disabled={item.status === "review" || updateMutation.isPending}
                          className="text-xs px-3 py-1.5 rounded-lg bg-orange-900/30 text-orange-400 hover:bg-orange-900/50 disabled:opacity-30 transition-colors"
                        >
                          Revisão
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); updateMutation.mutate({ id: item.id, status: "rejected" }); }}
                          disabled={item.status === "rejected" || updateMutation.isPending}
                          className="text-xs px-3 py-1.5 rounded-lg bg-red-900/30 text-red-400 hover:bg-red-900/50 disabled:opacity-30 transition-colors"
                        >
                          Rejeitar
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-[#222] p-4 space-y-4 bg-[#0d0d0d]">
                      <div>
                        <p className="text-xs font-semibold text-[#555] uppercase mb-2">Texto original</p>
                        <p className="text-sm text-[#ccc] bg-[#111] rounded-xl p-3 border border-[#222]">{item.tiredOf}</p>
                      </div>
                      {item.wantsChange && (
                        <div>
                          <p className="text-xs font-semibold text-[#555] uppercase mb-2">Mudança desejada</p>
                          <p className="text-sm text-[#ccc] bg-[#111] rounded-xl p-3 border border-[#222]">{item.wantsChange}</p>
                        </div>
                      )}
                      {item.aiSummary && (
                        <div>
                          <p className="text-xs font-semibold text-[#555] uppercase mb-2">Resumo da IA</p>
                          <p className="text-sm text-[#adb5bd] bg-[#111] rounded-xl p-3 border border-[#222] italic">"{item.aiSummary}"</p>
                        </div>
                      )}
                      {item.aiFlagReason && (
                        <div className="flex items-start gap-2 p-3 rounded-xl bg-orange-900/10 border border-orange-800">
                          <AlertTriangle size={14} className="text-orange-400 mt-0.5 shrink-0" />
                          <p className="text-sm text-orange-300">{item.aiFlagReason}</p>
                        </div>
                      )}
                      {keywords.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-[#555] uppercase mb-2">Palavras-chave</p>
                          <div className="flex flex-wrap gap-2">
                            {keywords.map((kw: string) => (
                              <span key={kw} className="text-xs px-2 py-0.5 rounded-full bg-[#222] text-[#adb5bd]">{kw}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="flex justify-end">
                        <button
                          onClick={() => reprocessMutation.mutate(item.id)}
                          disabled={reprocessMutation.isPending}
                          className="flex items-center gap-1.5 text-xs text-[#adb5bd] hover:text-white bg-[#1a1a1a] border border-[#333] px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <RefreshCw size={12} className={reprocessMutation.isPending ? "animate-spin" : ""} />
                          Reprocessar com IA
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
