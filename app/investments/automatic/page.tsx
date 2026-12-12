"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { useTheme } from "../../theme-provider";

type Investment = {
  id: string;
  principal: number;
  rate: number;
  started_at: string;
  status: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const PERIOD_DAYS = 30;

function formatSC(value: number) {
  return Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
}

function getRate(amount: number) {
  if (amount >= 1 && amount < 3) return 0.15;
  if (amount >= 3 && amount < 10) return 0.20;
  if (amount >= 10 && amount < 20) return 0.30;
  if (amount >= 20 && amount < 40) return 0.42;
  if (amount >= 40 && amount <= 80) return 0.65;
  if (amount > 80) return 0.80;
  return 0;
}

function getProgress(startedAt: string) {
  const elapsed = Date.now() - new Date(startedAt).getTime();
  return Math.min(Math.max(elapsed / (PERIOD_DAYS * DAY_MS), 0), 1);
}

function getProfit(investment: Investment) {
  const progress = getProgress(investment.started_at);
  return investment.principal * investment.rate * progress;
}

export default function AutomaticInvestmentPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [balance, setBalance] = useState(0);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [showInvestForm, setShowInvestForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const [walletResult, investmentResult] = await Promise.all([
        supabase
          .from("sg_wallets")
          .select("balance")
          .eq("user_id", user.id)
          .eq("wallet_type", "automatic")
          .maybeSingle(),

        supabase
          .from("sg_automatic_investments")
          .select("id, principal, rate, started_at, status")
          .eq("user_id", user.id)
          .eq("status", "active")
          .order("started_at", { ascending: false }),
      ]);

      if (!active) return;

      if (walletResult.error) {
        setError("No se pudo cargar el crédito actual.");
      } else {
        setBalance(Number(walletResult.data?.balance || 0));
      }

      if (investmentResult.error) {
        setInvestments([]);
      } else {
        setInvestments((investmentResult.data || []) as Investment[]);
      }

      setLoading(false);
    }

    loadData();

    return () => {
      active = false;
    };
  }, [router]);

  const selectedAmount = Math.max(Number(amount) || 0, 0);
  const selectedRate = getRate(selectedAmount);
  const estimatedProfit = selectedAmount * selectedRate;
  const estimatedTotal = selectedAmount + estimatedProfit;

  const totalInvested = useMemo(
    () =>
      investments.reduce(
        (total, investment) => total + Number(investment.principal || 0),
        0
      ),
    [investments]
  );

  function handleInvest() {
    setMessage("");
    setError("");

    if (!selectedAmount || selectedAmount < 1) {
      setError("Introduce una cantidad válida de al menos 1 SC.");
      return;
    }

    if (selectedAmount > balance) {
      setError("No tienes suficiente crédito actual.");
      return;
    }

    setError(
      "La confirmación está desactivada mientras se configura el sistema seguro de simulaciones."
    );
  }

  function handleWithdraw() {
    setMessage("");
    setError(
      "Los retiros están desactivados mientras se configura el sistema seguro de simulaciones."
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: "25px 18px 40px",
      background: isDark
        ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(60,100,180,0.10), transparent 40%), linear-gradient(145deg, #101722, #151F2D 48%, #101722)"
        : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(119,190,255,0.2), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
      color: isDark ? "#E8EEF8" : "#102d5c",
      fontFamily: "Arial, Helvetica, sans-serif",
      overflow: "hidden",
    }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        
        {/* HEADER */}
        <header style={{ marginBottom: 30 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 15, marginBottom: 24 }}>
            <Link href="/investments" style={{
              display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20,
              background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)",
              border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF",
              color: isDark ? "#E8EEF8" : "#0751d8", textDecoration: "none", fontWeight: 700, fontSize: 13,
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
            }}>
              <span style={{ fontSize: 18, marginBottom: 2 }}>←</span> Regresar
            </Link>
            <div>
              <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 10, fontWeight: 900, letterSpacing: 2, display: "block" }}>SG INVEST</span>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 900, letterSpacing: -0.5 }}>INVERSIÓN AUTOMÁTICA</h1>
            </div>
          </div>
        </header>

        {/* TARJETAS DE BALANCE */}
        <div style={{ display: "grid", gap: 15, marginBottom: 20 }}>
          
          {/* Capital Invertido */}
          <div style={{
            padding: "25px 20px",
            borderRadius: 24,
            background: isDark 
              ? "linear-gradient(145deg, rgba(25,35,51,0.8), rgba(15,25,40,0.9))" 
              : "linear-gradient(145deg, rgba(255,255,255,0.9), rgba(240,246,255,0.9))",
            border: isDark ? "1px solid rgba(87,149,245,0.3)" : "1px solid rgba(22,138,255,0.2)",
            boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)" : "0 10px 30px rgba(30,85,160,0.08), inset 0 1px 0 #FFFFFF",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: -50, right: -50, width: 150, height: 150, background: "radial-gradient(circle, rgba(22,138,255,0.15), transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />
            <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 11, fontWeight: 900, letterSpacing: 1 }}>CAPITAL INVERTIDO</span>
            <div style={{ fontSize: "clamp(28px, 5vw, 36px)", fontWeight: 900, margin: "10px 0 5px 0", color: isDark ? "#FFFFFF" : "#102d5c" }}>
              {loading ? "..." : formatSC(totalInvested)} <span style={{ fontSize: 18 }}>SC</span>
            </div>
            <span style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12 }}>Capital en simulaciones activas</span>
          </div>

          {/* Crédito Actual */}
          <div style={{
            padding: "25px 20px",
            borderRadius: 24,
            background: isDark 
              ? "linear-gradient(145deg, rgba(20,45,45,0.8), rgba(10,30,30,0.9))" 
              : "linear-gradient(145deg, rgba(240,255,250,0.9), rgba(220,250,240,0.9))",
            border: isDark ? "1px solid rgba(16,185,129,0.3)" : "1px solid rgba(16,185,129,0.3)",
            boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)" : "0 10px 30px rgba(16,185,129,0.08), inset 0 1px 0 #FFFFFF",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: -50, right: -50, width: 150, height: 150, background: "radial-gradient(circle, rgba(16,185,129,0.15), transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />
            <span style={{ color: isDark ? "#34D399" : "#059669", fontSize: 11, fontWeight: 900, letterSpacing: 1 }}>CRÉDITO ACTUAL</span>
            <div style={{ fontSize: "clamp(28px, 5vw, 36px)", fontWeight: 900, margin: "10px 0 5px 0", color: isDark ? "#FFFFFF" : "#064E3B" }}>
              {loading ? "..." : formatSC(balance)} <span style={{ fontSize: 18 }}>SC</span>
            </div>
            <span style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12 }}>Saldo disponible en tu billetera automática</span>
          </div>
        </div>

        {/* BOTONES DE ACCIÓN */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15, marginBottom: 30 }}>
          <button 
            onClick={() => {
              setShowInvestForm((current) => !current);
              setError("");
              setMessage("");
            }}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              padding: "16px", borderRadius: 18, border: "none",
              background: "linear-gradient(135deg, #10B981, #047857)",
              color: "#ffffff", fontSize: 14, fontWeight: 900, letterSpacing: 0.5,
              cursor: "pointer", boxShadow: "0 8px 20px rgba(16,185,129,0.3)",
              transition: "all 0.2s"
            }}
          >
            <span style={{ fontSize: 20 }}>＋</span> INVERTIR
          </button>
          
          <button 
            onClick={handleWithdraw}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              padding: "16px", borderRadius: 18, border: "none",
              background: "linear-gradient(135deg, #EF4444, #991B1B)",
              color: "#ffffff", fontSize: 14, fontWeight: 900, letterSpacing: 0.5,
              cursor: "pointer", boxShadow: "0 8px 20px rgba(239,68,68,0.3)",
              transition: "all 0.2s"
            }}
          >
            <span style={{ fontSize: 20 }}>↓</span> RETIRAR
          </button>
        </div>

        {/* CALCULADORA (FORMULARIO) */}
        {showInvestForm && (
          <div style={{
            padding: "25px 20px",
            borderRadius: 24,
            background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.9)",
            border: isDark ? "1px solid rgba(87,149,245,0.3)" : "1px solid rgba(190,215,250,0.75)",
            boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.2)" : "0 10px 30px rgba(30,85,160,0.1)",
            marginBottom: 25
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 10, fontWeight: 900, letterSpacing: 1 }}>NUEVA SIMULACIÓN</span>
                <h2 style={{ margin: "4px 0 0 0", fontSize: 20, fontWeight: 900 }}>Calculadora de inversión</h2>
              </div>
              <button onClick={() => setShowInvestForm(false)} style={{ background: isDark ? "rgba(255,255,255,0.1)" : "#F1F5F9", border: "none", width: 36, height: 36, borderRadius: 12, color: isDark ? "#fff" : "#333", fontSize: 20, cursor: "pointer", display: "grid", placeItems: "center" }}>
                ×
              </button>
            </div>

            <label style={{ display: "block", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Capital que deseas simular</label>
            <div style={{ display: "flex", alignItems: "center", background: isDark ? "#111B29" : "#F8FAFC", border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1", borderRadius: 16, padding: "0 18px", marginBottom: 10 }}>
              <input
                type="number"
                min="1"
                step="0.01"
                placeholder="Ejemplo: 10"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                style={{ width: "100%", height: 55, border: "none", background: "transparent", color: isDark ? "#fff" : "#102d5c", fontSize: 18, fontWeight: 700, outline: "none" }}
              />
              <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontWeight: 900 }}>SC</span>
            </div>
            <p style={{ color: isDark ? "#8291A8" : "#64748b", fontSize: 12, margin: "0 0 20px 0" }}>Crédito actual: {formatSC(balance)} SC</p>

            <div style={{ background: isDark ? "rgba(10,15,25,0.5)" : "#F8FAFC", borderRadius: 16, padding: 20, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 12, borderBottom: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", fontSize: 13, color: isDark ? "#A9B8CC" : "#64748b" }}>
                <span>Capital inicial</span>
                <strong style={{ color: isDark ? "#E8EEF8" : "#102d5c" }}>{formatSC(selectedAmount)} SC</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", fontSize: 13, color: isDark ? "#A9B8CC" : "#64748b" }}>
                <span>Porcentaje estimado</span>
                <strong style={{ color: isDark ? "#E8EEF8" : "#102d5c" }}>{(selectedRate * 100).toFixed(0)}%</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", fontSize: 13, color: isDark ? "#A9B8CC" : "#64748b" }}>
                <span>Ganancia estimada</span>
                <strong style={{ color: "#10B981" }}>+{formatSC(estimatedProfit)} SC</strong>
              </div>
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
                <span style={{ display: "block", fontSize: 13, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 6 }}>Total estimado al finalizar 30 días</span>
                <strong style={{ fontSize: 22, color: "#10B981" }}>{formatSC(estimatedTotal)} SC</strong>
              </div>
            </div>

            <button onClick={handleInvest} style={{ width: "100%", padding: 18, borderRadius: 16, border: "none", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", fontSize: 14, fontWeight: 900, cursor: "pointer", boxShadow: "0 8px 20px rgba(22,138,255,0.3)" }}>
              CONFIRMAR SIMULACIÓN
            </button>
            <p style={{ color: isDark ? "#64748b" : "#94a3b8", fontSize: 11, textAlign: "center", marginTop: 15, lineHeight: 1.5 }}>
              Cálculo educativo ilustrativo. No representa ganancias reales ni garantiza resultados.
            </p>
          </div>
        )}

        {/* MENSAJES DE ERROR / ÉXITO */}
        {error && <div style={{ padding: 15, background: isDark ? "#331C1F" : "#FEF2F2", border: isDark ? "1px solid #4D262B" : "1px solid #FECACA", color: isDark ? "#FF8F9A" : "#DC2626", borderRadius: 14, fontSize: 13, fontWeight: 600, marginBottom: 20 }}>{error}</div>}
        {message && <div style={{ padding: 15, background: isDark ? "#142D22" : "#ECFDF5", border: isDark ? "1px solid #1D4A37" : "1px solid #A7F3D0", color: isDark ? "#35C997" : "#059669", borderRadius: 14, fontSize: 13, fontWeight: 600, marginBottom: 20 }}>{message}</div>}

        {/* SIMULACIONES ACTIVAS */}
        <div style={{
          padding: "25px 20px", borderRadius: 24,
          background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.8)",
          border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
          boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.15)" : "0 10px 30px rgba(30,85,160,0.08)",
          marginBottom: 25
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div>
              <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 10, fontWeight: 900, letterSpacing: 1 }}>TU ACTIVIDAD</span>
              <h2 style={{ margin: "4px 0 0 0", fontSize: 20, fontWeight: 900 }}>Simulaciones activas</h2>
            </div>
            <span style={{ background: isDark ? "rgba(16,185,129,0.15)" : "#ECFDF5", color: "#10B981", padding: "6px 12px", borderRadius: 20, fontSize: 11, fontWeight: 900, border: "1px solid rgba(16,185,129,0.3)" }}>
              {investments.length} ACTIVAS
            </span>
          </div>

          {loading ? (
            <div style={{ padding: 30, textAlign: "center", color: isDark ? "#A9B8CC" : "#64748b" }}>Cargando información...</div>
          ) : investments.length === 0 ? (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              padding: "40px 20px", borderRadius: 20,
              border: isDark ? "2px dashed #39485E" : "2px dashed #CBD5E1",
              background: isDark ? "rgba(10,15,25,0.3)" : "#F8FAFC"
            }}>
              <div style={{ marginBottom: 15 }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#168aff"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 3h12l4 6-10 13L2 9z"></path>
                </svg>
              </div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c", marginBottom: 8, textAlign: "center" }}>
                No tienes simulaciones activas
              </h3>
              <p style={{ margin: 0, color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13, textAlign: "center", maxWidth: 280, lineHeight: 1.5 }}>
                Pulsa el botón INVERTIR para abrir la calculadora y consultar los resultados estimados.
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 15 }}>
              {investments.map((investment) => {
                const progress = getProgress(investment.started_at);
                const profit = getProfit(investment);
                const principal = Number(investment.principal);

                return (
                  <div key={investment.id} style={{ padding: 20, borderRadius: 18, background: isDark ? "#192333" : "#FFFFFF", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 15 }}>
                      <div>
                        <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 10, fontWeight: 900, letterSpacing: 1 }}>CAPITAL SIMULADO</span>
                        <h3 style={{ margin: "4px 0 0 0", fontSize: 20, fontWeight: 900 }}>{formatSC(principal)} SC</h3>
                      </div>
                      <span style={{ background: isDark ? "rgba(16,185,129,0.15)" : "#ECFDF5", color: "#10B981", padding: "4px 10px", borderRadius: 12, fontSize: 10, fontWeight: 900 }}>ACTIVA</span>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
                      <div>
                        <span style={{ display: "block", fontSize: 11, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 4 }}>Porcentaje</span>
                        <strong style={{ fontSize: 13 }}>{(Number(investment.rate) * 100).toFixed(0)}%</strong>
                      </div>
                      <div>
                        <span style={{ display: "block", fontSize: 11, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 4 }}>Ganancia</span>
                        <strong style={{ fontSize: 13, color: "#10B981" }}>+{formatSC(profit)} SC</strong>
                      </div>
                      <div>
                        <span style={{ display: "block", fontSize: 11, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 4 }}>Total</span>
                        <strong style={{ fontSize: 13 }}>{formatSC(principal + profit)} SC</strong>
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 8 }}>
                      <span>Periodo de simulación</span>
                      <strong>{Math.round(progress * 100)}%</strong>
                    </div>
                    <div style={{ height: 8, background: isDark ? "#1E293B" : "#E2E8F0", borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ width: `${progress * 100}%`, height: "100%", background: "linear-gradient(90deg, #168aff, #10B981)", borderRadius: 4 }} />
                    </div>
                    <span style={{ display: "block", marginTop: 12, fontSize: 11, color: isDark ? "#64748b" : "#94a3b8" }}>
                      Inicio: {new Date(investment.started_at).toLocaleDateString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* TABLA DE PORCENTAJES */}
        <div style={{
          padding: "25px 20px", borderRadius: 24,
          background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.8)",
          border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
          boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.15)" : "0 10px 30px rgba(30,85,160,0.08)",
          marginBottom: 25
        }}>
          <div style={{ marginBottom: 20 }}>
            <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 10, fontWeight: 900, letterSpacing: 1 }}>TABLA INFORMATIVA</span>
            <h2 style={{ margin: "4px 0 0 0", fontSize: 20, fontWeight: 900 }}>Porcentajes de simulación</h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {[
              ["1 SC - 2.99 SC", "15%"],
              ["3 SC - 9.99 SC", "20%"],
              ["10 SC - 19.99 SC", "30%"],
              ["20 SC - 39.99 SC", "42%"],
              ["40 SC - 80 SC", "65%"],
              ["Más de 80 SC", "80%"],
            ].map(([range, rate], index) => (
              <div key={range} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "16px 0",
                borderBottom: index !== 5 ? (isDark ? "1px solid #303D50" : "1px solid #E2E8F0") : "none"
              }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: isDark ? "#E8EEF8" : "#102d5c" }}>{range}</span>
                <span style={{ fontSize: 14, fontWeight: 900, color: "#10B981", background: isDark ? "rgba(16,185,129,0.1)" : "#ECFDF5", padding: "4px 10px", borderRadius: 8 }}>{rate}</span>
              </div>
            ))}
          </div>
        </div>

        {/* DISCLAIMER (AVISO LEGAL) */}
        <div style={{
          padding: "20px", borderRadius: 20,
          background: isDark ? "rgba(120,83,18,0.1)" : "#FFFBEB",
          border: isDark ? "1px solid #66512A" : "1px solid #FDE68A",
        }}>
          <strong style={{ color: isDark ? "#FFD27B" : "#B45309", fontSize: 11, letterSpacing: 0.5 }}>IMPORTANTE</strong>
          <p style={{ margin: "8px 0 0 0", color: isDark ? "#A9A9A9" : "#78350F", fontSize: 11, lineHeight: 1.6 }}>
            SG INVEST presenta una simulación educativa con unidades ficticias SC (Silver Coin). No se realizan inversiones ni operaciones financieras reales. Los porcentajes y resultados son ilustrativos y no representan rendimientos garantizados.
          </p>
        </div>

      </div>
    </main>
  );
}
