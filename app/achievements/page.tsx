"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

type AchievementStatus = "locked" | "in_progress" | "unclaimed" | "claimed";
type Category = "all" | "trading" | "deposits" | "special";

type Achievement = {
  id: string;
  code: string;
  title: string;
  description: string;
  reward: string;
  progress: number;
  target: number;
  status: AchievementStatus;
  category: Category;
  iconType: string;
  isLootBox?: boolean;
};

export default function AchievementsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [filter, setFilter] = useState<Category>("all");
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    async function loadAchievements() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Traemos todos los logros del catálogo
      const { data: catalog } = await supabase.from("sg_achievements").select("*");
      
      // Traemos el progreso del usuario
      const { data: progress } = await supabase.from("sg_user_achievements").select("achievement_id, progress, status").eq("user_id", user.id);

      if (catalog) {
        const formatted = catalog.map((ach) => {
          const userProgress = progress?.find((p) => p.achievement_id === ach.id);
          return {
            id: ach.id,
            code: ach.code,
            title: ach.title,
            description: ach.description,
            reward: ach.reward_text,
            progress: userProgress?.progress || 0,
            target: ach.target,
            status: (userProgress?.status as AchievementStatus) || "locked",
            category: ach.category as Category,
            iconType: ach.icon_type,
            isLootBox: ach.code === "chest_reward", // Si tienes uno
          };
        });
        setAchievements(formatted);
      }
      setLoading(false);
    }

    loadAchievements();
  }, []);

  const handleClaim = async (code: string, isLootBox?: boolean) => {
    setClaiming(true);
    setMessage({ type: "", text: "" });

    const { data, error } = await supabase.rpc("sg_claim_achievement", {
      p_achievement_code: code,
    });

    if (error || data?.error) {
      setMessage({ type: "error", text: data?.error || error?.message || "Error al reclamar" });
    } else {
      setMessage({ type: "success", text: "¡Recompensa reclamada con éxito!" });
      // Recargar los datos para que cambie a "Reclamado"
      window.location.reload();
    }
    setClaiming(false);
  };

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
    const isLocked = status === "locked";
    
    // INSIGNIA NOVATO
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

    // INSIGNIA PRO TRADER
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

    // ICONOS NORMALES
    const color = isLocked ? (isDark ? "#475569" : "#CBD5E1") : "#FFFFFF";
    const bgColor = isLocked ? (isDark ? "rgba(71, 85, 105, 0.2)" : "#F1F5F9") : "linear-gradient(135deg, #168aff, #0751d8)";

    return (
      <div style={{ width: 48, height: 48, borderRadius: 16, background: bgColor, display: "grid", placeItems: "center" }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      </div>
    );
  };

  if (loading) return <SkeletonLoader />;

  return (
    <main style={{
      minHeight: "100vh", padding: "25px 18px 40px",
      background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)",
      color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif",
    }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        
        <Link href="/dashboard" style={{
          display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20,
          background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)",
          border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF",
          color: isDark ? "#E8EEF8" : "#0751d8", textDecoration: "none", fontWeight: 700, fontSize: 13, marginBottom: 24
        }}>
          <span style={{ fontSize: 18 }}>←</span> Volver al inicio
        </Link>

        <header style={{ marginBottom: 30 }}>
          <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 11, fontWeight: 900, letterSpacing: 2 }}>RECOMPENSAS</span>
          <h1 style={{ margin: "8px 0", fontSize: "clamp(28px, 6vw, 38px)", fontWeight: 900, letterSpacing: -1 }}>Tus Logros</h1>
        </header>

        <div style={{ display: "flex", gap: 10, marginBottom: 25, overflowX: "auto" }}>
          {(["all", "trading", "deposits", "special"] as Category[]).map((cat) => (
            <button key={cat} onClick={() => setFilter(cat)} style={{
              padding: "10px 18px", borderRadius: 20, border: "none", cursor: "pointer",
              background: filter === cat ? "linear-gradient(135deg, #168aff, #0751d8)" : (isDark ? "rgba(32,45,64,0.6)" : "rgba(255,255,255,0.6)"),
              color: filter === cat ? "#fff" : (isDark ? "#A9B8CC" : "#64748b"),
              fontSize: 13, fontWeight: 800, whiteSpace: "nowrap",
            }}>{getCategoryName(cat)}</button>
          ))}
        </div>

        {message.text && (
          <div style={{ padding: 14, marginBottom: 20, borderRadius: 14, fontSize: 13, fontWeight: 700,
            background: message.type === "error" ? (isDark ? "#331C1F" : "#FEF2F2") : (isDark ? "#142D22" : "#ECFDF5"),
            color: message.type === "error" ? "#FF8F9A" : "#35C997" }}>
            {message.text}
          </div>
        )}

        <div style={{ display: "grid", gap: 15 }}>
          {filteredAchievements.map((ach) => {
            const progressPercent = Math.min(100, (ach.progress / ach.target) * 100);
            return (
              <div key={ach.id} style={{
                display: "flex", alignItems: "center", gap: 16, padding: 20, borderRadius: 24,
                background: isDark ? "rgba(25,35,51,0.6)" : "rgba(255,255,255,0.8)",
                border: ach.status === "unclaimed" ? "1px solid rgba(22,138,255,0.5)" : (isDark ? "1px solid #303D50" : "1px solid #E2E8F0"),
                opacity: ach.status === "locked" ? 0.8 : 1,
              }}>
                {getIcon(ach.iconType, ach.status)}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900 }}>{ach.title}</h3>
                    <span style={{ fontSize: 11, fontWeight: 900, color: ach.status === "claimed" ? "#10B981" : "#168aff" }}>{ach.reward}</span>
                  </div>
                  <p style={{ margin: "0 0 12px 0", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12 }}>{ach.description}</p>
                  
                  {(ach.status === "in_progress" || ach.status === "locked") && (
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 700, marginBottom: 4 }}>
                        <span>Progreso</span><span>{ach.progress} / {ach.target}</span>
                      </div>
                      <div style={{ width: "100%", height: 6, background: isDark ? "#1E293B" : "#E2E8F0", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ width: `${progressPercent}%`, height: "100%", background: "linear-gradient(90deg, #168aff, #00D2FF)" }} />
                      </div>
                    </div>
                  )}
                </div>

                {ach.status === "unclaimed" && (
                  <button onClick={() => handleClaim(ach.code)} disabled={claiming} style={{
                    padding: "10px 16px", borderRadius: 12, border: "none",
                    background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", fontSize: 12, fontWeight: 900, cursor: "pointer"
                  }}>{claiming ? "..." : "RECLAMAR"}</button>
                )}

                {ach.status === "claimed" && (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: "50%", background: "rgba(16,185,129,0.1)", color: "#10B981" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
                                              }
