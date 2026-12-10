"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function FriendsPage() {
  const router = useRouter();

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
        background: "linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
        color: "#1762d5",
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
      background: "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(119,190,255,0.2), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
      color: "#102d5c",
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
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: "#092b68", letterSpacing: -1 }}>
            Comunidad
          </h1>
          <p style={{ color: "#526d94", lineHeight: 1.5, fontSize: 14, margin: "6px 0 0", fontWeight: 500 }}>
            Comparte SG INVEST con tus amigos.
          </p>
        </header>

        {/* TARJETA PRINCIPAL (INVITA A TU COMUNIDAD) */}
        <div style={{
          position: "relative",
          borderRadius: 27,
          padding: "30px 25px",
          overflow: "hidden",
          color: "#ffffff",
          background: "linear-gradient(125deg, #071D43 0%, #0D3980 42%, #087CF0 100%)",
          border: "2px solid rgba(105,205,255,0.7)",
          boxShadow: "0 17px 35px rgba(12,76,174,0.35), inset 0 2px 4px rgba(255,255,255,0.35)",
        }}>
          {/* CONTENIDO DE LA TARJETA */}
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ 
              fontSize: 34, 
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 60,
              height: 60,
              borderRadius: 18,
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.25)",
              boxShadow: "inset 0 2px 5px rgba(255,255,255,0.2)"
            }}>
              👥
            </div>

            <h2 style={{ fontSize: 26, lineHeight: 1.2, fontWeight: 900, margin: "16px 0 0", textShadow: "0 3px 8px rgba(0,0,0,0.3)" }}>
              Invita a tu comunidad
            </h2>

            <p style={{ fontSize: 14, lineHeight: 1.6, marginTop: 12, color: "#D6E8FF", fontWeight: 500 }}>
              Comparte tu código para mostrar a otras personas cómo funciona el proyecto SG INVEST.
            </p>
          </div>
        </div>

        {/* TARJETA DEL CÓDIGO */}
        <div style={{
          background: "#ffffff",
          border: "1px solid rgba(190,215,250,0.75)",
          borderRadius: 25,
          padding: 24,
          marginTop: 20,
          boxShadow: "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
        }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: "#092b68", margin: 0 }}>
            Tu código de invitación
          </h3>
          
          {/* Caja del código */}
          <div style={{
            padding: "20px",
            borderRadius: 18,
            background: "linear-gradient(135deg, #F0F6FF, #E0EDFF)",
            border: "2px dashed #9AC2FF",
            color: "#0751d8",
            textAlign: "center",
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 3,
            marginTop: 18,
            boxShadow: "inset 0 2px 6px rgba(0,80,200,0.08)"
          }}>
            {referralCode || "CARGANDO..."}
          </div>

          {/* Botones */}
          <button
            onClick={copyCode}
            style={{
              width: "100%",
              marginTop: 20,
              padding: 16,
              border: "none",
              borderRadius: 16,
              background: "linear-gradient(135deg, #168aff, #0751d8)",
              color: "#ffffff",
              fontSize: 15,
              fontWeight: 900,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(16,91,220,0.3), inset 0 2px 3px rgba(255,255,255,0.3)"
            }}
          >
            Copiar código
          </button>

          <button
            onClick={shareInvitation}
            style={{
              width: "100%",
              marginTop: 12,
              padding: 16,
              border: "2px solid #9AC2FF",
              borderRadius: 16,
              background: "#F0F6FF",
              color: "#0751d8",
              fontSize: 15,
              fontWeight: 900,
              cursor: "pointer"
            }}
          >
            Compartir invitación
          </button>
        </div>

        {/* TARJETA MI COMUNIDAD */}
        <div style={{
          background: "#ffffff",
          border: "1px solid rgba(190,215,250,0.75)",
          borderRadius: 25,
          padding: 24,
          marginTop: 20,
          boxShadow: "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
        }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: "#092b68", margin: 0 }}>
            Mi comunidad
          </h3>

          <div style={{ textAlign: "center", padding: "35px 10px" }}>
            {/* Emoji del globo en un contenedor con sombra */}
            <div style={{ 
              fontSize: 48, 
              marginBottom: 15,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 90,
              height: 90,
              borderRadius: "50%",
              background: "linear-gradient(145deg, #F0F6FF, #DCEFFF)",
              boxShadow: "0 8px 20px rgba(30,85,160,0.1), inset 0 2px 5px #FFFFFF"
            }}>
              🌐
            </div>

            <h4 style={{ fontWeight: 900, fontSize: 19, color: "#092b68", margin: 0 }}>
              0 amigos registrados
            </h4>
            <p style={{ color: "#64748b", fontSize: 13, marginTop: 10, lineHeight: 1.6, maxWidth: 280, margin: "10px auto 0" }}>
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
          background: "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(210,231,255,0.95))",
          border: "1px solid rgba(99,160,255,0.6)",
          boxShadow: "0 8px 20px rgba(42,104,185,0.12), inset 0 1px 2px #ffffff",
        }}>
          <div style={{
            minWidth: 28, height: 28, borderRadius: "50%", display: "grid", placeItems: "center",
            background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#ffffff",
            fontSize: 16, fontWeight: 900, boxShadow: "0 4px 10px rgba(0,80,200,0.3)", fontFamily: "serif", marginTop: 2
          }}>
            i
          </div>
          <p style={{ margin: 0, color: "#173d78", fontSize: 12, lineHeight: 1.6, fontWeight: 600 }}>
            <strong>Información:</strong> el código se genera a partir del identificador de tu cuenta. El registro de referidos, las recompensas y las verificaciones todavía no están conectados a un sistema central.
          </p>
        </div>

        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: 11, marginTop: 25, fontWeight: 600 }}>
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
