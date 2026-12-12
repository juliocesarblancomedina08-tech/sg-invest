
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
  ends_at?: string;
  status: string;
  profit_withdrawn?: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const PERIOD_DAYS = 30;

function roundSC(value: number) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 1e9) / 1e9;
}

function formatSC(value: number) {
  return Number(value || 0).toFixed(9);
}

function getRate(amount: number) {
  if (amount >= 1 && amount < 3) return 15;
  if (amount >= 3 && amount < 10) return 20;
  if (amount >= 10 && amount < 20) return 30;
  if (amount >= 20 && amount < 40) return 42;
  if (amount >= 40 && amount <= 80) return 65;
  if (amount > 80) return 80;
  return 0;
}

function getEndTime(investment: Investment) {
  if (investment.ends_at) {
    return new Date(investment.ends_at).getTime();
  }

  return (
    new Date(investment.started_at).getTime() +
    PERIOD_DAYS * DAY_MS
  );
}

function isMatured(investment: Investment, currentTime: number) {
  const end = getEndTime(investment);
  return Number.isFinite(end) && currentTime >= end;
}

function getProgress(
  startedAt: string,
  endsAt: string | undefined,
  currentTime: number
) {
  const start = new Date(startedAt).getTime();
  const end = endsAt
    ? new Date(endsAt).getTime()
    : start + PERIOD_DAYS * DAY_MS;

  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return 0;
  }

  return Math.min(Math.max((currentTime - start) / (end - start), 0), 1);
}

function getInvestmentValue(
  investment: Investment,
  currentTime: number
) {
  const principal = Math.max(Number(investment.principal) || 0, 0);
  const rate = Math.max(Number(investment.rate) || 0, 0);

  const progress = getProgress(
    investment.started_at,
    investment.ends_at,
    currentTime
  );

  const maximumProfit = principal * (rate / 100);

  // El cálculo coincide con el redondeo de 9 decimales del servidor.
  const accumulatedProfit = roundSC(
    Math.min(maximumProfit * progress, maximumProfit)
  );

  const alreadyWithdrawn = Math.max(
    Number(investment.profit_withdrawn) || 0,
    0
  );

  const pendingProfit = roundSC(
    Math.max(accumulatedProfit - alreadyWithdrawn, 0)
  );

  return {
    principal,
    progress,
    accumulatedProfit,
    alreadyWithdrawn,
    pendingProfit,
    total: principal + pendingProfit,
    maximum: principal + maximumProfit,
  };
}

