"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

export default function FriendsPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function loadUser() {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      const user = data.session?.user;
      if (!user) { router.replace("/login"); return; }
      setUserId(user.id);
      setEmail(user.email || "");
      setReady(true);
    }
    loadUser();
    return () => { active = false; };
  }, [router]);

  const referralCode = userId ? `SG${userId.replace(/-/g, "").slice(0, 8).toUpperCase()}` : "";
  const referralLink = typeof window !== "undefined" && referralCode ? `${window.location.origin}/register?ref=${referralCode}` : "";

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(referralCode);
      setMessage("Código de demostración copiado.");
      setTimeout(() => setMessage(""), 3000);
    } catch { setMessage("No se pudo copiar el código."); }
  }

  async function shareInvitation() {
    try {
      if (navigator.share) {
        await navigator.share({ title: "SG INVEST", text: "Conoce SG INVEST.", url: referralLink });
      } else {
        await navigator.clipboard.writeText(referralLink);
        setMessage("Enlace de demostración copiado.");
        setTimeout(() => setMessage(""), 3000);
      }
    } catch { setMessage("No se pudo compartir el enlace."); }
  }

  if (!ready) return <SkeletonLoader />;

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 650, margin: "0 auto" }}>
        
        <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 11, padding: "12px 22px", borderRadius: 30, background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#ffffff", textDecoration: "none", fontWeight: 900, fontSize: 15, border: "2px solid rgba(255,255,255,0.8)", boxShadow: "0 9px 22px rgba(16,91,220,0.4)", marginBottom: 30 }}>
          <span style={{ fontSize: 22 }}>←</span> Volver al inicio
        </Link>

        <header style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#092b68" }}>Comunidad</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, margin: "6px 0 0" }}>Comparte SG INVEST con tus amigos.</p>
        </header>

        {/* LISTA DE AMIGOS */}
        <div style={{ background: isDark ? "#192333" : "#ffffff", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", borderRadius: 25, padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: "0 0 15px 0" }}>Mis Amigos</h3>
          
          {/* EJEMPLO DE AMIGO (Luego lo conectas a Supabase) */}
          <Link href="/users/123" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", textDecoration: "none", padding: "15px", background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderRadius: 16, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
              <div style={{ width: 45, height: 45, borderRadius: "50%", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 18 }}>J</div>
              <div>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>Juan Díaz</h4>
                <span style={{ fontSize: 11, color: "#10B981", fontWeight: 700 }}>👑 Pro Trader</span>
              </div>
            </div>
            <span style={{ color: "#168aff", fontWeight: 900, fontSize: 13 }}>Ver perfil →</span>
          </Link>
        </div>

        {/* TARJETA DEL CÓDIGO */}
        <div style={{ background: isDark ? "#192333" : "#ffffff", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", borderRadius: 25, padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: 0 }}>Tu código de invitación</h3>
          <div style={{ padding: "20px", borderRadius: 18, background: isDark ? "#111B29" : "#F0F6FF", border: isDark ? "2px dashed #39485E" : "2px dashed #9AC2FF", color: isDark ? "#8BB8FF" : "#0751d8", textAlign: "center", fontSize: 26, fontWeight: 900, letterSpacing: 3, marginTop: 18 }}>
            {referralCode || "CARGANDO..."}
          </div>
          <button onClick={copyCode} style={{ width: "100%", marginTop: 20, padding: 16, border: "none", borderRadius: 16, background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#ffffff", fontSize: 15, fontWeight: 900, cursor: "pointer" }}>Copiar código</button>
          <button onClick={shareInvitation} style={{ width: "100%", marginTop: 12, padding: 16, border: isDark ? "2px solid #39485E" : "2px solid #9AC2FF", borderRadius: 16, background: isDark ? "#111B29" : "#F0F6FF", color: isDark ? "#8BB8FF" : "#0751d8", fontSize: 15, fontWeight: 900, cursor: "pointer" }}>Compartir invitación</button>
        </div>

        {message && <p style={{ textAlign: "center", padding: 14, background: "#10B981", color: "#fff", borderRadius: 14, fontSize: 13, fontWeight: 700 }}>{message}</p>}
      </div>
    </main>
  );
    }
