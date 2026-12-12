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
  iconType: "trade" | "deposit" | "fire" | "star" | "shield" | "chest";
  isLootBox?: boolean; // Nueva propiedad
};

const mockAchievements: Achievement[] = [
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
    title: "En Racha",
    description: "Haz trading 3 días consecutivos.",
    reward: "2 SC + x1.2 (24h)",
    progress: 0,
    target: 3,
    status: "locked",
    category: "trading",
    iconType: "fire",
  },
  {
    id: "3",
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
    id: "4",
    title: "Cazador de Tesoros",
    description: "Realiza 5 trades en SG INVEST.",
    reward: "Cofre Sorpresa",
    progress: 0,
    target: 5,
    status: "locked",
    category: "trading",
    iconType: "chest",
    isLootBox: true, // Marcamos este como cofre
  },
  {
    id: "5",
    title: "Ballena",
    description: "Mueve más de 1,000 SC en volumen de trading.",
    reward: "10 SC + Insignia",
    progress: 0,
    target: 1000,
    status: "locked",
    category: "trading",
    iconType: "star",
  },
];

export default function AchievementsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [filter, setFilter] = useState<Category>("all");
  const [achievements, setAchievements] = useState(mockAchievements);
  const [loading] = useState(false);

  // Estados para el Cofre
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
      // Lógica normal para recompensas fijas
      setAchievements(prev => prev.map(ach => ach.id === id ? { ...ach, status: "claimed" } : ach));
    }
  };

  // LÓGICA DE PROBABILIDADES DEL COFRE
  const openChest = () => {
    setIsOpening(true);
    
    setTimeout(() => {
      const roll = Math.random() * 100;
      let prize = { title: "", color: "", icon: "" };

      if (roll < 15) {
        prize = { title: "0.5 SC", color: "#10B981", icon: "💰" }; // 15% - Común
      } else if (roll < 35) {
        prize = { title: "1.0 SC", color: "#10B981", icon: "💰" }; // 20% - Común
      } else if (roll < 50) {
        prize = { title: "2.0 SC", color: "#3B82F6", icon: "💎" }; // 15% - Poco común
      } else if (roll < 70) {
        prize = { title: "Multiplicador x1.2", color: "#8B5CF6", icon: "⚡" }; // 20% - Raro
      } else if (roll < 88) {
        prize = { title: "Escudo de Pérdida", color: "#F59E0B", icon: "🛡️" }; // 18% - Raro
      } else if (roll < 98) {
        prize = { title: "Multiplicador x1.5", color: "#EC4899", icon: "🔥" }; // 10% - Épico
      } else {
        prize = { title: "5.0 SC", color: "#FFD700", icon: "👑" }; // 2% - Legendario
      }

      setChestPrize(prize);
      setIsOpening(false);
      
      // Actualizamos el logro a reclamado
      if (activeChestId) {
        setAchievements(prev => prev.map(ach => ach.id === activeChestId ? { ...ach, status: "claimed" } : ach));
      }
    }, 2000); // 2 segundos de animación
  };

  const closeChestModal = () => {
    setShowChestModal(false);
    setTimeout(() => {
      setChestPrize(null);
      setActiveChestId(null);
    }, 300);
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

  const getIcon = (type: string, status: AchievementStatus) => {
    const color = status === "locked" ? (isDark ? "#475569" : "#CBD5E1") : "#FFFFFF";
    const bgColor = 
      status === "locked" ? (isDark ? "rgba(71, 85, 105, 0.2)" : "#F1F5F9") :
      type === "trade" ? "linear-gradient(135deg, #10B981, #047857)" :
      type === "deposit" ? "linear-gradient(135deg, #3B82F6, #1D4ED8)" :
      type === "fire" ? "linear-gradient(135deg, #F59E0B, #B45309)" :
      type === "shield" ? "linear-gradient(135deg, #8B5CF6, #6D28D9)" :
      type === "chest" ? "linear-gradient(135deg, #F59E0B, #D97706)" : // Color dorado para el cofre
      "linear-gradient(135deg, #64748B, #334155)";

    const icon = () => {
      switch (type) {
        case "trade": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17L9 11L13 15L21 7"/><path d="M15 7H21V13"/></svg>;
        case "deposit": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="7" y1="15" x2="7" y2="15.01"/></svg>;
        case "fire": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c0 0-4 5-4 9a4 4 0 0 0 8 0c0-4-4-9-4-9z"/><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>;
        case "shield": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
        case "chest": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8H3V21H21V8Z"/><path d="M21 8L18 3H6L3 8"/><path d="M12 8V21"/><path d="M8 13H16"/></svg>;
        default: return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
      }
    };

    return (
      <div style={{ width: 48, height: 48, borderRadius: 16, background: bgColor, display: "grid", placeItems: "center", boxShadow: status !== "locked" ? "0 4px 12px rgba(0,0,0,0.15)" : "none" }}>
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
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        
        {/* HEADER */}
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
              <p style={{ color: isDark ? "#94a3b8" : "#526d94", margin: 0, fontSize: 14 }}>Completa misiones y gana beneficios exclusivos.</p>
            </div>
          </div>
        </header>

        {/* FILTROS */}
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

        {/* LISTA DE LOGROS */}
        <div style={{ display: "grid", gap: 15 }}>
          {filteredAchievements.map((ach) => {
            const progressPercent = Math.min(100, (ach.progress / ach.target) * 100);
            return (
              <div key={ach.id} style={{
                display: "flex", alignItems: "center", gap: 16, padding: 20,
                borderRadius: 24,
                background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.8)",
                border: ach.status === "unclaimed" ? (ach.isLootBox ? "1px solid rgba(245,158,11,0.6)" : "1px solid rgba(22,138,255,0.5)") : (isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)"),
                boxShadow: ach.status === "unclaimed" ? (ach.isLootBox ? "0 0 20px rgba(245,158,11,0.15)" : "0 0 20px rgba(22,138,255,0.1)") : "none",
                opacity: ach.status === "locked" ? 0.7 : 1,
                transition: "all 0.3s"
              }}>
                {getIcon(ach.iconType, ach.status)}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900 }}>{ach.title}</h3>
                    <span style={{ 
                      fontSize: 11, fontWeight: 900, 
                      color: ach.status === "claimed" ? "#10B981" : (ach.isLootBox ? "#F59E0B" : (isDark ? "#8BB8FF" : "#168aff")),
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
                        <div style={{ width: `${progressPercent}%`, height: "100%", background: ach.isLootBox ? "linear-gradient(90deg, #F59E0B, #FCD34D)" : "linear-gradient(90deg, #168aff, #00D2FF)", borderRadius: 3 }} />
                      </div>
                    </div>
                  )}
                </div>

                {ach.status === "unclaimed" && (
                  <button
                    onClick={() => handleClaim(ach.id, ach.isLootBox)}
                    style={{
                      padding: "10px 16px", borderRadius: 12, border: "none",
                      background: ach.isLootBox ? "linear-gradient(135deg, #F59E0B, #D97706)" : "linear-gradient(135deg, #168aff, #0751d8)",
                      color: "#fff", fontSize: 12, fontWeight: 900, cursor: "pointer",
                      boxShadow: ach.isLootBox ? "0 6px 15px rgba(245,158,11,0.4)" : "0 6px 15px rgba(22,138,255,0.4)", whiteSpace: "nowrap"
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

      {/* MODAL DEL COFRE MISTERIOSO */}
      {showChestModal && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.8)", backdropFilter: "blur(5px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
          padding: 20
        }}>
          <div style={{
            background: isDark ? "#192333" : "#FFFFFF",
            borderRadius: 30, padding: "40px 30px", width: "100%", maxWidth: 400, textAlign: "center",
            border: "2px solid #F59E0B", boxShadow: "0 0 50px rgba(245,158,11,0.3)",
            position: "relative", overflow: "hidden"
          }}>
            {/* Brillo de fondo */}
            <div style={{ position: "absolute", top: -50, left: -50, width: 150, height: 150, background: "radial-gradient(circle, rgba(245,158,11,0.2), transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />

            {!chestPrize && !isOpening && (
              <>
                <div style={{ fontSize: 80, marginBottom: 20, filter: "drop-shadow(0 10px 20px rgba(245,158,11,0.5))" }}>🎁</div>
                <h2 style={{ margin: "0 0 10px 0", fontSize: 24, fontWeight: 900 }}>¡Cofre Misterioso!</h2>
                <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 14, marginBottom: 30 }}>
                  Tienes la oportunidad de ganar hasta 5 SC, multiplicadores de ganancia o escudos protectores.
                </p>
                <button onClick={openChest} style={{
                  width: "100%", padding: 18, borderRadius: 16, border: "none",
                  background: "linear-gradient(135deg, #F59E0B, #D97706)", color: "#fff",
                  fontSize: 16, fontWeight: 900, cursor: "pointer", boxShadow: "0 10px 25px rgba(245,158,11,0.4)"
                }}>
                  ABRIR AHORA
                </button>
              </>
            )}

            {isOpening && (
              <>
                <div style={{ fontSize: 80, marginBottom: 20, animation: "shake 0.5s infinite" }}>🎁</div>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: "#F59E0B" }}>Abriendo cofre...</h2>
                <style>{`
                  @keyframes shake {
                    0% { transform: rotate(0deg); }
                    25% { transform: rotate(10deg) scale(1.1); }
                    50% { transform: rotate(-10deg) scale(1.1); }
                    75% { transform: rotate(10deg) scale(1.1); }
                    100% { transform: rotate(0deg); }
                  }
                `}</style>
              </>
            )}

            {chestPrize && (
              <>
                <div style={{ fontSize: 80, marginBottom: 20, filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.3))" }}>{chestPrize.icon}</div>
                <span style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>HAS GANADO</span>
                <h2 style={{ margin: "10px 0 30px 0", fontSize: 32, fontWeight: 900, color: chestPrize.color }}>
                  {chestPrize.title}
                </h2>
                <button onClick={closeChestModal} style={{
                  width: "100%", padding: 18, borderRadius: 16, border: "none",
                  background: isDark ? "#293B55" : "#E2E8F0", color: isDark ? "#fff" : "#102d5c",
                  fontSize: 16, fontWeight: 900, cursor: "pointer"
                }}>
                  RECOGER RECOMPENSA
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
    }
