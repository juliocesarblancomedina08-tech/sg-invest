"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function ProfilePage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      const user = data.user;

      setEmail(user.email || "");
      setUsername(
        user.user_metadata?.username ||
        user.email?.split("@")[0] ||
        "Usuario"
      );
      setUserId(user.id);
      setCreatedAt(
        new Date(user.created_at).toLocaleDateString("es-ES")
      );

      setReady(true);
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router]);

  async function copyUserId() {
    try {
      await navigator.clipboard.writeText(userId);
      setMessage("Identificador copiado correctamente.");
      setTimeout(() => setMessage(""), 3000);
    } catch {
      setMessage("No se pudo copiar el identificador.");
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage("No se pudo cerrar la sesión. Inténtalo nuevamente.");
      return;
    }

    router.replace("/login");
    router.refresh();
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
        CARGANDO PERFIL...
      </main>
    );
  }

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid rgba(190,215,250,0.75)",
    borderRadius: 25,
    padding: 24,
    marginTop: 20,
    boxShadow: "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
  } as const;

  return (
    <main style={{
      minHeight: "100vh",
      padding: "25px 18px 40px",
      background: "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(119,190,255,0.2), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
      color: "#102d5c",
      fontFamily: "Arial, Helvetica, sans-serif",
      overflow: "hidden",
    }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        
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
            Mi perfil
          </h1>
          <p style={{ color: "#526d94", lineHeight: 1.5, fontSize: 14, margin: "6px 0 0", fontWeight: 500 }}>
            Administra tu información personal.
          </p>
        </header>

        {/* TARJETA PRINCIPAL (HERO) */}
        <div style={{
          position: "relative",
          borderRadius: 27,
          padding: "35px 25px",
          overflow: "hidden",
          color: "#ffffff",
          textAlign: "center",
          background: "linear-gradient(125deg, #071D43 0%, #0D3980 42%, #087CF0 100%)",
          border: "2px solid rgba(105,205,255,0.7)",
          boxShadow: "0 17px 35px rgba(12,76,174,0.35), inset 0 2px 4px rgba(255,255,255,0.35)",
        }}>
          {/* Luz decorativa superior */}
          <div style={{
            position: "absolute", width: 300, height: 300, borderRadius: "50%",
            right: -100, top: -100, background: "radial-gradient(circle, rgba(86,195,255,0.3), transparent 70%)",
            filter: "blur(10px)", zIndex: 0
          }} />

          <div style={{ position: "relative", zIndex: 1 }}>
            {/* Avatar con la inicial */}
            <div style={{
              width: 85,
              height: 85,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #FFFFFF, #EAF3FF)",
              color: "#0751d8",
              display: "grid",
              placeItems: "center",
              fontSize: 38,
              fontWeight: 900,
              margin: "0 auto 16px",
              boxShadow: "0 8px 20px rgba(0,0,0,0.15), inset 0 -2px 5px rgba(0,0,0,0.05)",
              border: "2px solid #FFFFFF"
            }}>
              {username.charAt(0).toUpperCase()}
            </div>

            <h2 style={{ fontSize: 26, fontWeight: 900, margin: 0, textShadow: "0 3px 8px rgba(0,0,0,0.3)" }}>
              {username}
            </h2>

            <p style={{ fontSize: 14, color: "#D6E8FF", marginTop: 6, fontWeight: 500 }}>
              Miembro de SG INVEST
            </p>

            {/* Etiqueta Silver Coin */}
            <div style={{
              display: "inline-block",
              marginTop: 16,
              padding: "8px 16px",
              borderRadius: 30,
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.3)",
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1,
              boxShadow: "inset 0 2px 5px rgba(255,255,255,0.2)"
            }}>
              SILVER COIN · SC
            </div>
          </div>
        </div>

        {/* TARJETA DE INFORMACIÓN */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: "#092b68", margin: "0 0 20px 0" }}>
            Información de la cuenta
          </h3>

          <div style={{ marginBottom: 18 }}>
            <p style={{ color: "#64748b", fontSize: 12, fontWeight: 600, margin: 0 }}>
              Nombre de usuario
            </p>
            <p style={{ fontWeight: 900, fontSize: 15, color: "#102d5c", margin: "4px 0 0" }}>
              {username}
            </p>
          </div>

          <div style={{ marginBottom: 18 }}>
            <p style={{ color: "#64748b", fontSize: 12, fontWeight: 600, margin: 0 }}>
              Correo electrónico
            </p>
            <p style={{ fontWeight: 900, fontSize: 15, color: "#102d5c", margin: "4px 0 0", overflowWrap: "anywhere" }}>
              {email}
            </p>
          </div>

          <div style={{ marginBottom: 18 }}>
            <p style={{ color: "#64748b", fontSize: 12, fontWeight: 600, margin: 0 }}>
              Fecha de registro
            </p>
            <p style={{ fontWeight: 900, fontSize: 15, color: "#102d5c", margin: "4px 0 0" }}>
              {createdAt}
            </p>
          </div>

          <div>
            <p style={{ color: "#64748b", fontSize: 12, fontWeight: 600, margin: 0 }}>
              Identificador de usuario
            </p>
            <p style={{ fontSize: 13, fontWeight: 800, color: "#102d5c", margin: "6px 0 0", overflowWrap: "anywhere" }}>
              {userId}
            </p>

            {/* Botón Copiar ID */}
            <button
              onClick={copyUserId}
              style={{
                marginTop: 14,
                border: "2px solid #9AC2FF",
                background: "linear-gradient(180deg, #FFFFFF, #EAF3FF)",
                color: "#0751d8",
                borderRadius: 14,
                padding: "12px 18px",
                fontSize: 13,
                fontWeight: 900,
                cursor: "pointer",
                boxShadow: "0 6px 15px rgba(16,91,220,0.15), inset 0 2px 3px #FFFFFF"
              }}
            >
              Copiar identificador
            </button>
          </div>
        </div>

        {/* TARJETA DE CONFIGURACIÓN */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: "#092b68", margin: "0 0 15px 0" }}>
            Configuración
          </h3>

          <Link href="/settings" style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 0",
            borderBottom: "1px solid #E0EDFF",
            color: "#102d5c",
            textDecoration: "none",
            fontSize: 15,
            fontWeight: 800
          }}>
            Ajustes de cuenta
            <span style={{ color: "#168aff", fontSize: 20, fontWeight: 900 }}>›</span>
          </Link>

          {/* Botón Cerrar Sesión */}
          <button
            onClick={logout}
            style={{
              width: "100%",
              marginTop: 20,
              padding: 16,
              border: "1px solid #F4D6DA",
              borderRadius: 16,
              background: "#FFF5F5",
              color: "#C33C4B",
              fontWeight: 900,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(195,60,75,0.08)"
            }}
          >
            Cerrar sesión
          </button>
        </div>

        {/* PIE DE PÁGINA */}
        <p style={{
          textAlign: "center",
          color: "#94a3b8",
          fontSize: 12,
          marginTop: 30,
          fontWeight: 600
        }}>
          SG INVEST · Silver Coin (SC)
        </p>

        {/* MENSAJE FLOTANTE (TOAST) */}
        {message && (
          <div style={{
            position: "fixed",
            bottom: 30,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#092b68",
            color: "#ffffff",
            padding: "14px 24px",
            borderRadius: 30,
            fontSize: 14,
            fontWeight: 700,
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            zIndex: 50
          }}>
            {message}
          </div>
        )}
      </div>
    </main>
  );
    }
