"use client";

import { useEffect, useState } from "react";
// CORREGIDO: Dos puntos para llegar a app/theme-provider
import { useTheme } from "../../theme-provider";
import { useRouter } from "next/navigation";
// CORREGIDO: Dos puntos para llegar a app/lib/supabase
import { supabase } from "../../lib/supabase";
// CORREGIDO: Dos puntos para llegar a app/components/SkeletonLoader
import SkeletonLoader from "../../components/SkeletonLoader";

export default function PublicProfilePage({ params }: { params: { id: string } }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const router = useRouter();

  const [profile, setProfile] = useState<any>(null);
  const [badge, setBadge] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      // 1. Cargar datos del usuario usando el ID de la URL
      const { data: profileData, error } = await supabase
        .from("sg_profiles")
        .select("*")
        .eq("id", params.id)
        .single();

      if (error || !profileData) {
        setLoading(false);
        return;
      }

      setProfile(profileData);

      // 2. Si tiene insignia, cargar sus datos
      if (profileData.equipped_badge_code) {
        const { data: badgeData } = await supabase
          .from("sg_badges")
          .select("*")
          .eq("code", profileData.equipped_badge_code)
          .single();
        if (badgeData) setBadge(badgeData);
      }

      setLoading(false);
    }

    loadProfile();
  }, [params.id]);

  if (loading) return <SkeletonLoader />;

  if (!profile) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: isDark ? "#101722" : "#eaf5ff", color: isDark ? "#fff" : "#102d5c", fontFamily: "Arial" }}>
        <h2>Usuario no encontrado</h2>
        <button onClick={() => router.back()} style={{ marginTop: 20, padding: 10, borderRadius: 10, background: "#168aff", color: "#fff", border: "none" }}>Volver</button>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      
      <style>{`
        @keyframes badgePulse {
          0% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.4); transform: scale(1); }
          50% { box-shadow: 0 0 15px 5px rgba(255, 215, 0, 0.2); transform: scale(1.05); }
          100% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0); transform: scale(1); }
        }
      `}</style>

      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        
        <button onClick={() => router.back()} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20, background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", color: isDark ? "#E8EEF8" : "#0751d8", fontWeight: 700, fontSize: 13, cursor: "pointer", marginBottom: 30 }}>
          <span style={{ fontSize: 18 }}>←</span> Volver a amigos
        </button>

        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div style={{ width: 110, height: 110, borderRadius: "50%", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontSize: 45, fontWeight: 900, margin: "0 auto 15px", border: "4px solid #FFFFFF", boxShadow: "0 10px 25px rgba(16,91,220,0.3)", overflow: "hidden" }}>
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatar_url} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              profile.username?.charAt(0).toUpperCase()
            )}
          </div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>{profile.username}</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13, marginTop: 5 }}>{profile.public_id}</p>
          
          {badge && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: isDark ? "rgba(255,215,0,0.1)" : "#FFFBEB", padding: "8px 16px", borderRadius: 20, marginTop: 12, border: "1px solid #F59E0B", fontSize: 14, fontWeight: 900, color: "#D97706", animation: "badgePulse 2s infinite" }}>
              <span>{badge.icon}</span> {badge.name}
            </div>
          )}
        </div>

        {/* ESTADÍSTICAS (PLACEHOLDERS HASTA QUE SE CONECTE TRADING) */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15 }}>
          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 22, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", textAlign: "center" }}>
            <span style={{ display: "block", fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>VOLUMEN TRADING</span>
            <strong style={{ display: "block", fontSize: 24, fontWeight: 900, marginTop: 10, color: "#168aff" }}>0 SC</strong>
          </div>
          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 22, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", textAlign: "center" }}>
            <span style={{ display: "block", fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>TASA DE ACIERTO</span>
            <strong style={{ display: "block", fontSize: 24, fontWeight: 900, marginTop: 10, color: "#10B981" }}>0%</strong>
          </div>
          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 22, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", textAlign: "center" }}>
            <span style={{ display: "block", fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>OPERACIONES</span>
            <strong style={{ display: "block", fontSize: 24, fontWeight: 900, marginTop: 10 }}>0</strong>
          </div>
          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 22, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", textAlign: "center" }}>
            <span style={{ display: "block", fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>BOTS ACTIVOS</span>
            <strong style={{ display: "block", fontSize: 24, fontWeight: 900, marginTop: 10, color: "#8B5CF6" }}>0 SC</strong>
          </div>
        </div>

      </div>
    </main>
  );
            }
