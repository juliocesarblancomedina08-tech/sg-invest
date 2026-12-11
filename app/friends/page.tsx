"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";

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

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);
      setEmail(user.email || "");
      setReady(true);
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [router]);

  const referralCode = userId
    ? `SG${userId.replace(/-/g, "").slice(0, 8).toUpperCase()}`
    : "";

  const referralLink =
    typeof window !== "undefined" && referralCode
      ? `${window.location.origin}/register?ref=${referralCode}`
      : "";

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(referralCode);
      setMessage("Código de demostración copiado.");
    } catch {
      setMessage("No se pudo copiar el código.");
    }
  }

  async function shareInvitation() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "SG INVEST",
          text: "Conoce SG INVEST y su sistema de demostración Silver Coin.",
          url: referralLink
        });
      } else {
        await navigator.clipboard.writeText(referralLink);
        setMessage("Enlace de demostración copiado.");
      }
    } catch {
      setMessage("No se pudo compartir el enlace.");
    }
  }

  if (!ready) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: isDark ? "#101722" : "linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
        color: isDark ? "#8BB8FF" : "#1762d5",
        fontWeight: 800,
        fontFamily: "Arial, Helvetica, sans-serif"
      }}>
        CARGANDO AMIGOS...
      </main>
    );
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
        
        {/* BOTÓN VOLVER AL INICIO */}
        <Link
          href="/dashboard"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 11,
            padding: "12px 22px",
            borderRadius: 30,
            background: "linear-gradient(135deg, #168aff, #0751d8 65%, #063caa)",
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: 900,
            fontSize: 15,
            border: "2px solid rgba(255,255,255,0.8)",
            boxShadow: "0 9px 22px rgba(16,91,220,0.4), inset 0 2px 4px rgba(255,255,255,0.5)",
          }}
        >
          <span style={{ fontSize: 22, marginBottom: 2 }}>←</span>
          Volver al inicio
        </Link>

        {/* ENCABEZADO */}
        <header style={{ marginTop: 30, marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 68,
                height: 68,
                minWidth: 68,
                borderRadius: 21,
                display: "grid",
                placeItems: "center",
                background: isDark ? "linear-gradient(145deg, #202D40, #172233)" : "linear-gradient(145deg, #ffffff, #d6eaff)",
                border: isDark ? "1px solid #34445B" : "1px solid #ffffff",
                boxShadow: isDark ? "0 10px 24px rgba(0,0,0,0.2)" : "0 10px 24px rgba(39,112,211,0.20), inset 0 2px 4px #ffffff",
              }}
            >
              <svg width="40" height="40" viewBox="0 0 48 48" fill="none">
                <path d="M18 20C22.4183 20 26 16.4183 26 12C26 7.58172 22.4183 4 18 4C13.5817 4 10 7.58172 10 12C10 16.4183 13.5817 20 18 20Z" fill="#3989ed"/>
                <path d="M32 20C35.3137 20 38 17.3137 38 14C38 10.6863 35.3137 8 32 8C28.6863 8 26 10.6863 26 14C26 17.3137 28.6863 20 32 20Z" fill="#0751d8"/>
                <path d="M4 40C4 31.1634 10.268 26 18 26C25.732 26 32 31.1634 32 40V44H4V40Z" fill="#7dbbff"/>
                <path d="M28 32C30 29 33 28 36 28C42.6274 28 48 33.3726 48 40V44H36" fill="#0874ed"/>
              </svg>
            </div>
            <div>
              <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#092b68", letterSpacing: -1 }}>
                Comunidad
              </h1>
              <p style={{ color: isDark ? "#A9B8CC" : "#526d94", lineHeight: 1.5, fontSize: 14, margin: "6px 0 0", fontWeight: 500 }}>
                Comparte SG INVEST con tus amigos.
              </p>
            </div>
          </div>
        </header>

        {/* TARJETA PRINCIPAL (INVITA A TU COMUNIDAD) */}
        <div style={{
          position: "relative",
          borderRadius: 27,
          padding: "30px 25px",
          overflow: "hidden",
          isolation: "isolate",
          color: "#ffffff",
          background: "linear-gradient(125deg, #05226b 0%, #0641b5 50%, #087ef2 100%)",
          border: isDark ? "2px solid #34445B" : "2px solid rgba(105,205,255,0.9)",
          boxShadow: isDark ? "0 17px 35px rgba(0,0,0,0.3)" : "0 17px 35px rgba(12,76,174,0.35), inset 0 2px 4px rgba(255,255,255,0.35)",
        }}>
          <div style={{
            position: "absolute", width: 300, height: 300, borderRadius: "50%",
            right: -100, top: -100, background: "radial-gradient(circle, rgba(86,195,255,0.3), transparent 70%)",
            filter: "blur(10px)", zIndex: -1
          }} />

          <div style={{ position: "absolute", right: -10, top: 10, width: 160, height: 160, zIndex: -1 }}>
            <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="boxBody" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2DA0FF" />
                  <stop offset="100%" stopColor="#021C5C" />
                </linearGradient>
                <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFD700" />
                  <stop offset="100%" stopColor="#FF8F00" />
                </linearGradient>
                <linearGradient id="ringGlow" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity="0" />
                  <stop offset="50%" stopColor="#00E5FF" stopOpacity="1" />
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
                </linearGradient>
              </defs>
              
              <circle cx="100" cy="110" r="60" fill="#00BFFF" opacity="0.2" filter="blur(15px)"/>
              <path d="M50 100 L100 130 L150 100 L100 70 Z" fill="#0751d8" />
              <path d="M50 100 L100 130 L100 170 L50 140 Z" fill="url(#boxBody)" />
              <path d="M100 130 L150 100 L150 140 L100 170 Z" fill="#042E8A" />
              <path d="M45 95 L100 65 L155 95 L100 125 Z" fill="#2DA0FF" stroke="#6AE1FF" strokeWidth="2"/>
              <path d="M80 75 C70 50 100 40 100 65 C100 40 130 50 120 75 C110 85 100 80 100 80 C100 80 90 85 80 75 Z" fill="url(#ribbon)" />
              <path d="M100 65 L100 130" stroke="url(#ribbon)" strokeWidth="8" />
              <path d="M100 65 L100 95" stroke="#FFD700" strokeWidth="4" opacity="0.5"/>
              <path d="M45 95 L100 125 L155 95" stroke="url(#ribbon)" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.8"/>
              <path d="M50 100 L100 130 L150 100" stroke="#FFD700" strokeWidth="4" strokeLinecap="round" fill="none" />
              <ellipse cx="100" cy="130" rx="85" ry="30" transform="rotate(-10 100 130)" stroke="url(#ringGlow)" strokeWidth="3" fill="none" />
            </svg>
          </div>

          <div style={{ position: "relative", zIndex: 1, maxWidth: "70%" }}>
            <h2 style={{ fontSize: 26, lineHeight: 1.2, fontWeight: 900, margin: 0, textShadow: "0 3px 8px rgba(0,0,0,0.3)" }}>
              Invita a tu<br/>comunidad
            </h2>
            <p style={{ fontSize: 13, lineHeight: 1.6, marginTop: 12, color: "#D6E8FF", fontWeight: 500 }}>
              Comparte tu código y muestra a otras personas cómo funciona el proyecto SG INVEST.
            </p>
          </div>
        </div>

        {/* TARJETA DEL CÓDIGO */}
        <div style={{
          background: isDark ? "#192333" : "#ffffff",
          border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
          borderRadius: 25,
          padding: 24,
          marginTop: 20,
          boxShadow: isDark ? "0 12px 25px rgba(0,0,0,0.18)" : "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
        }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: 0 }}>
            Tu código de invitación
          </h3>
          
          <div style={{
            padding: "20px",
            borderRadius: 18,
            background: isDark ? "#111B29" : "linear-gradient(135deg, #F0F6FF, #E0EDFF)",
            border: isDark ? "2px dashed #39485E" : "2px dashed #9AC2FF",
            color: isDark ? "#8BB8FF" : "#0751d8",
            textAlign: "center",
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 3,
            marginTop: 18,
            boxShadow: isDark ? "none" : "inset 0 2px 6px rgba(0,80,200,0.08)"
          }}>
            {referralCode || "CARGANDO..."}
          </div>

          <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
            <button
              onClick={copyCode}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                width: "100%",
                padding: 16,
                border: "none",
                borderRadius: 16,
                background: "linear-gradient(135deg, #168aff, #0751d8)",
                color: "#ffffff",
                fontSize: 15,
                fontWeight: 900,
                cursor: "pointer",
                boxShadow: "0 8px 20px rgba(16,91,220,0.3), inset 0 2px 3px rgba(255,255,255,0.3)",
                transition: "transform 0.1s"
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              Copiar código
            </button>

            <button
              onClick={shareInvitation}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                width: "100%",
                padding: 16,
                border: isDark ? "2px solid #39485E" : "2px solid #9AC2FF",
                borderRadius: 16,
                background: isDark ? "#111B29" : "#F0F6FF",
                color: isDark ? "#8BB8FF" : "#0751d8",
                fontSize: 15,
                fontWeight: 900,
                cursor: "pointer",
                transition: "transform 0.1s"
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3"></circle>
                <circle cx="6" cy="12" r="3"></circle>
                <circle cx="18" cy="19" r="3"></circle>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
              </svg>
              Compartir invitación
            </button>
          </div>
        </div>

        {/* TARJETA MI COMUNIDAD */}
        <div style={{
          background: isDark ? "#192333" : "#ffffff",
          border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
          borderRadius: 25,
          padding: 24,
          marginTop: 20,
          boxShadow: isDark ? "0 12px 25px rgba(0,0,0,0.18)" : "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
        }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: 0 }}>
            Mi comunidad
          </h3>

          <div style={{ textAlign: "center", padding: "35px 10px" }}>
            <div style={{ 
              fontSize: 48, 
              marginBottom: 15,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 90,
              height: 90,
              borderRadius: "50%",
              background: isDark ? "linear-gradient(145deg, #202D40, #172233)" : "linear-gradient(145deg, #F0F6FF, #DCEFFF)",
              boxShadow: isDark ? "0 8px 20px rgba(0,0,0,0.2)" : "0 8px 20px rgba(30,85,160,0.1), inset 0 2px 5px #FFFFFF"
            }}>
              🌐
            </div>

            <h4 style={{ fontWeight: 900, fontSize: 19, color: isDark ? "#E8EEF8" : "#092b68", margin: 0 }}>
              0 amigos registrados
            </h4>
            <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13, marginTop: 10, lineHeight: 1.6, maxWidth: 280, margin: "10px auto 0" }}>
              Todavía no hay invitaciones verificadas. Esta sección es demostrativa y aún no registra referidos reales.
            </p>
          </div>
        </div>

        {/* AVISO INFORMATIVO */}
        <div style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
          marginTop: 25,
          padding: "18px 20px",
          borderRadius: 22,
          background: isDark ? "linear-gradient(120deg, #1D3049, #202D40)" : "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(210,231,255,0.95))",
          border: isDark ? "1px solid #354B68" : "1px solid rgba(99,160,255,0.6)",
          boxShadow: isDark ? "0 8px 20px rgba(0,0,0,0.18)" : "0 8px 20px rgba(42,104,185,0.12), inset 0 1px 2px #ffffff",
        }}>
          <div style={{
            minWidth: 28, height: 28, borderRadius: "50%", display: "grid", placeItems: "center",
            background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#ffffff",
            fontSize: 16, fontWeight: 900, boxShadow: "0 4px 10px rgba(0,80,200,0.3)", fontFamily: "serif", marginTop: 2
          }}>
            i
          </div>
          <p style={{ margin: 0, color: isDark ? "#C3D2E8" : "#173d78", fontSize: 12, lineHeight: 1.6, fontWeight: 600 }}>
            <strong>Información:</strong> el código se genera a partir del identificador de tu cuenta. El registro de referidos, las recompensas y las verificaciones todavía no están conectados a un sistema central.
          </p>
        </div>

        <p style={{ textAlign: "center", color: isDark ? "#8291A8" : "#94a3b8", fontSize: 11, marginTop: 25, fontWeight: 600 }}>
          Cuenta: {email}
        </p>

        {message && (
          <p style={{
            marginTop: 15,
            padding: 14,
            background: "linear-gradient(135deg, #168aff, #0751d8)",
            color: "#ffffff",
            borderRadius: 14,
            fontSize: 13,
            fontWeight: 700,
            textAlign: "center",
            boxShadow: "0 6px 15px rgba(16,91,220,0.3)"
          }}>
            {message}
          </p>
        )}
      </div>
    </main>
  );
    }