export default function AutomaticInvestmentPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [balance, setBalance] = useState(0);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [investing, setInvesting] = useState(false);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  const [selectedWithdrawalId, setSelectedWithdrawalId] = useState<string | null>(null);
  const [showInvestForm, setShowInvestForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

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
          .select(
            "id, principal, rate, started_at, ends_at, status, profit_withdrawn"
          )
          .eq("user_id", user.id)
          .eq("status", "active")
          .order("started_at", { ascending: false }),
      ]);

      if (walletResult.error) {
        throw new Error("No se pudo cargar el crédito automático.");
      }

      if (investmentResult.error) {
        throw new Error("No se pudieron cargar las inversiones.");
      }

      setBalance(Number(walletResult.data?.balance || 0));
      setInvestments((investmentResult.data || []) as Investment[]);
    } catch (err: any) {
      setError(err?.message || "No se pudo cargar la información.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function initialLoad() {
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
          .select(
            "id, principal, rate, started_at, ends_at, status, profit_withdrawn"
          )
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
        setError("No se pudieron cargar las inversiones.");
      } else {
        setInvestments((investmentResult.data || []) as Investment[]);
      }

      setLoading(false);
    }

    initialLoad();

    return () => {
      active = false;
    };
  }, [router]);

  const selectedAmount = Math.max(Number(amount) || 0, 0);
  const selectedRate = getRate(selectedAmount);
  const estimatedProfit = selectedAmount * (selectedRate / 100);
  const estimatedTotal = selectedAmount + estimatedProfit;

  const totalInvested = useMemo(() => {
    return investments.reduce((total, investment) => {
      const value = getInvestmentValue(investment, now);
      return total + value.total;
    }, 0);
  }, [investments, now]);

  async function handleInvest() {
    setMessage("");
    setError("");

    if (investing) return;

    if (
      !selectedAmount ||
      !Number.isFinite(selectedAmount) ||
      selectedAmount < 1
    ) {
      setError("Introduce una cantidad válida de al menos 1 SC.");
      return;
    }

    if (!/^\d+(\.\d{1,6})?$/.test(amount.trim())) {
      setError("La cantidad debe tener como máximo 6 decimales.");
      return;
    }

    if (selectedAmount > balance) {
      setError("No tienes suficiente crédito en la billetera automática.");
      return;
    }

    setInvesting(true);

    try {
      const { data, error: investmentError } = await supabase.rpc(
        "sg_create_automatic_investment",
        {
          p_amount: selectedAmount,
        }
      );

      if (investmentError) {
        throw investmentError;
      }

      if (!data || data.success !== true) {
        throw new Error("No se pudo confirmar la inversión.");
      }

      setMessage(
        `¡Inversión registrada! Se descontaron ${formatSC(
          Number(data.amount)
        )} SC de tu billetera automática.`
      );

      setAmount("");
      setShowInvestForm(false);

      await loadData();
    } catch (err: any) {
      setError(
        err?.message || "Ocurrió un error al confirmar la inversión."
      );
    } finally {
      setInvesting(false);
    }
  }

  function openWithdrawalSummary(investment: Investment) {
    setMessage("");
    setError("");

    setSelectedWithdrawalId((current) =>
      current === investment.id ? null : investment.id
    );
  }

  async function confirmWithdraw(investment: Investment) {
    setMessage("");
    setError("");

    if (withdrawingId) return;

    const value = getInvestmentValue(investment, Date.now());
    const matured = isMatured(investment, Date.now());

    if (value.pendingProfit <= 0 && !matured) {
      setError("Todavía no tienes ganancias disponibles para retirar.");
      return;
    }

    if (value.pendingProfit <= 0 && matured && value.principal <= 0) {
      setError("No tienes cantidades disponibles para retirar.");
      return;
    }

    setWithdrawingId(investment.id);

    try {
      const { data, error: withdrawError } = await supabase.rpc(
        "sg_withdraw_automatic_investment",
        {
          p_investment_id: investment.id,
        }
      );

      if (withdrawError) {
        throw withdrawError;
      }

      if (!data || data.success !== true) {
        throw new Error("No se pudo completar el retiro.");
      }

      const profit = Number(data.profit_withdrawn || 0);
      const principal = Number(data.principal_returned || 0);
      const total = Number(data.total_credited || profit + principal);

      let confirmationMessage = `Retiro completado. Se acreditaron ${formatSC(
        total
      )} SC en tu billetera automática.`;

      if (principal > 0) {
        confirmationMessage += ` Incluye ${formatSC(
          principal
        )} SC de capital devuelto.`;
      } else {
        confirmationMessage += ` Ganancias retiradas: ${formatSC(
          profit
        )} SC. Tu capital continúa congelado.`;
      }

      setMessage(confirmationMessage);
      setSelectedWithdrawalId(null);

      await loadData();
    } catch (err: any) {
      setError(
        err?.message || "Ocurrió un error al retirar las cantidades disponibles."
      );
    } finally {
      setWithdrawingId(null);
    }
  }

  const cardBackground = isDark ? "#192333" : "#FFFFFF";
  const mutedColor = isDark ? "#A9B8CC" : "#64748b";

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "25px 18px 40px",
        background: isDark
          ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(60,100,180,0.10), transparent 40%), linear-gradient(145deg, #101722, #151F2D 48%, #101722)"
          : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(119,190,255,0.2), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
        color: isDark ? "#E8EEF8" : "#102d5c",
        fontFamily: "Arial, Helvetica, sans-serif",
        overflow: "hidden",
      }}
    >
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <header style={{ marginBottom: 30 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 15,
              marginBottom: 24,
            }}
          >
            <Link
              href="/investments"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 18px",
                borderRadius: 20,
                background: isDark
                  ? "rgba(32,45,64,0.8)"
                  : "rgba(255,255,255,0.8)",
                border: isDark
                  ? "1px solid #394A62"
                  : "1px solid #9AC2FF",
                color: isDark ? "#E8EEF8" : "#0751d8",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: 13,
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              }}
            >
              <span style={{ fontSize: 18, marginBottom: 2 }}>←</span>
              Regresar
            </Link>

            <div>
              <span
                style={{
                  color: isDark ? "#8BB8FF" : "#168aff",
                  fontSize: 10,
                  fontWeight: 900,
                  letterSpacing: 2,
                  display: "block",
                }}
              >
                SG INVEST
              </span>
              <h1
                style={{
                  margin: 0,
                  fontSize: 20,
                  fontWeight: 900,
                  letterSpacing: -0.5,
                }}
              >
                INVERSIÓN AUTOMÁTICA
              </h1>
            </div>
          </div>
        </header>

        <div style={{ display: "grid", gap: 15, marginBottom: 20 }}>
          <div
            style={{
              padding: "25px 20px",
              borderRadius: 24,
              background: isDark
                ? "linear-gradient(145deg, rgba(25,35,51,0.8), rgba(15,25,40,0.9))"
                : "linear-gradient(145deg, rgba(255,255,255,0.9), rgba(240,246,255,0.9))",
              border: isDark
                ? "1px solid rgba(87,149,245,0.3)"
                : "1px solid rgba(22,138,255,0.2)",
              boxShadow: isDark
                ? "0 10px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)"
                : "0 10px 30px rgba(30,85,160,0.08), inset 0 1px 0 #FFFFFF",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <span
              style={{
                color: isDark ? "#8BB8FF" : "#168aff",
                fontSize: 11,
                fontWeight: 900,
                letterSpacing: 1,
              }}
            >
              CAPITAL + GANANCIA PENDIENTE
            </span>

            <div
              style={{
                fontSize: "clamp(28px, 5vw, 36px)",
                fontWeight: 900,
                margin: "10px 0 5px 0",
                fontVariantNumeric: "tabular-nums",
                overflowWrap: "anywhere",
              }}
            >
              {loading ? "..." : formatSC(totalInvested)}{" "}
              <span style={{ fontSize: 18 }}>SC</span>
            </div>

            <span style={{ color: mutedColor, fontSize: 12 }}>
              Capital invertido más ganancias pendientes de retiro
            </span>
          </div>

          <div
            style={{
              padding: "25px 20px",
              borderRadius: 24,
              background: isDark
                ? "linear-gradient(145deg, rgba(20,45,45,0.8), rgba(10,30,30,0.9))"
                : "linear-gradient(145deg, rgba(240,255,250,0.9), rgba(220,250,240,0.9))",
              border: "1px solid rgba(16,185,129,0.3)",
              boxShadow: isDark
                ? "0 10px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)"
                : "0 10px 30px rgba(16,185,129,0.08), inset 0 1px 0 #FFFFFF",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <span
              style={{
                color: isDark ? "#34D399" : "#059669",
                fontSize: 11,
                fontWeight: 900,
                letterSpacing: 1,
              }}
            >
              CRÉDITO ACTUAL
            </span>
            <div
              style={{
                fontSize: "clamp(28px, 5vw, 36px)",
                fontWeight: 900,
                margin: "10px 0 5px 0",
                color: isDark ? "#FFFFFF" : "#064E3B",
              }}
            >
              {loading ? "..." : formatSC(balance)}{" "}
              <span style={{ fontSize: 18 }}>SC</span>
            </div>
            <span style={{ color: mutedColor, fontSize: 12 }}>
              Saldo disponible en tu billetera automática
            </span>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 15,
            marginBottom: 30,
          }}
        >
          <button
            onClick={() => {
              setShowInvestForm((current) => !current);
              setError("");
              setMessage("");
            }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: 16,
              borderRadius: 18,
              border: "none",
              background: "linear-gradient(135deg, #10B981, #047857)",
              color: "#ffffff",
              fontSize: 14,
              fontWeight: 900,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(16,185,129,0.3)",
            }}
          >
            <span style={{ fontSize: 20 }}>＋</span> INVERTIR
          </button>
        </div>

        {showInvestForm && (
          <div
            style={{
              padding: "25px 20px",
              borderRadius: 24,
              background: isDark
                ? "rgba(25,35,51,0.6)"
                : "rgba(255,255,255,0.9)",
              border: isDark
                ? "1px solid rgba(87,149,245,0.3)"
                : "1px solid rgba(190,215,250,0.75)",
              boxShadow: isDark
                ? "0 10px 30px rgba(0,0,0,0.2)"
                : "0 10px 30px rgba(30,85,160,0.1)",
              marginBottom: 25,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <div>
                <span
                  style={{
                    color: isDark ? "#8BB8FF" : "#168aff",
                    fontSize: 10,
                    fontWeight: 900,
                    letterSpacing: 1,
                  }}
                >
                  NUEVA INVERSIÓN
                </span>
                <h2 style={{ margin: "4px 0 0 0", fontSize: 20 }}>
                  Calculadora de inversión
                </h2>
              </div>

              <button
                onClick={() => setShowInvestForm(false)}
                style={{
                  background: isDark ? "rgba(255,255,255,0.1)" : "#F1F5F9",
                  border: "none",
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  color: isDark ? "#fff" : "#333",
                  fontSize: 20,
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <label
              style={{
                display: "block",
                color: mutedColor,
                fontSize: 13,
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              Capital que deseas invertir
            </label>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: isDark ? "#111B29" : "#F8FAFC",
                border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1",
                borderRadius: 16,
                padding: "0 18px",
                marginBottom: 10,
              }}
            >
              <input
                type="number"
                min="1"
                step="0.000001"
                placeholder="Ejemplo: 10"
                value={amount}
                disabled={investing}
                onChange={(event) => setAmount(event.target.value)}
                style={{
                  width: "100%",
                  height: 55,
                  border: "none",
                  background: "transparent",
                  color: isDark ? "#fff" : "#102d5c",
                  fontSize: 18,
                  fontWeight: 700,
                  outline: "none",
                }}
              />
              <span
                style={{
                  color: isDark ? "#8BB8FF" : "#168aff",
                  fontWeight: 900,
                }}
              >
                SC
              </span>
            </div>

            <p
              style={{
                color: mutedColor,
                fontSize: 12,
                margin: "0 0 20px 0",
              }}
            >
              Crédito disponible: {formatSC(balance)} SC
            </p>

            <div
              style={{
                background: isDark ? "rgba(10,15,25,0.5)" : "#F8FAFC",
                borderRadius: 16,
                padding: 20,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingBottom: 12,
                  borderBottom: isDark
                    ? "1px solid #303D50"
                    : "1px solid #E2E8F0",
                  fontSize: 13,
                  color: mutedColor,
                }}
              >
                <span>Capital inicial</span>
                <strong>{formatSC(selectedAmount)} SC</strong>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "12px 0",
                  borderBottom: isDark
                    ? "1px solid #303D50"
                    : "1px solid #E2E8F0",
                  fontSize: 13,
                  color: mutedColor,
                }}
              >
                <span>Porcentaje configurado</span>
                <strong>{selectedRate}%</strong>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "12px 0",
                  fontSize: 13,
                  color: mutedColor,
                }}
              >
                <span>Resultado teórico estimado</span>
                <strong style={{ color: "#10B981" }}>
                  +{formatSC(estimatedProfit)} SC
                </strong>
              </div>

              <div
                style={{
                  marginTop: 12,
                  paddingTop: 12,
                  borderTop: isDark
                    ? "1px solid #303D50"
                    : "1px solid #E2E8F0",
                }}
              >
                <span
                  style={{
                    display: "block",
                    fontSize: 13,
                    color: mutedColor,
                    marginBottom: 6,
                  }}
                >
                  Total teórico al finalizar 30 días
                </span>
                <strong style={{ fontSize: 22, color: "#10B981" }}>
                  {formatSC(estimatedTotal)} SC
                </strong>
              </div>
            </div>

            <button
              onClick={handleInvest}
              disabled={investing || loading}
              style={{
                width: "100%",
                padding: 18,
                borderRadius: 16,
                border: "none",
                background: investing
                  ? "#64748b"
                  : "linear-gradient(135deg, #168aff, #0751d8)",
                color: "#fff",
                fontSize: 14,
                fontWeight: 900,
                cursor: investing || loading ? "not-allowed" : "pointer",
                opacity: investing || loading ? 0.7 : 1,
              }}
            >
              {investing
                ? "PROCESANDO INVERSIÓN..."
                : "CONFIRMAR INVERSIÓN"}
            </button>

            <p
              style={{
                color: mutedColor,
                fontSize: 11,
                textAlign: "center",
                marginTop: 15,
                lineHeight: 1.5,
              }}
            >
              El importe confirmado se descontará de tu billetera automática.
              Las ganancias se calculan según el porcentaje configurado y el
              tiempo transcurrido. El retiro se procesa desde el servidor.
            </p>
          </div>
        )}

        {error && (
          <div
            style={{
              padding: 15,
              background: isDark ? "#331C1F" : "#FEF2F2",
              border: isDark ? "1px solid #4D262B" : "1px solid #FECACA",
              color: isDark ? "#FF8F9A" : "#DC2626",
              borderRadius: 14,
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 20,
            }}
          >
            {error}
          </div>
        )}

        {message && (
          <div
            style={{
              padding: 15,
              background: isDark ? "#142D22" : "#ECFDF5",
              border: isDark ? "1px solid #1D4A37" : "1px solid #A7F3D0",
              color: isDark ? "#35C997" : "#059669",
              borderRadius: 14,
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 20,
            }}
          >
            {message}
          </div>
        )}

        <div
          style={{
            padding: "25px 20px",
            borderRadius: 24,
            background: isDark
              ? "rgba(25,35,51,0.6)"
              : "rgba(255,255,255,0.8)",
            border: isDark
              ? "1px solid #303D50"
              : "1px solid rgba(190,215,250,0.75)",
            boxShadow: isDark
              ? "0 10px 30px rgba(0,0,0,0.15)"
              : "0 10px 30px rgba(30,85,160,0.08)",
            marginBottom: 25,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <div>
              <span
                style={{
                  color: isDark ? "#8BB8FF" : "#168aff",
                  fontSize: 10,
                  fontWeight: 900,
                  letterSpacing: 1,
                }}
              >
                TU ACTIVIDAD
              </span>
              <h2 style={{ margin: "4px 0 0 0", fontSize: 20 }}>
                Inversiones activas
              </h2>
            </div>

            <span
              style={{
                background: isDark ? "rgba(16,185,129,0.15)" : "#ECFDF5",
                color: "#10B981",
                padding: "6px 12px",
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 900,
                border: "1px solid rgba(16,185,129,0.3)",
              }}
            >
              {investments.length} ACTIVAS
            </span>
          </div>

          {loading ? (
            <div
              style={{
                padding: 30,
                textAlign: "center",
                color: mutedColor,
              }}
            >
              Cargando información...
            </div>
          ) : investments.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 20px",
                borderRadius: 20,
                border: isDark
                  ? "2px dashed #39485E"
                  : "2px dashed #CBD5E1",
                background: isDark ? "rgba(10,15,25,0.3)" : "#F8FAFC",
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: 18,
                  fontWeight: 900,
                  marginBottom: 8,
                  textAlign: "center",
                }}
              >
                No tienes inversiones activas
              </h3>
              <p
                style={{
                  margin: 0,
                  color: mutedColor,
                  fontSize: 13,
                  textAlign: "center",
                  maxWidth: 280,
                  lineHeight: 1.5,
                }}
              >
                Pulsa INVERTIR para consultar las condiciones y confirmar una
                inversión con el crédito de tu billetera automática.
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 15 }}>
              {investments.map((investment) => {
                const value = getInvestmentValue(investment, now);
                const principal = value.principal;
                const progress = value.progress;
                const matured = isMatured(investment, now);
                const endTime = getEndTime(investment);
                const withdrawing = withdrawingId === investment.id;
                const summaryOpen = selectedWithdrawalId === investment.id;

                return (
                  <div
                    key={investment.id}
                    style={{
                      padding: 20,
                      borderRadius: 18,
                      background: cardBackground,
                      border: isDark
                        ? "1px solid #303D50"
                        : "1px solid #E2E8F0",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                        marginBottom: 15,
                      }}
                    >
                      <div>
                        <span
                          style={{
                            color: isDark ? "#8BB8FF" : "#168aff",
                            fontSize: 10,
                            fontWeight: 900,
                            letterSpacing: 1,
                          }}
                        >
                          CAPITAL + GANANCIA PENDIENTE
                        </span>
                        <h3
                          style={{
                            margin: "4px 0 0 0",
                            fontSize: 20,
                            fontWeight: 900,
                            fontVariantNumeric: "tabular-nums",
                            overflowWrap: "anywhere",
                          }}
                        >
                          {formatSC(value.total)} SC
                        </h3>
                      </div>

                      <span
                        style={{
                          background: matured
                            ? "rgba(16,185,129,0.15)"
                            : isDark
                              ? "rgba(16,138,255,0.15)"
                              : "#EFF6FF",
                          color: matured ? "#10B981" : "#168aff",
                          padding: "6px 10px",
                          borderRadius: 12,
                          fontSize: 10,
                          fontWeight: 900,
                          textAlign: "center",
                        }}
                      >
                        {matured ? "VENCIDA" : "ACTIVA"}
                      </span>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 10,
                        marginBottom: 15,
                      }}
                    >
                      <div>
                        <span
                          style={{
                            display: "block",
                            fontSize: 11,
                            color: mutedColor,
                            marginBottom: 4,
                          }}
                        >
                          Capital inicial
                        </span>
                        <strong style={{ fontSize: 13 }}>
                          {formatSC(principal)} SC
                        </strong>
                      </div>

                      <div>
                        <span
                          style={{
                            display: "block",
                            fontSize: 11,
                            color: mutedColor,
                            marginBottom: 4,
                          }}
                        >
                          Porcentaje configurado
                        </span>
                        <strong style={{ fontSize: 13 }}>
                          {Number(investment.rate).toFixed(0)}%
                        </strong>
                      </div>

                      <div>
                        <span
                          style={{
                            display: "block",
                            fontSize: 11,
                            color: mutedColor,
                            marginBottom: 4,
                          }}
                        >
                          Ganancia acumulada
                        </span>
                        <strong style={{ fontSize: 13, color: "#10B981" }}>
                          +{formatSC(value.accumulatedProfit)} SC
                        </strong>
                      </div>

                      <div>
                        <span
                          style={{
                            display: "block",
                            fontSize: 11,
                            color: mutedColor,
                            marginBottom: 4,
                          }}
                        >
                          Ganancias ya retiradas
                        </span>
                        <strong style={{ fontSize: 13 }}>
                          {formatSC(value.alreadyWithdrawn)} SC
                        </strong>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 11,
                        color: mutedColor,
                        marginBottom: 8,
                      }}
                    >
                      <span>Periodo transcurrido</span>
                      <strong>{Math.round(progress * 100)}%</strong>
                    </div>

                    <div
                      style={{
                        height: 8,
                        background: isDark ? "#1E293B" : "#E2E8F0",
                        borderRadius: 4,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${progress * 100}%`,
                          height: "100%",
                          background:
                            "linear-gradient(90deg, #168aff, #10B981)",
                          borderRadius: 4,
                        }}
                      />
                    </div>

                    <span
                      style={{
                        display: "block",
                        marginTop: 12,
                        fontSize: 11,
                        color: mutedColor,
                      }}
                    >
                      Inicio:{" "}
                      {new Date(investment.started_at).toLocaleString()}
                    </span>

                    <span
                      style={{
                        display: "block",
                        marginTop: 5,
                        fontSize: 11,
                        color: mutedColor,
                      }}
                    >
                      Finalización:{" "}
                      {Number.isFinite(endTime)
                        ? new Date(endTime).toLocaleString()
                        : "Fecha no disponible"}
                    </span>

                    <div
                      style={{
                        marginTop: 18,
                        padding: 13,
                        borderRadius: 12,
                        background: isDark
                          ? "rgba(30,41,59,0.8)"
                          : "#F1F5F9",
                        border: isDark
                          ? "1px solid #39485E"
                          : "1px solid #CBD5E1",
                      }}
                    >
                      <strong
                        style={{
                          display: "block",
                          color: isDark ? "#CBD5E1" : "#475569",
                          fontSize: 12,
                          textAlign: "center",
                        }}
                      >
                        {matured
                          ? "INVERSIÓN VENCIDA"
                          : "CAPITAL CONGELADO"}
                      </strong>

                      <span
                        style={{
                          display: "block",
                          marginTop: 5,
                          color: mutedColor,
                          fontSize: 11,
                          textAlign: "center",
                          lineHeight: 1.5,
                        }}
                      >
                        {matured
                          ? "Ya puedes retirar las ganancias pendientes y el capital inicial."
                          : "Puedes retirar las ganancias disponibles. El capital original sigue congelado hasta cumplir 30 días."}
                      </span>
                    </div>

                    <button
                      onClick={() => openWithdrawalSummary(investment)}
                      disabled={!!withdrawingId || loading}
                      style={{
                        width: "100%",
                        marginTop: 14,
                        padding: 15,
                        borderRadius: 13,
                        border: "none",
                        background: withdrawing
                          ? "#64748b"
                          : "linear-gradient(135deg, #10B981, #047857)",
                        color: "#fff",
                        fontSize: 13,
                        fontWeight: 900,
                        cursor:
                          withdrawingId || loading
                            ? "not-allowed"
                            : "pointer",
                        opacity: withdrawingId || loading ? 0.7 : 1,
                      }}
                    >
                      {withdrawing
                        ? "PROCESANDO RETIRO..."
                        : summaryOpen
                          ? "CERRAR RESUMEN"
                          : "↓ RETIRAR"}
                    </button>

                    {summaryOpen && (
                      <div
                        style={{
                          marginTop: 15,
                          padding: 17,
                          borderRadius: 15,
                          background: isDark ? "#111B29" : "#F8FAFC",
                          border: isDark
                            ? "1px solid #39485E"
                            : "1px solid #CBD5E1",
                        }}
                      >
                        <h3
                          style={{
                            margin: "0 0 15px",
                            fontSize: 16,
                            fontWeight: 900,
                          }}
                        >
                          Resumen de retiro
                        </h3>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 10,
                            paddingBottom: 12,
                            borderBottom: isDark
                              ? "1px solid #303D50"
                              : "1px solid #E2E8F0",
                          }}
                        >
                          <span style={{ color: mutedColor, fontSize: 12 }}>
                            Cantidad congelada
                          </span>
                          <strong style={{ fontSize: 13 }}>
                            {matured ? "0.000000000" : formatSC(principal)} SC
                          </strong>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 10,
                            padding: "12px 0",
                            borderBottom: isDark
                              ? "1px solid #303D50"
                              : "1px solid #E2E8F0",
                          }}
                        >
                          <span style={{ color: mutedColor, fontSize: 12 }}>
                            Ganancia acumulada
                          </span>
                          <strong style={{ fontSize: 13 }}>
                            {formatSC(value.accumulatedProfit)} SC
                          </strong>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 10,
                            padding: "12px 0",
                            borderBottom: isDark
                              ? "1px solid #303D50"
                              : "1px solid #E2E8F0",
                          }}
                        >
                          <span style={{ color: mutedColor, fontSize: 12 }}>
                            Ganancias ya retiradas
                          </span>
                          <strong style={{ fontSize: 13 }}>
                            {formatSC(value.alreadyWithdrawn)} SC
                          </strong>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 10,
                            padding: "12px 0",
                            borderBottom: isDark
                              ? "1px solid #303D50"
                              : "1px solid #E2E8F0",
                          }}
                        >
                          <span style={{ color: mutedColor, fontSize: 12 }}>
                            Cantidad retirable
                          </span>
                          <strong
                            style={{
                              fontSize: 14,
                              color: "#10B981",
                            }}
                          >
                            {formatSC(value.pendingProfit)} SC
                          </strong>
                        </div>

                        {matured && (
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: 10,
                              padding: "12px 0",
                              borderBottom: isDark
                                ? "1px solid #303D50"
                                : "1px solid #E2E8F0",
                            }}
                          >
                            <span style={{ color: mutedColor, fontSize: 12 }}>
                              Capital que se devuelve
                            </span>
                            <strong style={{ fontSize: 13 }}>
                              {formatSC(principal)} SC
                            </strong>
                          </div>
                        )}

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 10,
                            paddingTop: 14,
                          }}
                        >
                          <strong style={{ fontSize: 13 }}>
                            Total que recibirás
                          </strong>
                          <strong
                            style={{
                              color: "#10B981",
                              fontSize: 17,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {formatSC(
                              value.pendingProfit +
                                (matured ? principal : 0)
                            )}{" "}
                            SC
                          </strong>
                        </div>

                        <p
                          style={{
                            color: mutedColor,
                            fontSize: 11,
                            lineHeight: 1.5,
                            margin: "13px 0",
                          }}
                        >
                          {matured
                            ? "La inversión cumplió los 30 días. Al confirmar, las ganancias pendientes y el capital se acreditarán en tu billetera automática."
                            : "Al confirmar, solo se acreditarán las ganancias pendientes. El capital original seguirá congelado hasta cumplir los 30 días."}
                        </p>

                        <button
                          onClick={() => confirmWithdraw(investment)}
                          disabled={
                            !!withdrawingId ||
                            (value.pendingProfit <= 0 && !matured)
                          }
                          style={{
                            width: "100%",
                            padding: 15,
                            borderRadius: 13,
                            border: "none",
                            background:
                              withdrawing ||
                              (value.pendingProfit <= 0 && !matured)
                                ? "#64748b"
                                : "linear-gradient(135deg, #168aff, #0751d8)",
                            color: "#fff",
                            fontSize: 13,
                            fontWeight: 900,
                            cursor:
                              withdrawingId ||
                              (value.pendingProfit <= 0 && !matured)
                                ? "not-allowed"
                                : "pointer",
                            opacity:
                              withdrawingId ||
                              (value.pendingProfit <= 0 && !matured)
                                ? 0.65
                                : 1,
                          }}
                        >
                          {withdrawing
                            ? "ACREDITANDO EN TU BILLETERA..."
                            : value.pendingProfit <= 0 && !matured
                              ? "SIN GANANCIAS DISPONIBLES"
                              : "CONFIRMAR RETIRO"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          style={{
            padding: "25px 20px",
            borderRadius: 24,
            background: isDark
              ? "rgba(25,35,51,0.6)"
              : "rgba(255,255,255,0.8)",
            border: isDark
              ? "1px solid #303D50"
              : "1px solid rgba(190,215,250,0.75)",
            marginBottom: 25,
          }}
        >
          <div style={{ marginBottom: 20 }}>
            <span
              style={{
                color: isDark ? "#8BB8FF" : "#168aff",
                fontSize: 10,
                fontWeight: 900,
                letterSpacing: 1,
              }}
            >
              TABLA INFORMATIVA
            </span>
            <h2 style={{ margin: "4px 0 0 0", fontSize: 20 }}>
              Porcentajes configurados
            </h2>
          </div>

          {[
            ["1 SC - 2.99 SC", "15%"],
            ["3 SC - 9.99 SC", "20%"],
            ["10 SC - 19.99 SC", "30%"],
            ["20 SC - 39.99 SC", "42%"],
            ["40 SC - 80 SC", "65%"],
            ["Más de 80 SC", "80%"],
          ].map(([range, rate], index) => (
            <div
              key={range}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "16px 0",
                borderBottom:
                  index !== 5
                    ? isDark
                      ? "1px solid #303D50"
                      : "1px solid #E2E8F0"
                    : "none",
              }}
            >
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: isDark ? "#E8EEF8" : "#102d5c",
                }}
              >
                {range}
              </span>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 900,
                  color: "#10B981",
                  background: isDark ? "rgba(16,185,129,0.1)" : "#ECFDF5",
                  padding: "4px 10px",
                  borderRadius: 8,
                }}
              >
                {rate}
              </span>
            </div>
          ))}
        </div>

        <div
          style={{
            padding: 20,
            borderRadius: 20,
            background: isDark ? "rgba(120,83,18,0.1)" : "#FFFBEB",
            border: isDark ? "1px solid #66512A" : "1px solid #FDE68A",
          }}
        >
          <strong
            style={{
              color: isDark ? "#FFD27B" : "#B45309",
              fontSize: 11,
              letterSpacing: 0.5,
            }}
          >
            IMPORTANTE
          </strong>
          <p
            style={{
              margin: "8px 0 0 0",
              color: isDark ? "#A9A9A9" : "#78350F",
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Las ganancias se calculan proporcionalmente durante los 30 días.
            Los retiros se acreditan en la billetera automática. Las ganancias
            ya retiradas no vuelven a estar disponibles. El capital inicial
            permanece congelado hasta la fecha de vencimiento.
          </p>
        </div>
      </div>
    </main>
  );
}
