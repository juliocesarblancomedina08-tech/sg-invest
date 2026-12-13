"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { useTheme } from "../../theme-provider";
import SkeletonLoader from "../../components/SkeletonLoader";
import { AvatarFrame, NameFrame } from "../../components/Frames";

type FrameType = "basic" | "elite" | "diamond" | "legend" | "none";

export default function CustomizePage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  
  // Estados para los marcos
  const [avatarFrame, setAvatarFrame] = useState<FrameType>("none");
  const [nameFrame, setNameFrame] = useState<FrameType>("none");
  const [ownedAvatarFrames, setOwnedAvatarFrames] = useState<FrameType[]>([]);
  const [ownedNameFrames, setOwnedNameFrames] = useState<FrameType[]>([]);

  // Estados para las insignias
  const [myBadges, setMyBadges] = useState<any[]>([]);
  const [equippedBadge, setEquippedBadge] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace("/login"); return; }

      // 1. Cargar perfil
      const { data: prof } = await supabase.from("sg_profiles").select("*").eq("id", user.id).single();
      if (prof) {
        setAvatarFrame(prof.avatar_frame || "none");
        setNameFrame(prof.name_frame || "none");
        setEquippedBadge(prof.equipped_badge_code || null);
        setUsername(prof.username || user.user_metadata?.username || "Usuario");
        setAvatarUrl(prof.avatar_url || user.user_metadata?.avatar_url || "");
      }

      // 2. Cargar marcos que posee
      const { data: frames } = await supabase.from("sg_user_frames").select("*").eq("user_id", user.id);
      if (frames) {
        setOwnedAvatarFrames(frames.filter(f => f.frame_type === "avatar").map(f => f.frame_code as FrameType));
        setOwnedNameFrames(frames.filter(f => f.frame_type === "name").map(f => f.frame_code as FrameType));
      }

      // 3. Cargar insignias
      const { data: userBadges } = await supabase.from("sg_user_badges").select("badge_code").eq("user_id", user.id);
      if (userBadges && userBadges.length > 0) {
        const codes = userBadges.map(ub => ub.badge_code);
        const { data: badgesData } = await supabase.from("sg_badges").select("*").in("code", codes);
        if (badgesData) setMyBadges(badgesData);
      }

      setLoading(false);
    }
    loadData();
  }, [router]);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("sg_profiles").update({
      avatar_frame: avatarFrame,
      name_frame: nameFrame
    }).eq("id", user.id);

    if (error) {
      setMessage("Error al guardar los cambios.");
    } else {
      setMessage("¡Personalización guardada con éxito!");
      setTimeout(() => setMessage(""), 3000);
    }
    setSaving(false);
  };

  const handleEquipBadge = async (code: string | null) => {
    setMessage("Guardando insignia...");
    const { error } = await supabase.rpc("sg_equip_badge", { p_badge_code: code });
    
    if (error) {
      setMessage("Error al equipar la insignia.");
    } else {
      setEquippedBadge(code);
      setMessage(code ? "Insignia equipada." : "Insignia desequipada.");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  const framesList: FrameType[] = ["none", "basic", "elite", "diamond", "legend"];

  if (loading) return <SkeletonLoader />;

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
          <Link href="/profile" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20, background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", color: isDark ? "#E8EEF8" : "#0751d8", textDecoration: "none", fontWeight: 700, fontSize: 13 }}>
            <span style={{ fontSize: 18 }}>←</span> Volver al perfil
          </Link>

          <button onClick={handleSave} disabled={saving} style={{ background: "linear-gradient(135deg, #10B981, #047857)", color: "#fff", border: "none", padding: "10px 20px", borderRadius: 20, fontWeight: 900, fontSize: 13, cursor: saving ? "not-allowed" : "pointer", boxShadow: "0 4px 15px rgba(16,185,129,0.4)" }}>
            {saving ? "Guardando..." : "Guardar Marcos"}
          </button>
        </div>

        <header style={{ marginBottom: 30, textAlign: "center" }}>
          <span style={{ color: isDark ? "#8BB8FF" : "#168aff", fontSize: 11, fontWeight: 900, letterSpacing: 2 }}>INVENTARIO</span>
          <h1 style={{ margin: "8px 0", fontSize: 32, fontWeight: 900, letterSpacing: -1 }}>Personalización</h1>
        </header>

        {message && (
          <div style={{ padding: 15, background: message.includes("Error") ? "#331C1F" : "#142D22", color: message.includes("Error") ? "#FF8F9A" : "#35C997", borderRadius: 14, fontSize: 13, fontWeight: 700, textAlign: "center", marginBottom: 20 }}>
            {message}
          </div>
        )}

        {/* VISTA PREVIA EN VIVO */}
        <div style={{ 
          background: isDark ? "linear-gradient(145deg, #1E293B, #0F172A)" : "linear-gradient(145deg, #FFFFFF, #F1F5F9)",
          borderRadius: 30, padding: "40px 20px", textAlign: "center", marginBottom: 30,
          border: isDark ? "1px solid #334155" : "1px solid #E2E8F0",
          position: "relative", overflow: "hidden"
        }}>
          <AvatarFrame level={avatarFrame}>
            <div style={{ width: 110, height: 110, background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontSize: 40, fontWeight: 900 }}>
              {avatarUrl ? <img src={avatarUrl} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : username.charAt(0).toUpperCase()}
            </div>
          </AvatarFrame>

          <div style={{ marginTop: 20 }}>
            <NameFrame level={nameFrame}>{username || "Tu Nombre"}</NameFrame>
          </div>
        </div>

        {/* SELECTOR DE MARCOS DE AVATAR */}
        <div style={{ marginBottom: 30 }}>
          <h3 style={{ fontSize: 16, fontWeight: 900, marginBottom: 15, color: isDark ? "#E8EEF8" : "#102d5c" }}>Marcos de Foto</h3>
          <div style={{ display: "flex", gap: 15, overflowX: "auto", paddingBottom: 10 }}>
            {framesList.map((frame) => {
              const isOwned = frame === "none" || ownedAvatarFrames.includes(frame);
              return (
                <div key={`avatar-${frame}`} onClick={() => isOwned && setAvatarFrame(frame)} style={{ flexShrink: 0, width: 90, height: 90, borderRadius: 20, cursor: isOwned ? "pointer" : "not-allowed", background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", border: avatarFrame === frame ? "2px solid #168aff" : (isDark ? "1px solid #303D50" : "1px solid #E2E8F0"), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, opacity: isOwned ? 1 : 0.4, position: "relative" }}>
                  {frame === "none" ? <span style={{ fontSize: 24, color: "#94A3B8" }}>🚫</span> : <AvatarFrame level={frame}><div style={{ width: 40, height: 40, background: "#64748B", borderRadius: "50%" }} /></AvatarFrame>}
                  <span style={{ fontSize: 10, fontWeight: 800, textTransform: "capitalize" }}>{frame}</span>
                  {!isOwned && <span style={{ position: "absolute", top: 5, right: 5, fontSize: 12 }}>🔒</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* SELECTOR DE MARCOS DE NOMBRE */}
        <div style={{ marginBottom: 30 }}>
          <h3 style={{ fontSize: 16, fontWeight: 900, marginBottom: 15, color: isDark ? "#E8EEF8" : "#102d5c" }}>Marcos de Nombre</h3>
          <div style={{ display: "flex", gap: 15, overflowX: "auto", paddingBottom: 10 }}>
            {framesList.map((frame) => {
              const isOwned = frame === "none" || ownedNameFrames.includes(frame);
              return (
                <div key={`name-${frame}`} onClick={() => isOwned && setNameFrame(frame)} style={{ flexShrink: 0, width: 120, height: 70, borderRadius: 16, cursor: isOwned ? "pointer" : "not-allowed", background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", border: nameFrame === frame ? "2px solid #168aff" : (isDark ? "1px solid #303D50" : "1px solid #E2E8F0"), display: "flex", alignItems: "center", justifyContent: "center", opacity: isOwned ? 1 : 0.4, position: "relative" }}>
                  {frame === "none" ? <span style={{ fontSize: 20, color: "#94A3B8" }}>🚫</span> : <NameFrame level={frame}>{frame}</NameFrame>}
                  {!isOwned && <span style={{ position: "absolute", top: 5, right: 5, fontSize: 12 }}>🔒</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* SELECTOR DE INSIGNIAS */}
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 900, marginBottom: 15, color: isDark ? "#E8EEF8" : "#102d5c" }}>Tus Insignias</h3>
          <div style={{ display: "flex", gap: 15, overflowX: "auto", paddingBottom: 10 }}>
            <div onClick={() => handleEquipBadge(null)} style={{ flexShrink: 0, width: 90, height: 90, borderRadius: 20, cursor: "pointer", background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", border: equippedBadge === null ? "2px solid #168aff" : (isDark ? "1px solid #303D50" : "1px solid #E2E8F0"), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span style={{ fontSize: 24, color: "#94A3B8" }}>🚫</span>
              <span style={{ fontSize: 10, fontWeight: 800 }}>Quitar</span>
            </div>

            {myBadges.map((badge) => (
              <div key={badge.code} onClick={() => handleEquipBadge(badge.code)} style={{ flexShrink: 0, width: 90, height: 90, borderRadius: 20, cursor: "pointer", background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", border: equippedBadge === badge.code ? "2px solid #168aff" : (isDark ? "1px solid #303D50" : "1px solid #E2E8F0"), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <div style={{ fontSize: 30 }}>{badge.icon}</div>
                <span style={{ fontSize: 10, fontWeight: 800, textAlign: "center" }}>{badge.name}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
             }
