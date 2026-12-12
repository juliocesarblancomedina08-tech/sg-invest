"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

type AchievementStatus = "locked" | "in_progress" | "unclaimed" | "claimed";
type Category = "all" | "trading" | "deposits" | "special";

type Achievement = {
  id: string;
  title: string;
  description: string;
  reward: string;
  progress: number;
  target: number;
  status: AchievementStatus;
  category: Category;
  iconType: "trade" | "deposit" | "fire" | "star" | "shield" | "chest" | "novato" | "pro_trader";
  isLootBox?: boolean;
};

const mockAchievements: Achievement[] = [
  // --- INSIGNIAS ESPECIALES ---
  {
    id: "badge_novato",
    title: "Novato",
    description: "Realiza tu primera operación en el mercado de trading.",
    reward: "Insignia Novato",
    progress: 0,
    target: 1,
    status: "locked",
    category: "trading",
    iconType: "novato",
  },
  {
    id: "badge_pro",
    title: "Pro Trader",
    description: "Completa 15 operaciones de trading con ganancias.",
    reward: "Insignia Pro Trader",
    progress: 0,
    target: 15,
    status: "locked",
    category: "trading",
    iconType: "pro_trader",
  },
  // --- LOGROS NORMALES ---
  {
    id: "1",
    title: "Primer Paso",
    description: "Realiza tu primer trade en SG INVEST.",
    reward: "1 SC",
    progress: 0,
    target: 1,
    status: "locked",
    category: "trading",
    iconType: "trade",
  },
  {
    id: "2",
    title: "Bienvenido a Bordo",
    description: "Realiza tu primera recarga en la billetera.",
    reward: "2 SC extra",
    progress: 0,
    target: 1,
    status: "locked",
    category: "deposits",
    iconType: "deposit",
  },
  {
    id: "3",
    title: "Cazador de Tesoros",
    description: "Realiza 5 trades en SG INVEST.",
    reward: "Cofre Sorpresa",
    progress: 0,
    target: 5,
    status: "locked",
    category: "trading",
    iconType: "chest",
    isLootBox: true,
  }
];

