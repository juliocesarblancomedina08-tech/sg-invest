"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

// Datos de prueba (Luego vendrán de Supabase)
const myBadges = [
  { id: "1", code: "pro_trader", name: "Pro Trader", color: "#FFD700", icon: "👑" },
  { id: "2", code: "win_streak", name: "Racha", color: "#C0C0C0", icon: "🔥" },
  { id: "3", code: "bot_master", name: "Bots", color: "#CD7F32", icon: "🤖" },
];

export default function ProfilePage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  
  // Estado para la insignia equipada
  const [equippedBadge, setEquippedBadge] = useState<string | null>("1"); 

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();
      if (!active) return;
      if (error || !data.user) { router.replace("/login"); return; }
      const user = data.user;
      setEmail(user.email || "");
      setUsername(user.user_metadata?.username || user.email?.split("@")[0] || "Usuario");
      setAvatarUrl(user.user_metadata?.avatar_url || "");
      setUserId(user.id);
      setCreatedAt(new Date(user.created_at).toLocaleDateString("es-ES"));
      setReady(true);
    }
    loadProfile();
    return () => { active = false; };
  }, [router]);

  const handleEquipBadge = (id: string) => {
    setEquippedBadge(id);
    setMessage("Insignia equipada en tu perfil público.");
    setTimeout(() => setMessage(""), 3000);
  };

  if (!ready) return <SkeletonLoader />;

  const cardStyle = {
    background: isDark ? "#192333" : "#ffffff",
    border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
    borderRadius: 25,
    padding: 24,
    marginTop: 20,
    boxShadow: isDark ? "0 12px 25px rgba(0,0,0,0.18)" : "0 12px 25px rgba(30,85,160,0.10)",
  } as const;

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        
        <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 11, padding: "12px 22px", borderRadius: 30, background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#ffffff", textDecoration: "none", fontWeight: 900, fontSize: 15, border: "2px solid rgba(255,255,255,0.8)", boxShadow: "0 9px 22px rgba(16,91,220,0.4)", marginBottom: 30 }}>
          <span style={{ fontSize: 22 }}>←</span> Volver al inicio
        </Link>

        <header style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#092b68" }}>Mi perfil</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, margin: "6px 0 0" }}>Administra tu información e insignias.</p>
        </header>

        {/* TARJETA HERO */}
        <div style={{ position: "relative", borderRadius: 27, padding: "40px 25px 35px", overflow: "hidden", color: "#ffffff", textAlign: "center", background: "linear-gradient(125deg, #071D43 0%, #0D3980 42%, #087CF0 100%)", border: isDark ? "2px solid #34445B" : "2px solid rgba(105,205,255,0.7)", boxShadow: "0 17px 35px rgba(12,76,174,0.35)" }}>
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ width: 105, height: 105, borderRadius: "50%", background: "linear-gradient(135deg, #FFFFFF, #EAF3FF)", color: "#0751d8", display: "grid", placeItems: "center", fontSize: 42, fontWeight: 900, margin: "0 auto 18px", border: "3px solid #FFFFFF", overflow: "hidden", position: "relative" }}>
              {avatarUrl ? <img src={avatarUrl} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : username.charAt(0).toUpperCase()}
            </div>
            
            <h2 style={{ fontSize: 26, fontWeight: 900, margin: 0 }}>{username}</h2>
            
            {/* Insignia equipada al lado del nombre */}
            {equippedBadge && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.2)", padding: "4px 12px", borderRadius: 20, marginTop: 10, border: "1px solid rgba(255,255,255,0.4)", fontSize: 12, fontWeight: 700 }}>
                <span>{myBadges.find(b => b.id === equippedBadge)?.icon}</span> 
                {myBadges.find(b => b.id === equippedBadge)?.name}
              </div>
            )}

            <Link href="/settings" style={{ display: "inline-block", marginTop: 20, padding: "10px 22px", borderRadius: 30, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.5)", color: "#ffffff", fontSize: 13, fontWeight: 900, textDecoration: "none", backdropFilter: "blur(10px)" }}>
              EDITAR PERFIL
            </Link>
          </div>
        </div>

        {/* SECCIÓN DE INSIGNIAS */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: "0 0 15px 0" }}>Mis Insignias</h3>
          <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12, marginBottom: 15 }}>Toca una insignia para equiparla en tu perfil público.</p>
          
          <div style={{ display: "flex", gap: 15, overflowX: "auto", paddingBottom: 10 }}>
            {myBadges.map((badge) => (
              <div 
                key={badge.id} 
                onClick={() => handleEquipBadge(badge.id)}
                style={{ 
                  flexShrink: 0, width: 100, padding: 15, borderRadius: 20, cursor: "pointer",
                  background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC",
                  border: equippedBadge === badge.id ? "2px solid #168aff" : (isDark ? "1px solid #303D50" : "1px solid #E2E8F0"),
                  textAlign: "center", transition: "all 0.2s",
                  boxShadow: equippedBadge === badge.id ? "0 0 15px rgba(22,138,255,0.2)" : "none"
                }}
              >
                <div style={{ fontSize: 30, marginBottom: 8 }}>{badge.icon}</div>
                <span style={{ fontSize: 11, fontWeight: 800, color: isDark ? "#E8EEF8" : "#102d5c" }}>{badge.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* INFORMACIÓN DE LA CUENTA (TU CÓDIGO ANTERIOR) */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: "0 0 20px 0" }}>Información de la cuenta</h3>
          <div style={{ marginBottom: 15 }}>
            <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12, margin: 0 }}>Correo electrónico</p>
            <p style={{ fontWeight: 900, fontSize: 15, margin: "4px 0 0" }}>{email}</p>
          </div>
          <div style={{ marginBottom: 15 }}>
            <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12, margin: 0 }}>ID de usuario</p>
            <p style={{ fontSize: 12, fontWeight: 700, margin: "4px 0 0", wordBreak: "break-all" }}>{userId}</p>
          </div>
        </div>

        {message && (
          <div style={{ position: "fixed", bottom: 30, left: "50%", transform: "translateX(-50%)", background: "#10B981", color: "#fff", padding: "14px 24px", borderRadius: 30, fontSize: 14, fontWeight: 700, boxShadow: "0 10px 30px rgba(16,185,129,0.3)", zIndex: 50 }}>
            {message}
          </div>
        )}
      </div>
    </main>
  );
                  }
