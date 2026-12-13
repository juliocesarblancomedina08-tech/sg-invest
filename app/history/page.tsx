"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

type TransactionType = "all" | "deposit" | "transfer" | "trading" | "reward";

type Transaction = {
  id: string;
  type: string;
  amount: number;
  wallet_type: string | null;
  description: string | null;
  created_at: string;
};

export default function HistoryPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<TransactionType>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace("/login"); return; }

      const { data, error } = await supabase
        .from("sg_transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        setTransactions(data);
      } else {
        // MOCK DATA para probar el diseño si la tabla está vacía
        setTransactions([
          {
            id: "1",
            type: "deposit",
            amount: 10.00,
            wallet_type: "main",
            description: "Recarga de crédito vía USDT",
            created_at: new Date().toISOString(),
          },
          {
            id: "2",
            type: "reward",
            amount: 0.5,
            wallet_type: "trading",
            description: "Recompensa de Cofre Misterioso",
            created_at: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            id: "3",
            type: "transfer",
            amount: -5.00,
            wallet_type: "main",
            description: "Transferencia a Billetera Trading",
            created_at: new Date(Date.now() - 172800000).toISOString(),
          },
          {
            id: "4",
            type: "trading",
            amount: 2.50,
            wallet_type: "trading",
            description: "Ganancia por posición LONG BTC/USDT",
            created_at: new Date(Date.now() - 259200000).toISOString(),
          }
        ]);
      }
      setLoading(false);
    }

    loadHistory();
  }, [router]);

  const getFilteredTransactions = () => {
    if (filter === "all") return transactions;
    if (filter === "trading") return transactions.filter(t => t.type.includes("trade") || t.type.includes("auto"));
    return transactions.filter(t => t.type === filter);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Configuración visual por tipo de movimiento
  const getTypeConfig = (type: string) => {
    switch (type) {
      case "deposit":
        return { icon: "💳", label: "Recarga", color: "#10B981", bg: "rgba(16,185,129,0.1)" };
      case "transfer":
        return { icon: "⇄", label: "Transferencia", color: "#3B82F6", bg: "rgba(59,130,246,0.1)" };
      case "trade_open":
      case "trade_close":
        return { icon: "📈", label: "Trading", color: "#8B5CF6", bg: "rgba(139,92,246,0.1)" };
      case "reward":
        return { icon: "🎁", label: "Recompensa", color: "#F59E0B", bg: "rgba(245,158,11,0.1)" };
      case "auto_invest":
      case "auto_withdraw":
        return { icon: "🤖", label: "Inversión Auto", color: "#06B6D4", bg: "rgba(6,182,212,0.1)" };
      default:
        return { icon: "📄", label: "Movimiento", color: "#64748B", bg: "rgba(100,116,139,0.1)" };
    }
  };

  if (loading) return <SkeletonLoader />;

  const filtered = getFilteredTransactions();

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        
        <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20, background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", color: isDark ? "#E8EEF8" : "#0751d8", textDecoration: "none", fontWeight: 700, fontSize: 13, marginBottom: 24 }}>
          <span style={{ fontSize: 18 }}>←</span> Volver al inicio
        </Link>

        <header style={{ marginBottom: 28 }}>
          <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 11, fontWeight: 900, letterSpacing: 2 }}>TU ACTIVIDAD</span>
          <h1 style={{ margin: "8px 0", fontSize: 32, fontWeight: 900, letterSpacing: -1 }}>Historial</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, margin: 0 }}>Consulta todos tus movimientos en SG INVEST.</p>
        </header>

        {/* FILTROS */}
        <div style={{ display: "flex", gap: 10, marginBottom: 25, overflowX: "auto", paddingBottom: 5 }}>
          {[
            { id: "all", label: "Todos" },
            { id: "deposit", label: "Recargas" },
            { id: "transfer", label: "Transferencias" },
            { id: "trading", label: "Trading" },
            { id: "reward", label: "Recompensas" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as TransactionType)}
              style={{
                padding: "10px 18px", borderRadius: 20, border: "none", cursor: "pointer",
                background: filter === f.id ? "linear-gradient(135deg, #168aff, #0751d8)" : (isDark ? "rgba(32,45,64,0.6)" : "rgba(255,255,255,0.6)"),
                color: filter === f.id ? "#fff" : (isDark ? "#A9B8CC" : "#64748b"),
                fontSize: 13, fontWeight: 800, whiteSpace: "nowrap",
                boxShadow: filter === f.id ? "0 6px 15px rgba(22,138,255,0.3)" : "none",
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* LISTA DE MOVIMIENTOS */}
        <div style={{ display: "grid", gap: 15 }}>
          {filtered.length === 0 ? (
            <div style={{ background: isDark ? "#192333" : "#fff", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", borderRadius: 25, padding: 50, textAlign: "center" }}>
              <div style={{ fontSize: 50, marginBottom: 15, opacity: 0.5 }}>🧾</div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>Sin movimientos</h3>
              <p style={{ margin: "8px 0 0 0", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13 }}>No tienes movimientos registrados en esta categoría.</p>
            </div>
          ) : (
            filtered.map((tx) => {
              const config = getTypeConfig(tx.type);
              const isPositive = tx.amount >= 0;
              
              return (
                <div key={tx.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "18px 20px", borderRadius: 20,
                  background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.9)",
                  border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
                  boxShadow: isDark ? "0 8px 20px rgba(0,0,0,0.15)" : "0 8px 20px rgba(30,85,160,0.05)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
                    <div style={{ width: 45, height: 45, borderRadius: 14, background: config.bg, display: "grid", placeItems: "center", fontSize: 20 }}>
                      {config.icon}
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>
                        {tx.description || config.label}
                      </h4>
                      <span style={{ fontSize: 11, color: isDark ? "#A9B8CC" : "#64748b", fontWeight: 600 }}>
                        {formatDate(tx.created_at)} · {tx.wallet_type?.toUpperCase() || "SISTEMA"}
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <strong style={{ 
                      fontSize: 16, 
                      fontWeight: 900, 
                      color: isPositive ? "#10B981" : "#DC2626" 
                    }}>
                      {isPositive ? "+" : ""}{tx.amount.toFixed(2)} SC
                    </strong>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </main>
  );
}