export default function AchievementsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [filter, setFilter] = useState<Category>("all");
  const [achievements, setAchievements] = useState(mockAchievements);
  const [loading] = useState(false);

  const [showChestModal, setShowChestModal] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [chestPrize, setChestPrize] = useState<{ title: string; color: string; icon: string } | null>(null);
  const [activeChestId, setActiveChestId] = useState<string | null>(null);

  const handleClaim = (id: string, isLootBox?: boolean) => {
    if (isLootBox) {
      setActiveChestId(id);
      setShowChestModal(true);
      setIsOpening(false);
      setChestPrize(null);
    } else {
      setAchievements(prev => prev.map(ach => ach.id === id ? { ...ach, status: "claimed" } : ach));
    }
  };

  const openChest = () => {
    setIsOpening(true);
    setTimeout(() => {
      const roll = Math.random() * 100;
      let prize = { title: "", color: "", icon: "" };

      if (roll < 15) prize = { title: "0.5 SC", color: "#10B981", icon: "💰" };
      else if (roll < 35) prize = { title: "1.0 SC", color: "#10B981", icon: "💰" };
      else if (roll < 50) prize = { title: "2.0 SC", color: "#3B82F6", icon: "💎" };
      else if (roll < 70) prize = { title: "Multiplicador x1.2", color: "#8B5CF6", icon: "⚡" };
      else if (roll < 88) prize = { title: "Escudo de Pérdida", color: "#F59E0B", icon: "🛡️" };
      else if (roll < 98) prize = { title: "Multiplicador x1.5", color: "#EC4899", icon: "🔥" };
      else prize = { title: "5.0 SC", color: "#FFD700", icon: "👑" };

      setChestPrize(prize);
      setIsOpening(false);
      if (activeChestId) setAchievements(prev => prev.map(ach => ach.id === activeChestId ? { ...ach, status: "claimed" } : ach));
    }, 2000);
  };

  if (loading) return <SkeletonLoader />;

  const filteredAchievements = filter === "all" ? achievements : achievements.filter(a => a.category === filter);

  const getCategoryName = (cat: Category) => {
    switch (cat) {
      case "trading": return "Trading";
      case "deposits": return "Recargas";
      case "special": return "Especiales";
      default: return "Todos";
    }
  };

  // --- ESTILOS ÚNICOS PARA LAS INSIGNIAS ---
  const getIcon = (type: string, status: AchievementStatus) => {
    const isLocked = status === "locked";
    
    // 1. Estilo para NOVATO (Cobre/Bronce, Brillo suave)
    if (type === "novato") {
      return (
        <div style={{
          width: 55, height: 55, borderRadius: "50%",
          background: isLocked ? (isDark ? "#2A1B1F" : "#F1F5F9") : "linear-gradient(135deg, #B45309, #78350F)",
          display: "grid", placeItems: "center",
          border: isLocked ? "2px dashed #4A2B33" : "2px solid #FCD34D",
          boxShadow: isLocked ? "none" : "0 0 15px rgba(180, 83, 9, 0.4)",
          position: "relative", overflow: "hidden"
        }}>
          {!isLocked && <div style={{ position: "absolute", top: -10, left: -10, width: 30, height: 30, background: "rgba(255,255,255,0.2)", transform: "rotate(45deg)" }} />}
          <span style={{ fontSize: 28, filter: isLocked ? "grayscale(100%) opacity(0.5)" : "drop-shadow(0 2px 4px rgba(0,0,0,0.5))" }}>🌱</span>
        </div>
      );
    }

    // 2. Estilo para PRO TRADER (Oro/Diamante, Brillo intenso giratorio)
    if (type === "pro_trader") {
      return (
        <div style={{
          width: 55, height: 55, borderRadius: 16,
          background: isLocked ? (isDark ? "#2A2A1F" : "#F1F5F9") : "linear-gradient(135deg, #FCD34D, #B45309, #FCD34D)",
          display: "grid", placeItems: "center",
          border: isLocked ? "2px dashed #4D3E1D" : "2px solid #FFFFFF",
          boxShadow: isLocked ? "none" : "0 0 20px rgba(252, 211, 77, 0.5)",
          position: "relative", overflow: "hidden"
        }}>
          <span style={{ fontSize: 28, filter: isLocked ? "grayscale(100%) opacity(0.5)" : "drop-shadow(0 0 8px rgba(255,255,255,0.8))" }}>👑</span>
        </div>
      );
    }

    // Estilos normales para el resto
    const color = isLocked ? (isDark ? "#475569" : "#CBD5E1") : "#FFFFFF";
    const bgColor = 
      isLocked ? (isDark ? "rgba(71, 85, 105, 0.2)" : "#F1F5F9") :
      type === "trade" ? "linear-gradient(135deg, #10B981, #047857)" :
      type === "deposit" ? "linear-gradient(135deg, #3B82F6, #1D4ED8)" :
      type === "fire" ? "linear-gradient(135deg, #F59E0B, #B45309)" :
      type === "shield" ? "linear-gradient(135deg, #8B5CF6, #6D28D9)" :
      type === "chest" ? "linear-gradient(135deg, #F59E0B, #D97706)" :
      "linear-gradient(135deg, #64748B, #334155)";

    const icon = () => {
      switch (type) {
        case "trade": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17L9 11L13 15L21 7"/><path d="M15 7H21V13"/></svg>;
        case "deposit": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="7" y1="15" x2="7" y2="15.01"/></svg>;
        case "chest": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8H3V21H21V8Z"/><path d="M21 8L18 3H6L3 8"/><path d="M12 8V21"/><path d="M8 13H16"/></svg>;
        default: return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
      }
    };

    return (
      <div style={{ width: 48, height: 48, borderRadius: 16, background: bgColor, display: "grid", placeItems: "center", boxShadow: !isLocked ? "0 4px 12px rgba(0,0,0,0.15)" : "none" }}>
        {icon()}
      </div>
    );
  };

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
      
      <style>{`
        @keyframes badgeSpin {
          0% { box-shadow: 0 0 10px rgba(252, 211, 77, 0.3); }
          50% { box-shadow: 0 0 25px rgba(252, 211, 77, 0.7); }
          100% { box-shadow: 0 0 10px rgba(252, 211, 77, 0.3); }
        }
      `}</style>

      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        
        <header style={{ marginBottom: 30 }}>
          <Link href="/dashboard" style={{
            display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20,
            background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)",
            border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF",
            color: isDark ? "#E8EEF8" : "#0751d8", textDecoration: "none", fontWeight: 700, fontSize: 13,
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)", marginBottom: 24
          }}>
            <span style={{ fontSize: 18 }}>←</span> Volver al inicio
          </Link>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div>
              <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 11, fontWeight: 900, letterSpacing: 2 }}>RECOMPENSAS</span>
              <h1 style={{ margin: "8px 0", fontSize: "clamp(28px, 6vw, 38px)", fontWeight: 900, letterSpacing: -1 }}>Tus Logros</h1>
              <p style={{ color: isDark ? "#94a3b8" : "#526d94", margin: 0, fontSize: 14 }}>Completa misiones y gana insignias exclusivas.</p>
            </div>
          </div>
        </header>

        <div style={{ display: "flex", gap: 10, marginBottom: 25, overflowX: "auto", paddingBottom: 5 }}>
          {(["all", "trading", "deposits", "special"] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              style={{
                padding: "10px 18px", borderRadius: 20, border: "none", cursor: "pointer",
                background: filter === cat ? "linear-gradient(135deg, #168aff, #0751d8)" : (isDark ? "rgba(32,45,64,0.6)" : "rgba(255,255,255,0.6)"),
                color: filter === cat ? "#fff" : (isDark ? "#A9B8CC" : "#64748b"),
                fontSize: 13, fontWeight: 800, whiteSpace: "nowrap",
                boxShadow: filter === cat ? "0 6px 15px rgba(22,138,255,0.3)" : "none",
                transition: "all 0.2s"
              }}
            >
              {getCategoryName(cat)}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gap: 15 }}>
          {filteredAchievements.map((ach) => {
            const progressPercent = Math.min(100, (ach.progress / ach.target) * 100);
            const isBadge = ach.iconType === "novato" || ach.iconType === "pro_trader";

            return (
              <div key={ach.id} style={{
                display: "flex", alignItems: "center", gap: 16, padding: 20,
                borderRadius: 24,
                background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.8)",
                border: ach.status === "unclaimed" ? (isBadge ? "1px solid rgba(252, 211, 77, 0.6)" : "1px solid rgba(22,138,255,0.5)") : (isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)"),
                boxShadow: ach.status === "unclaimed" ? (isBadge ? "0 0 20px rgba(252, 211, 77, 0.15)" : "0 0 20px rgba(22,138,255,0.1)") : "none",
                opacity: ach.status === "locked" ? 0.8 : 1,
                transition: "all 0.3s"
              }}>
                {/* ICONO / INSIGNIA */}
                {getIcon(ach.iconType, ach.status)}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: isBadge ? (isDark ? "#FCD34D" : "#B45309") : "inherit" }}>
                      {ach.title}
                    </h3>
                    <span style={{ 
                      fontSize: 11, fontWeight: 900, 
                      color: ach.status === "claimed" ? "#10B981" : (isBadge ? "#FCD34D" : (isDark ? "#8BB8FF" : "#168aff")),
                      background: ach.status === "claimed" ? "rgba(16,185,129,0.1)" : "transparent"
                    }}>
                      {ach.reward}
                    </span>
                  </div>
                  <p style={{ margin: "0 0 12px 0", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12 }}>{ach.description}</p>
                  
                  {(ach.status === "in_progress" || ach.status === "locked") && (
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 700, color: isDark ? "#8291A8" : "#94a3b8", marginBottom: 4 }}>
                        <span>Progreso</span>
                        <span>{ach.progress} / {ach.target}</span>
                      </div>
                      <div style={{ width: "100%", height: 6, background: isDark ? "#1E293B" : "#E2E8F0", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ width: `${progressPercent}%`, height: "100%", background: isBadge ? "linear-gradient(90deg, #FCD34D, #B45309)" : "linear-gradient(90deg, #168aff, #00D2FF)", borderRadius: 3 }} />
                      </div>
                    </div>
                  )}
                </div>

                {ach.status === "unclaimed" && (
                  <button
                    onClick={() => handleClaim(ach.id, ach.isLootBox)}
                    style={{
                      padding: "10px 16px", borderRadius: 12, border: "none",
                      background: isBadge ? "linear-gradient(135deg, #FCD34D, #B45309)" : "linear-gradient(135deg, #168aff, #0751d8)",
                      color: isBadge ? "#fff" : "#fff", fontSize: 12, fontWeight: 900, cursor: "pointer",
                      boxShadow: isBadge ? "0 6px 15px rgba(252, 211, 77, 0.4)" : "0 6px 15px rgba(22,138,255,0.4)", whiteSpace: "nowrap"
                    }}
                  >
                    {ach.isLootBox ? "ABRIR COFRE" : "RECLAMAR"}
                  </button>
                )}

                {ach.status === "claimed" && (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: "50%", background: "rgba(16,185,129,0.1)", color: "#10B981" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                )}

                {ach.status === "locked" && (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#475569" : "#CBD5E1"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL DEL COFRE (Igual que antes) */}
      {showChestModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(5px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div style={{ background: isDark ? "#192333" : "#FFFFFF", borderRadius: 30, padding: "40px 30px", width: "100%", maxWidth: 400, textAlign: "center", border: "2px solid #F59E0B", boxShadow: "0 0 50px rgba(245,158,11,0.3)", position: "relative", overflow: "hidden" }}>
            {!chestPrize && !isOpening && (
              <>
                <div style={{ fontSize: 80, marginBottom: 20, filter: "drop-shadow(0 10px 20px rgba(245,158,11,0.5))" }}>🎁</div>
                <h2 style={{ margin: "0 0 10px 0", fontSize: 24, fontWeight: 900 }}>¡Cofre Misterioso!</h2>
                <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 14, marginBottom: 30 }}>Tienes la oportunidad de ganar hasta 5 SC, multiplicadores de ganancia o escudos protectores.</p>
                <button onClick={openChest} style={{ width: "100%", padding: 18, borderRadius: 16, border: "none", background: "linear-gradient(135deg, #F59E0B, #D97706)", color: "#fff", fontSize: 16, fontWeight: 900, cursor: "pointer", boxShadow: "0 10px 25px rgba(245,158,11,0.4)" }}>ABRIR AHORA</button>
              </>
            )}
            {isOpening && (
              <>
                <div style={{ fontSize: 80, marginBottom: 20, animation: "shake 0.5s infinite" }}>🎁</div>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: "#F59E0B" }}>Abriendo cofre...</h2>
                <style>{`@keyframes shake { 0% { transform: rotate(0deg); } 25% { transform: rotate(10deg) scale(1.1); } 50% { transform: rotate(-10deg) scale(1.1); } 75% { transform: rotate(10deg) scale(1.1); } 100% { transform: rotate(0deg); } }`}</style>
              </>
            )}
            {chestPrize && (
              <>
                <div style={{ fontSize: 80, marginBottom: 20, filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.3))" }}>{chestPrize.icon}</div>
                <span style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>HAS GANADO</span>
                <h2 style={{ margin: "10px 0 30px 0", fontSize: 32, fontWeight: 900, color: chestPrize.color }}>{chestPrize.title}</h2>
                <button onClick={() => setShowChestModal(false)} style={{ width: "100%", padding: 18, borderRadius: 16, border: "none", background: isDark ? "#293B55" : "#E2E8F0", color: isDark ? "#fff" : "#102d5c", fontSize: 16, fontWeight: 900, cursor: "pointer" }}>RECOGER RECOMPENSA</button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
    }
