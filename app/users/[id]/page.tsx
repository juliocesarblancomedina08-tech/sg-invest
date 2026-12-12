"use client";

// CORRECCIÓN: Se agregó un punto más a la ruta (../../../) porque estamos más adentro en las carpetas
import { useTheme } from "../../../theme-provider";
import { useRouter } from "next/navigation";

export default function PublicProfilePage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const router = useRouter();

  // DATOS DE PRUEBA (Luego los buscas en Supabase con el ID de la URL)
  const friendData = {
    name: "Juan Díaz",
    badge: "Pro Trader",
    badgeIcon: "👑",
    tradingVolume: "1,250 SC",
    winRate: "68%",
    totalTrades: 145,
    botInvested: "500 SC",
  };

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        
        <button onClick={() => router.back()} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20, background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", color: isDark ? "#E8EEF8" : "#0751d8", fontWeight: 700, fontSize: 13, cursor: "pointer", marginBottom: 30 }}>
          <span style={{ fontSize: 18 }}>←</span> Volver a amigos
        </button>

        {/* TARJETA DE PERFIL DEL AMIGO */}
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div style={{ width: 110, height: 110, borderRadius: "50%", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontSize: 45, fontWeight: 900, margin: "0 auto 15px", border: "4px solid #FFFFFF", boxShadow: "0 10px 25px rgba(16,91,220,0.3)" }}>
            {friendData.name.charAt(0)}
          </div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{friendData.name}</h1>
          
          {/* Insignia equipada por el amigo */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: isDark ? "rgba(255,215,0,0.1)" : "#FFFBEB", padding: "8px 16px", borderRadius: 20, marginTop: 12, border: "1px solid #F59E0B", fontSize: 14, fontWeight: 900, color: "#D97706" }}>
            <span>{friendData.badgeIcon}</span> {friendData.badge}
          </div>
        </div>

        {/* ESTADÍSTICAS DEL AMIGO */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15 }}>
          
          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 22, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", textAlign: "center" }}>
            <span style={{ display: "block", fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>VOLUMEN TRADING</span>
            <strong style={{ display: "block", fontSize: 24, fontWeight: 900, marginTop: 10, color: "#168aff" }}>{friendData.tradingVolume}</strong>
          </div>

          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 22, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", textAlign: "center" }}>
            <span style={{ display: "block", fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>TASA DE ACIERTO</span>
            <strong style={{ display: "block", fontSize: 24, fontWeight: 900, marginTop: 10, color: "#10B981" }}>{friendData.winRate}</strong>
          </div>

          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 22, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", textAlign: "center" }}>
            <span style={{ display: "block", fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>OPERACIONES</span>
            <strong style={{ display: "block", fontSize: 24, fontWeight: 900, marginTop: 10 }}>{friendData.totalTrades}</strong>
          </div>

          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 22, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", textAlign: "center" }}>
            <span style={{ display: "block", fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>BOTS ACTIVOS</span>
            <strong style={{ display: "block", fontSize: 24, fontWeight: 900, marginTop: 10, color: "#8B5CF6" }}>{friendData.botInvested}</strong>
          </div>

        </div>

      </div>
    </main>
  );
        }
