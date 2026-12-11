"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";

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
      setAvatarUrl(user.user_metadata?.avatar_url || "");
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
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: isDark ? "#101722" : "linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
          color: isDark ? "#8BB8FF" : "#1762d5",
          fontWeight: 800,
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        CARGANDO PERFIL...
      </main>
    );
  }

  const cardStyle = {
    background: isDark ? "#192333" : "#ffffff",
    border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
    borderRadius: 25,
    padding: 24,
    marginTop: 20,
    boxShadow: isDark 
      ? "0 12px 25px rgba(0,0,0,0.18)" 
      : "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
  } as const;

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "25px 18px 40px",
        background: isDark
          ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(60,100,180,0.10), transparent 40%), linear-gradient(145deg, #101722, #151F2D 48%, #101722)"
          : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(119,190,255,0.2), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
        color: isDark ? "#E8EEF8" : "#102d5c",
        fontFamily: "Arial, Helvetica, sans-serif",
        overflow: "hidden",
      }}
    >
      <div style={{ maxWidth: 700, margin: "0 auto" }}>

        {/* BOTÓN VOLVER AL INICIO */}
        <Link
          href="/dashboard"
          className="back-btn"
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
          <h1
            style={{
              fontSize: 32,
              fontWeight: 900,
              margin: 0,
              color: isDark ? "#E8EEF8" : "#092b68",
              letterSpacing: -1,
            }}
          >
            Mi perfil
          </h1>
          <p
            style={{
              color: isDark ? "#A9B8CC" : "#526d94",
              lineHeight: 1.5,
              fontSize: 14,
              margin: "6px 0 0",
              fontWeight: 500,
            }}
          >
            Administra tu información personal.
          </p>
        </header>

        {/* TARJETA PRINCIPAL */}
        <div
          style={{
            position: "relative",
            borderRadius: 27,
            padding: "40px 25px 35px",
            overflow: "hidden",
            color: "#ffffff",
            textAlign: "center",
            background: "linear-gradient(125deg, #071D43 0%, #0D3980 42%, #087CF0 100%)",
            border: isDark ? "2px solid #34445B" : "2px solid rgba(105,205,255,0.7)",
            boxShadow: isDark 
              ? "0 17px 35px rgba(0,0,0,0.3)" 
              : "0 17px 35px rgba(12,76,174,0.35), inset 0 2px 4px rgba(255,255,255,0.35)",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 300,
              height: 300,
              borderRadius: "50%",
              right: -100,
              top: -100,
              background: "radial-gradient(circle, rgba(86,195,255,0.3), transparent 70%)",
              filter: "blur(10px)",
              zIndex: 0,
            }}
          />

          <div style={{ position: "relative", zIndex: 1 }}>
            {/* FOTO DE PERFIL */}
            <div
              style={{
                width: 105,
                height: 105,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #FFFFFF, #EAF3FF)",
                color: "#0751d8",
                display: "grid",
                placeItems: "center",
                fontSize: 42,
                fontWeight: 900,
                margin: "0 auto 18px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.2), inset 0 -2px 6px rgba(0,0,0,0.05)",
                border: isDark ? "3px solid #34445B" : "3px solid #FFFFFF",
                overflow: "hidden",
              }}
            >
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt="Foto de perfil"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                username.charAt(0).toUpperCase()
              )}
            </div>

            <h2
              style={{
                fontSize: 26,
                fontWeight: 900,
                margin: 0,
                textShadow: "0 3px 8px rgba(0,0,0,0.3)",
              }}
            >
              {username}
            </h2>

            <p
              style={{
                fontSize: 14,
                color: "#D6E8FF",
                marginTop: 6,
                fontWeight: 500,
              }}
            >
              Miembro de SG INVEST
            </p>

            {/* BOTÓN EDITAR PERFIL */}
            <Link
              href="/settings"
              className="edit-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                marginTop: 20,
                minWidth: 190,
                padding: "12px 22px",
                borderRadius: 30,
                background: "rgba(255,255,255,0.15)",
                border: isDark ? "1px solid rgba(255,255,255,0.3)" : "1px solid rgba(255,255,255,0.5)",
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 900,
                letterSpacing: 0.8,
                textDecoration: "none",
                boxShadow: "inset 0 2px 5px rgba(255,255,255,0.2), 0 5px 15px rgba(0,0,0,0.15)",
                backdropFilter: "blur(10px)",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
              EDITAR PERFIL
            </Link>
          </div>
        </div>

        {/* INFORMACIÓN DE LA CUENTA */}
        <div style={cardStyle}>
          <h3
            style={{
              fontSize: 18,
              fontWeight: 900,
              color: isDark ? "#E8EEF8" : "#092b68",
              margin: "0 0 20px 0",
              display: "flex",
              alignItems: "center",
              gap: 8
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#168aff"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
            Información de la cuenta
          </h3>

          <div style={{ marginBottom: 18, borderBottom: isDark ? "1px solid #303D50" : "1px solid #E0EDFF", paddingBottom: 12 }}>
            <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12, fontWeight: 600, margin: 0 }}>
              Nombre de usuario
            </p>
            <p style={{ fontWeight: 900, fontSize: 15, color: isDark ? "#E8EEF8" : "#102d5c", margin: "4px 0 0" }}>
              {username}
            </p>
          </div>

          <div style={{ marginBottom: 18, borderBottom: isDark ? "1px solid #303D50" : "1px solid #E0EDFF", paddingBottom: 12 }}>
            <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12, fontWeight: 600, margin: 0 }}>
              Correo electrónico
            </p>
            <p style={{ fontWeight: 900, fontSize: 15, color: isDark ? "#E8EEF8" : "#102d5c", margin: "4px 0 0", overflowWrap: "anywhere" }}>
              {email}
            </p>
          </div>

          <div style={{ marginBottom: 18, borderBottom: isDark ? "1px solid #303D50" : "1px solid #E0EDFF", paddingBottom: 12 }}>
            <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12, fontWeight: 600, margin: 0 }}>
              Fecha de registro
            </p>
            <p style={{ fontWeight: 900, fontSize: 15, color: isDark ? "#E8EEF8" : "#102d5c", margin: "4px 0 0" }}>
              {createdAt}
            </p>
          </div>

          <div>
            <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 12, fontWeight: 600, margin: 0 }}>
              Identificador de usuario
            </p>
            <p style={{ fontSize: 13, fontWeight: 800, color: isDark ? "#E8EEF8" : "#102d5c", margin: "6px 0 0", overflowWrap: "anywhere" }}>
              {userId}
            </p>

            {/* BOTÓN COPIAR ID */}
            <button
              onClick={copyUserId}
              className="copy-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                marginTop: 14,
                border: isDark ? "2px solid #39485E" : "2px solid #9AC2FF",
                background: isDark ? "linear-gradient(180deg, #202D40, #172233)" : "linear-gradient(180deg, #FFFFFF, #EAF3FF)",
                color: isDark ? "#8BB8FF" : "#0751d8",
                borderRadius: 14,
                padding: "11px 18px",
                fontSize: 13,
                fontWeight: 900,
                cursor: "pointer",
                boxShadow: isDark ? "none" : "0 4px 10px rgba(16,91,220,0.1), inset 0 2px 3px #FFFFFF",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              Copiar identificador
            </button>
          </div>
        </div>

        {/* TARJETA SOLO PARA CERRAR SESIÓN */}
        <div style={cardStyle}>
          <button
            onClick={logout}
            className="logout-btn"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              width: "100%",
              padding: 16,
              border: isDark ? "1px solid #4A2B33" : "1px solid #F4D6DA",
              borderRadius: 16,
              background: isDark ? "#2A1B1F" : "#FFF5F5",
              color: isDark ? "#FF8F9A" : "#C33C4B",
              fontWeight: 900,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: isDark ? "none" : "0 4px 12px rgba(195,60,75,0.08)",
              transition: "all 0.2s ease"
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Cerrar sesión
          </button>
        </div>

        {/* PIE DE PÁGINA */}
        <p
          style={{
            textAlign: "center",
            color: isDark ? "#8291A8" : "#94a3b8",
            fontSize: 12,
            marginTop: 30,
            fontWeight: 600,
          }}
        >
          SG INVEST · Silver Coin (SC)
        </p>

        {/* MENSAJE FLOTANTE (TOAST) */}
        {message && (
          <div
            className="toast-message"
            style={{
              position: "fixed",
              bottom: 30,
              left: "50%",
              background: isDark ? "#0751d8" : "#092b68",
              color: "#ffffff",
              padding: "14px 24px",
              borderRadius: 30,
              fontSize: 14,
              fontWeight: 700,
              boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
              zIndex: 50,
              width: "max-content",
              maxWidth: "90%",
              textAlign: "center",
            }}
          >
            {message}
          </div>
        )}
      </div>

      {/* ESTILOS PARA HOVER Y ANIMACIONES */}
      <style>{`
        .back-btn { transition: all 0.3s ease; }
        .back-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 28px rgba(16,91,220,0.6), inset 0 2px 4px rgba(255,255,255,0.5) !important;
        }

        .edit-btn { transition: all 0.3s ease; }
        .edit-btn:hover {
          background: rgba(255,255,255,0.25) !important;
          transform: translateY(-2px);
          box-shadow: inset 0 2px 5px rgba(255,255,255,0.3), 0 8px 20px rgba(0,0,0,0.2) !important;
        }

        .copy-btn { transition: all 0.2s ease; }
        .copy-btn:hover {
          transform: translateY(-2px);
          filter: brightness(1.05);
        }

        .logout-btn:hover {
          filter: brightness(1.1);
          transform: translateY(-2px);
        }

        .toast-message {
          animation: slideUp 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          transform: translateX(-50%) translateY(20px);
          opacity: 0;
        }

        @keyframes slideUp {
          to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </main>
  );
                                     }
