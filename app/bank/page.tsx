"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import SkeletonLoader from "../components/SkeletonLoader";
import { useTheme } from "../theme-provider";

export default function BankPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [ready, setReady] = useState(false);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      setReady(true);
    }

    checkSession();
  }, [router]);

  const numericAmount = Number(amount);
  const validAmount =
    amount.trim() !== "" &&
    Number.isFinite(numericAmount) &&
    numericAmount >= 1 &&
    numericAmount <= 1000;

  function handleConfirm() {
    setError("");

    if (!validAmount) {
      setError("Introduce una cantidad entre 1 y 1000 USDT.");
      return;
    }

    router.push(
      `/bank/details?amount=${encodeURIComponent(
        numericAmount.toFixed(2)
      )}`
    );
  }

  if (!ready) {
    return <SkeletonLoader />;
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
      <div style={{ maxWidth: 650, margin: "0 auto" }}>
        
        {/* HEADER PREMIUM */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30, paddingBottom: 20, borderBottom: isDark ? "1px solid #303D50" : "1px solid #E0EDFF" }}>
          <button
            onClick={() => router.push("/dashboard")}
            style={{
              display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20,
              background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)",
              border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF",
              color: isDark ? "#E8EEF8" : "#0751d8", fontWeight: 700, fontSize: 13, cursor: "pointer",
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)", transition: "all 0.2s"
            }}
          >
            <span style={{ fontSize: 18, marginBottom: 2 }}>←</span> Regresar
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg, #168aff, #0751d8)", display: "grid", placeItems: "center", color: "#fff", fontWeight: 900, fontSize: 14, boxShadow: "0 4px 12px rgba(22,138,255,0.4)" }}>SG</div>
            <span style={{ fontWeight: 900, letterSpacing: 0.5, color: isDark ? "#E8EEF8" : "#092b68", fontSize: 14 }}>SG <span style={{color: "#168aff"}}>INVEST</span></span>
          </div>
        </header>

        {/* TÍTULOS */}
        <div style={{ marginBottom: 25 }}>
          <p style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 11, fontWeight: 800, letterSpacing: 2, margin: "0 0 10px 0" }}>CENTRO DE OPERACIONES</p>
          <h1 style={{ fontSize: 34, fontWeight: 900, margin: 0, letterSpacing: -1 }}>Agregar crédito</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, marginTop: 8 }}>Selecciona el método y consulta el resumen de esta demostración.</p>
        </div>

        {/* TARJETA PRINCIPAL */}
        <div style={{
          background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.7)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          border: isDark ? "1px solid rgba(87,149,245,0.3)" : "1px solid rgba(22,138,255,0.2)",
          borderRadius: 28, padding: "30px 25px",
          boxShadow: isDark ? "0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)" : "0 20px 40px rgba(30,85,160,0.08), inset 0 1px 0 rgba(255,255,255,1)"
        }}>

          {/* PASO 01 */}
          <div style={{ display: "flex", gap: 15, marginBottom: 20 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg, #168aff, #0751d8)", display: "grid", placeItems: "center", color: "#fff", fontWeight: 900, fontSize: 15, boxShadow: "0 5px 15px rgba(22,138,255,0.3)", flexShrink: 0 }}>01</div>
            <div>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 900, letterSpacing: 0.5 }}>SELECCIONE MÉTODO DE PAGO</h3>
              <p style={{ margin: "4px 0 0", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12 }}>Método disponible en la demostración</p>
            </div>
          </div>

          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px",
            borderRadius: 18, background: isDark ? "rgba(15,25,40,0.8)" : "#F8FAFC",
            border: "2px solid #168aff", boxShadow: "0 0 20px rgba(22,138,255,0.15)"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
              <div style={{ width: 45, height: 45, borderRadius: 14, background: "linear-gradient(135deg, #1A8F5F, #0E5C3B)", display: "grid", placeItems: "center", boxShadow: "0 4px 10px rgba(0,0,0,0.2)" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffffff"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.5 14.5h-3v-2h3v2zm0-4h-3v-3.5h-2.5v-2h8v2h-2.5v3.5z"/></svg>
              </div>
              <div>
                <strong style={{ fontSize: 15, display: "block" }}>USDT</strong>
                <span style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12 }}>Red BEP20 · Vista de demostración</span>
              </div>
            </div>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#168aff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>

          <hr style={{ border: "none", height: 1, background: isDark ? "#303D50" : "#E2E8F0", margin: "30px 0" }} />

          {/* PASO 02 */}
          <div style={{ display: "flex", gap: 15, marginBottom: 20 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: isDark ? "#202D40" : "#EAF3FF", display: "grid", placeItems: "center", color: isDark ? "#8BB8FF" : "#0751d8", fontWeight: 900, fontSize: 15, flexShrink: 0 }}>02</div>
            <div>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 900, letterSpacing: 0.5 }}>INDICA LA CANTIDAD</h3>
              <p style={{ margin: "4px 0 0", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12 }}>Introduce una cantidad para continuar</p>
            </div>
          </div>

          <label style={{ display: "block", color: isDark ? "#8291A8" : "#64748b", fontSize: 11, fontWeight: 700, marginBottom: 10, letterSpacing: 1 }}>CANTIDAD ILUSTRATIVA</label>
          
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: isDark ? "rgba(10,15,25,0.6)" : "#FFFFFF",
            border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1",
            borderRadius: 18, padding: "15px 20px", marginBottom: 10,
            transition: "all 0.3s", boxShadow: isDark ? "inset 0 2px 4px rgba(0,0,0,0.2)" : "inset 0 2px 4px rgba(0,0,0,0.02)"
          }}>
            <input 
              type="number"
              min="1"
              max="1000"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              style={{ border: "none", background: "transparent", color: isDark ? "#FFFFFF" : "#102d5c", fontSize: 32, fontWeight: 900, outline: "none", width: "100%", padding: 0 }}
            />
            <span style={{ fontSize: 16, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>USDT</span>
          </div>
          <p style={{ color: isDark ? "#8291A8" : "#64748b", fontSize: 11, margin: 0 }}>Cantidad de ejemplo: mínimo 1 y máximo 1000.</p>

          {amount.trim() !== "" && validAmount && (
            <div style={{ marginTop: 20, padding: 18, background: isDark ? "rgba(22,138,255,0.05)" : "#F0F6FF", border: isDark ? "1px solid #2A4B6B" : "1px solid #9AC2FF", borderRadius: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: isDark ? "#8BB8FF" : "#0751d8", letterSpacing: 0.5 }}>RESUMEN ILUSTRATIVO</span>
                <span style={{ fontSize: 9, fontWeight: 900, background: isDark ? "#173B56" : "#D0E5FF", color: isDark ? "#54CEFF" : "#0751d8", padding: "3px 8px", borderRadius: 6 }}>DEMO</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: isDark ? "#A9B8CC" : "#64748b" }}>Cantidad indicada</span>
                <strong style={{ fontSize: 13, color: isDark ? "#E8EEF8" : "#102d5c" }}>{numericAmount.toFixed(2)} USDT</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ fontSize: 12, color: isDark ? "#A9B8CC" : "#64748b" }}>Equivalencia de ejemplo</span>
                <strong style={{ fontSize: 15, color: "#168aff" }}>{numericAmount.toFixed(2)} SC</strong>
              </div>
              <p style={{ margin: 0, fontSize: 10, color: isDark ? "#8291A8" : "#64748b", lineHeight: 1.5, borderTop: isDark ? "1px solid #2A4B6B" : "1px solid #D0E5FF", paddingTop: 12 }}>
                La equivalencia 1:1 es únicamente ilustrativa. No representa un tipo de cambio ni acredita saldo.
              </p>
            </div>
          )}

          {error && <div style={{ marginTop: 15, padding: 12, background: isDark ? "#331C1F" : "#FEF2F2", border: isDark ? "1px solid #4D262B" : "1px solid #FECACA", color: isDark ? "#FF8F9A" : "#DC2626", borderRadius: 12, fontSize: 12 }}>{error}</div>}

          <button
            onClick={handleConfirm}
            disabled={!validAmount}
            style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              marginTop: 25, padding: 18, borderRadius: 18, border: "none",
              background: validAmount ? "linear-gradient(135deg, #168aff, #0751d8)" : (isDark ? "#293B55" : "#E2E8F0"),
              color: validAmount ? "#ffffff" : (isDark ? "#8291A8" : "#94a3b8"),
              fontSize: 14, fontWeight: 900, letterSpacing: 1, cursor: validAmount ? "pointer" : "not-allowed",
              boxShadow: validAmount ? "0 10px 25px rgba(22,138,255,0.4)" : "none", transition: "all 0.3s"
            }}
          >
            CONTINUAR <span style={{ fontSize: 20 }}>→</span>
          </button>

          <div style={{ display: "flex", gap: 10, marginTop: 25, padding: "15px", background: isDark ? "rgba(20,30,45,0.5)" : "#F8FAFC", borderRadius: 14, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#168aff"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            <p style={{ margin: 0, color: isDark ? "#A9B8CC" : "#64748b", fontSize: 11, lineHeight: 1.5 }}>Esta pantalla es una demostración. No se realizan pagos ni se modifica el saldo de tu cuenta.</p>
          </div>
        </div>

        <p style={{ textAlign: "center", color: isDark ? "#8291A8" : "#94a3b8", fontSize: 10, marginTop: 30, letterSpacing: 2 }}>SG INVEST · SILVER COIN (SC)</p>
      </div>
    </main>
  );
}
