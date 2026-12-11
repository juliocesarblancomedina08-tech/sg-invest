"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

type WalletType = "main" | "trading" | "automatic";

type Wallet = {
  wallet_type: WalletType;
  balance: number | string;
};

const walletNames: Record<WalletType, string> = {
  main: "Billetera principal",
  trading: "Billetera trading",
  automatic: "Inversión automática",
};

function formatSC(value: number) {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(value);
}

export default function WalletsPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [userId, setUserId] = useState("");
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [fromWallet, setFromWallet] = useState<WalletType>("main");
  const [toWallet, setToWallet] = useState<WalletType>("trading");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [transferring, setTransferring] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadWallets = useCallback(async (id: string) => {
    const { data, error } = await supabase
      .from("sg_wallets")
      .select("wallet_type, balance")
      .eq("user_id", id);

    if (error) {
      setError("No se pudieron cargar las billeteras.");
      return;
    }

    setWallets((data || []) as Wallet[]);
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error || !data.session?.user) {
        router.replace("/login");
        return;
      }

      const id = data.session.user.id;
      setUserId(id);
      await loadWallets(id);

      if (active) setLoading(false);
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, loadWallets]);

  const getBalance = (type: WalletType) => {
    const wallet = wallets.find((item) => item.wallet_type === type);
    return Number(wallet?.balance || 0);
  };

  const handleTransfer = async () => {
    setError("");
    setSuccess("");

    const numericAmount = Number(amount);

    if (!userId) {
      setError("Debes iniciar sesión.");
      return;
    }

    if (fromWallet === toWallet) {
      setError("Selecciona dos billeteras diferentes.");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Introduce una cantidad válida.");
      return;
    }

    if (numericAmount > getBalance(fromWallet)) {
      setError("No tienes suficiente saldo en la billetera de origen.");
      return;
    }

    setTransferring(true);

    const { data, error: transferError } = await supabase.rpc(
      "sg_transfer_wallet",
      {
        p_from_wallet: fromWallet,
        p_to_wallet: toWallet,
        p_amount: numericAmount,
      }
    );

    setTransferring(false);

    if (transferError || data?.error) {
      setError(
        data?.error || transferError?.message || "No se pudo completar la transferencia."
      );
      return;
    }

    setAmount("");
    setSuccess("Transferencia realizada correctamente.");
    await loadWallets(userId);
  };

  // ICONOS SVG PREMIUM
  const WalletIcon = ({ type }: { type: WalletType }) => {
    if (type === "main") {
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="gradMain" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00D2FF" />
              <stop offset="100%" stopColor="#0052D4" />
            </linearGradient>
          </defs>
          <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="url(#gradMain)" />
          <path d="M2 17L12 22L22 17" stroke="url(#gradMain)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M2 12L12 17L22 12" stroke="url(#gradMain)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (type === "trading") {
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="gradTrading" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <path d="M3 17L9 11L13 15L21 7" stroke="url(#gradTrading)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 7H21V13" stroke="url(#gradTrading)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gradAuto" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6B21A8" />
          </linearGradient>
        </defs>
        <rect x="5" y="7" width="14" height="12" rx="3" stroke="url(#gradAuto)" strokeWidth="2" />
        <path d="M9 3V7M15 3V7" stroke="url(#gradAuto)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="9" cy="13" r="1.5" fill="url(#gradAuto)" />
        <circle cx="15" cy="13" r="1.5" fill="url(#gradAuto)" />
        <path d="M9 17H15" stroke="url(#gradAuto)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  };

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: "25px 18px 60px",
      background: isDark
        ? "radial-gradient(ellipse at 10% 0%, #163d70 0%, transparent 42%), radial-gradient(ellipse at 100% 50%, #102d52 0%, transparent 38%), #07111f"
        : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(119,190,255,0.2), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
      color: isDark ? "#f8fafc" : "#102d5c",
      fontFamily: "Arial, Helvetica, sans-serif",
      overflow: "hidden",
    }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        
        {/* HEADER */}
        <header style={{ marginBottom: 30 }}>
          <Link href="/dashboard" style={{
            display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20,
            background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)",
            border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF",
            color: isDark ? "#E8EEF8" : "#0751d8", textDecoration: "none", fontWeight: 700, fontSize: 13,
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)", marginBottom: 24
          }}>
            <span style={{ fontSize: 18 }}>←</span> Volver
          </Link>

          <div>
            <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 11, fontWeight: 900, letterSpacing: 2 }}>SG INVEST</span>
            <h1 style={{ margin: "8px 0", fontSize: "clamp(28px, 6vw, 38px)", fontWeight: 900, letterSpacing: -1 }}>Mis billeteras</h1>
            <p style={{ color: isDark ? "#94a3b8" : "#526d94", margin: 0, fontSize: 14 }}>Administra tus saldos de demostración.</p>
          </div>
        </header>

        {/* TARJETAS DE BILLETERAS */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {(["main", "trading", "automatic"] as WalletType[]).map((type) => (
            <article key={type} style={{
              padding: 24,
              borderRadius: 24,
              background: isDark ? "linear-gradient(145deg, rgba(25,35,51,0.8), rgba(15,25,40,0.9))" : "rgba(255,255,255,0.85)",
              border: isDark ? "1px solid rgba(87,149,245,0.2)" : "1px solid rgba(190,215,250,0.75)",
              boxShadow: isDark ? "0 15px 35px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)" : "0 15px 35px rgba(30,85,160,0.08), inset 0 1px 0 #FFFFFF",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              position: "relative",
              overflow: "hidden"
            }}>
              {/* Brillo superior */}
              <div style={{ position: "absolute", top: -50, right: -50, width: 150, height: 150, background: "radial-gradient(circle, rgba(22,138,255,0.15), transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: isDark ? "rgba(255,255,255,0.05)" : "#F0F6FF", display: "grid", placeItems: "center", border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #D0E5FF" }}>
                  <WalletIcon type={type} />
                </div>
                <span style={{ color: "#10B981", fontSize: 10, fontWeight: 900, letterSpacing: 1, background: "rgba(16,185,129,0.1)", padding: "4px 8px", borderRadius: 6 }}>ACTIVA</span>
              </div>

              <h2 style={{ margin: "20px 0 8px", fontSize: 14, color: isDark ? "#A9B8CC" : "#526d94", fontWeight: 700, position: "relative", zIndex: 1 }}>{walletNames[type]}</h2>
              <strong style={{ display: "block", fontSize: "clamp(22px, 4vw, 28px)", fontWeight: 900, color: isDark ? "#FFFFFF" : "#092b68", overflowWrap: "anywhere", position: "relative", zIndex: 1 }}>
                {formatSC(getBalance(type))} <span style={{ fontSize: 16, color: isDark ? "#8BB8FF" : "#168aff" }}>SC</span>
              </strong>
              <span style={{ display: "block", marginTop: 10, color: isDark ? "#64748b" : "#94a3b8", fontSize: 11, position: "relative", zIndex: 1 }}>Saldo ficticio de demostración</span>
            </article>
          ))}
        </section>

        {/* TARJETA DE TRANSFERENCIA */}
        <section style={{
          maxWidth: 600,
          margin: "30px auto 0",
          padding: 30,
          borderRadius: 28,
          background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.7)",
          border: isDark ? "1px solid rgba(87,149,245,0.3)" : "1px solid rgba(22,138,255,0.2)",
          boxShadow: isDark ? "0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)" : "0 20px 40px rgba(30,85,160,0.08), inset 0 1px 0 rgba(255,255,255,1)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 15, marginBottom: 25 }}>
            <div style={{ width: 50, height: 50, borderRadius: 16, background: "linear-gradient(135deg, #168aff, #0751d8)", display: "grid", placeItems: "center", boxShadow: "0 8px 20px rgba(22,138,255,0.3)" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10H3V6"/><path d="M17 14H21V18"/><path d="M21 6L14 13"/><path d="M3 18L10 11"/></svg>
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>Transferir SC</h2>
              <p style={{ margin: "4px 0 0", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13 }}>Mueve saldo entre tus propias billeteras.</p>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
            <div>
              <label style={{ display: "block", color: isDark ? "#E8EEF8" : "#102d5c", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Desde</label>
              <div style={{ position: "relative" }}>
                <select
                  value={fromWallet}
                  onChange={(event) => setFromWallet(event.target.value as WalletType)}
                  style={{
                    width: "100%", minHeight: 52, padding: "0 16px", appearance: "none",
                    border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1",
                    borderRadius: 14, background: isDark ? "#111B29" : "#F8FAFC",
                    color: isDark ? "#FFFFFF" : "#102d5c", fontSize: 14, outline: "none", fontWeight: 600
                  }}
                >
                  {(["main", "trading", "automatic"] as WalletType[]).map((type) => (
                    <option value={type} key={type}>{walletNames[type]} — {formatSC(getBalance(type))} SC</option>
                  ))}
                </select>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#64748b"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>
            </div>

            <div>
              <label style={{ display: "block", color: isDark ? "#E8EEF8" : "#102d5c", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Hacia</label>
              <div style={{ position: "relative" }}>
                <select
                  value={toWallet}
                  onChange={(event) => setToWallet(event.target.value as WalletType)}
                  style={{
                    width: "100%", minHeight: 52, padding: "0 16px", appearance: "none",
                    border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1",
                    borderRadius: 14, background: isDark ? "#111B29" : "#F8FAFC",
                    color: isDark ? "#FFFFFF" : "#102d5c", fontSize: 14, outline: "none", fontWeight: 600
                  }}
                >
                  {(["main", "trading", "automatic"] as WalletType[]).map((type) => (
                    <option value={type} key={type}>{walletNames[type]}</option>
                  ))}
                </select>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#64748b"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>
            </div>

            <div>
              <label style={{ display: "block", color: isDark ? "#E8EEF8" : "#102d5c", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Cantidad de SC</label>
              <input
                type="number"
                min="0"
                step="0.000001"
                placeholder="Ejemplo: 10"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                style={{
                  width: "100%", minHeight: 52, padding: "0 16px",
                  border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1",
                  borderRadius: 14, background: isDark ? "#111B29" : "#F8FAFC",
                  color: isDark ? "#FFFFFF" : "#102d5c", fontSize: 16, outline: "none", fontWeight: 700
                }}
              />
              <span style={{ display: "block", marginTop: 8, color: isDark ? "#8291A8" : "#64748b", fontSize: 12, fontWeight: 600 }}>
                Disponible: <span style={{ color: isDark ? "#8BB8FF" : "#168aff" }}>{formatSC(getBalance(fromWallet))} SC</span>
              </span>
            </div>
          </div>

          {/* PREVISUALIZACIÓN */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "16px 20px", marginTop: 20, marginBottom: 20,
            borderRadius: 16, background: isDark ? "rgba(10,15,25,0.6)" : "#F0F6FF",
            border: isDark ? "1px solid #2A4B6B" : "1px solid #D0E5FF"
          }}>
            <span style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13, fontWeight: 600 }}>Saldo restante estimado</span>
            <strong style={{ color: "#168aff", fontSize: 16 }}>
              {formatSC(Math.max(0, getBalance(fromWallet) - (Number(amount) || 0)))} SC
            </strong>
          </div>

          {/* MENSAJES */}
          {error && <div style={{ padding: 14, background: isDark ? "#331C1F" : "#FEF2F2", border: isDark ? "1px solid #4D262B" : "1px solid #FECACA", color: isDark ? "#FF8F9A" : "#DC2626", borderRadius: 14, fontSize: 13, fontWeight: 600, marginBottom: 15 }}>{error}</div>}
          {success && <div style={{ padding: 14, background: isDark ? "#142D22" : "#ECFDF5", border: isDark ? "1px solid #1D4A37" : "1px solid #A7F3D0", color: isDark ? "#35C997" : "#059669", borderRadius: 14, fontSize: 13, fontWeight: 600, marginBottom: 15 }}>{success}</div>}

          <button
            onClick={handleTransfer}
            disabled={transferring}
            style={{
              width: "100%", padding: 18, border: "none", borderRadius: 16,
              background: transferring ? (isDark ? "#293B55" : "#E2E8F0") : "linear-gradient(135deg, #168aff, #0751d8)",
              color: transferring ? (isDark ? "#8291A8" : "#94a3b8") : "#ffffff",
              fontSize: 14, fontWeight: 900, letterSpacing: 1, cursor: transferring ? "not-allowed" : "pointer",
              boxShadow: transferring ? "none" : "0 10px 25px rgba(22,138,255,0.3)",
              transition: "all 0.3s"
            }}
          >
            {transferring ? "PROCESANDO..." : "CONFIRMAR TRANSFERENCIA"}
          </button>

          <p style={{ marginTop: 20, color: isDark ? "#64748b" : "#94a3b8", fontSize: 11, lineHeight: 1.6, textAlign: "center" }}>
            Las transferencias solo mueven créditos ficticios dentro de esta demostración. No representan dinero real.
          </p>
        </section>
      </div>
    </main>
  );
}
