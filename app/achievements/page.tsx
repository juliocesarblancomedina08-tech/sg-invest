"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

// --- DATOS DE PRUEBA (MOCK DATA) ---
// Más adelante, estos datos vendrán de Supabase.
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
  iconType: "trade" | "deposit" | "fire" | "star" | "shield";
};

const mockAchievements: Achievement[] = [
  {
    id: "1",
    title: "Primer Paso",
    description: "Realiza tu primer trade en SG INVEST.",
    reward: "10 SC",
    progress: 1,
    target: 1,
    status: "unclaimed",
    category: "trading",
    iconType: "trade",
  },
  {
    id: "2",
    title: "En Racha",
    description: "Haz trading 3 días consecutivos.",
    reward: "Multiplicador x1.5 (24h)",
    progress: 2,
    target: 3,
    status: "in_progress",
    category: "trading",
    iconType: "fire",
  },
  {
    id: "3",
    title: "Bienvenido a Bordo",
    description: "Realiza tu primera recarga en la billetera.",
    reward: "5 SC extra",
    progress: 1,
    target: 1,
    status: "claimed",
    category: "deposits",
    iconType: "deposit",
  },
  {
    id: "4",
    title: "Ballena",
    description: "Mueve más de 1,000 SC en volumen de trading.",
    reward: "Insignia Platino",
    progress: 0,
    target: 1000,
    status: "locked",
    category: "trading",
    iconType: "star",
  },
  {
    id: "5",
    title: "Escudo Protector",
    description: "Activa la inversión automática por primera vez.",
    reward: "Protección de pérdida (1 trade)",
    progress: 0,
    target: 1,
    status: "locked",
    category: "special",
    iconType: "shield",
  }
];

export default function AchievementsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [filter, setFilter] = useState<Category>("all");
  const [achievements, setAchievements] = useState(mockAchievements);
  const [loading] = useState(false); // Cambiar a true cuando conectemos Supabase

  // Simulación de "Reclamar Recompensa"
  const handleClaim = (id: string) => {
    setAchievements(prev => 
      prev.map(ach => 
        ach.id === id ? { ...ach, status: "claimed" } : ach
      )
    );
  };

  if (loading) return <SkeletonLoader />;

  const filteredAchievements = filter === "all" 
    ? achievements 
    : achievements.filter(a => a.category === filter);

  const getCategoryName = (cat: Category) => {
    switch (cat) {
      case "trading": return "Trading";
      case "deposits": return "Recargas";
      case "special": return "Especiales";
      default: return "Todos";
    }
  };

  // --- ICONOS SVG ---
  const getIcon = (type: string, status: AchievementStatus) => {
    const color = status === "locked" ? (isDark ? "#475569" : "#CBD5E1") : "#FFFFFF";
    const bgColor = 
      status === "locked" ? (isDark ? "rgba(71, 85, 105, 0.2)" : "#F1F5F9") :
      type === "trade" ? "linear-gradient(135deg, #10B981, #047857)" :
      type === "deposit" ? "linear-gradient(135deg, #3B82F6, #1D4ED8)" :
      type === "fire" ? "linear-gradient(135deg, #F59E0B, #B45309)" :
      type === "shield" ? "linear-gradient(135deg, #8B5CF6, #6D28D9)" :
      "linear-gradient(135deg, #64748B, #334155)";

    const icon = () => {
      switch (type) {
        case "trade": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17L9 11L13 15L21 7"/><path d="M15 7H21V13"/></svg>;
        case "deposit": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="7" y1="15" x2="7" y2="15.01"/></svg>;
        case "fire": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c0 0-4 5-4 9a4 4 0 0 0 8 0c0-4-4-9-4-9z"/><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>;
        case "shield": return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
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
            {/* Nivel del usuario (Mock) */}
            <div style={{ textAlign: "right" }}>
              <span style={{ fontSize: 12, color: isDark ? "#A9B8CC" : "#64748b", fontWeight: 700 }}>NIVEL 3</span>
              <div style={{ width: 80, height: 8, background: isDark ? "#1E293B" : "#E2E8F0", borderRadius: 4, marginTop: 6, overflow: "hidden" }}>
                <div style={{ width: "60%", height: "100%", background: "linear-gradient(90deg, #168aff, #00D2FF)" }} />
              </div>
            </div>
          </div>
        </header>

        {/* FILTROS (TABS) */}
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
            const isCompleted = ach.status === "unclaimed" || ach.status === "claimed";
            const progressPercent = Math.min(100, (ach.progress / ach.target) * 100);

            return (
              <div key={ach.id} style={{
                display: "flex", alignItems: "center", gap: 16, padding: 20,
                borderRadius: 24,
                background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.8)",
                border: ach.status === "unclaimed" ? "1px solid rgba(22,138,255,0.5)" : (isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)"),
                boxShadow: ach.status === "unclaimed" ? "0 0 20px rgba(22,138,255,0.1)" : "none",
                opacity: ach.status === "locked" ? 0.6 : 1,
                transition: "all 0.3s"
              }}>
                {/* ICONO */}
                {getIcon(ach.iconType, ach.status)}

                {/* INFO */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900 }}>{ach.title}</h3>
                    <span style={{ 
                      fontSize: 11, fontWeight: 900, 
                      color: ach.status === "claimed" ? "#10B981" : (isDark ? "#8BB8FF" : "#168aff"),
                      background: ach.status === "claimed" ? "rgba(16,185,129,0.1)" : "transparent"
                    }}>
                      {ach.reward}
                    </span>
                  </div>
                  <p style={{ margin: "0 0 12px 0", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12 }}>{ach.description}</p>
                  
                  {/* BARRA DE PROGRESO */}
                  {(ach.status === "in_progress" || ach.status === "locked") && (
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 700, color: isDark ? "#8291A8" : "#94a3b8", marginBottom: 4 }}>
                        <span>Progreso</span>
                        <span>{ach.progress} / {ach.target}</span>
                      </div>
                      <div style={{ width: "100%", height: 6, background: isDark ? "#1E293B" : "#E2E8F0", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ width: `${progressPercent}%`, height: "100%", background: "linear-gradient(90deg, #168aff, #00D2FF)", borderRadius: 3 }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* BOTÓN RECLAMAR */}
                {ach.status === "unclaimed" && (
                  <button
                    onClick={() => handleClaim(ach.id)}
                    style={{
                      padding: "10px 16px", borderRadius: 12, border: "none",
                      background: "linear-gradient(135deg, #168aff, #0751d8)",
                      color: "#fff", fontSize: 12, fontWeight: 900, cursor: "pointer",
                      boxShadow: "0 6px 15px rgba(22,138,255,0.4)", whiteSpace: "nowrap"
                    }}
                  >
                    RECLAMAR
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
    </main>
  );
  }
