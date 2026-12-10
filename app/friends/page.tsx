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

  const navStyle = {
    color: "#64748b",
    textDecoration: "none",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    fontSize: 11,
    fontWeight: 700,
    flex: 1
  };

  if (!ready) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        color: "#1762d5",
        fontWeight: 800
      }}>
        CARGANDO AMIGOS...
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      paddingBottom: 100,
      background: "linear-gradient(145deg, #f8fbff, #edf5ff)",
      color: "#172b45",
      fontFamily: "Arial, Helvetica, sans-serif"
    }}>
      <header style={{
        padding: "20px 5%",
        background: "#ffffff",
        borderBottom: "1px solid #e5eefb"
      }}>
        <Link href="/dashboard" style={{
          color: "#1762d5",
          fontWeight: 800,
          textDecoration: "none"
        }}>
          ← Volver al inicio
        </Link>

        <h1 style={{
          fontSize: 27,
          fontWeight: 900,
          marginTop: 18
        }}>
          Comunidad
        </h1>

        <p style={{
          color: "#718096",
          fontSize: 13,
          marginTop: 7
        }}>
          Comparte SG INVEST con tus amigos.
        </p>
      </header>

      <section style={{
        maxWidth: 750,
        margin: "auto",
        padding: "25px 5%"
      }}>
        <div style={{
          padding: 25,
          borderRadius: 23,
          color: "#ffffff",
          background: "linear-gradient(125deg, #1454bd, #3989ed, #65b4ff)",
          boxShadow: "0 15px 35px rgba(23, 98, 213, 0.18)"
        }}>
          <div style={{ fontSize: 34 }}>👥</div>

          <h2 style={{
            fontSize: 24,
            fontWeight: 900,
            marginTop: 13
          }}>
            Invita a tu comunidad
          </h2>

          <p style={{
            fontSize: 13,
            lineHeight: 1.7,
            opacity: 0.9,
            marginTop: 9
          }}>
            Comparte tu código para mostrar a otras personas
            cómo funciona el proyecto SG INVEST.
          </p>
        </div>

        <div style={{
          background: "#ffffff",
          border: "1px solid #e4edfa",
          borderRadius: 20,
          padding: 21,
          marginTop: 20
        }}>
          <h3 style={{
            fontSize: 16,
            fontWeight: 900
          }}>
            Tu código de invitación
          </h3>

          <div style={{
            padding: 17,
            borderRadius: 13,
            background: "#f1f6ff",
            color: "#1762d5",
            textAlign: "center",
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            marginTop: 15
          }}>
            {referralCode}
          </div>

          <button
            onClick={copyCode}
            style={{
              width: "100%",
              marginTop: 14,
              padding: 14,
              border: 0,
              borderRadius: 12,
              background: "#1762d5",
              color: "#ffffff",
              fontWeight: 800
            }}
          >
            Copiar código
          </button>

          <button
            onClick={shareInvitation}
            style={{
              width: "100%",
              marginTop: 10,
              padding: 14,
              border: "1px solid #dce8f8",
              borderRadius: 12,
              background: "#f5f9ff",
              color: "#1762d5",
              fontWeight: 800
            }}
          >
            Compartir invitación
          </button>
        </div>

        <div style={{
          background: "#ffffff",
          border: "1px solid #e4edfa",
          borderRadius: 20,
          padding: 21,
          marginTop: 20
        }}>
          <h3 style={{
            fontSize: 16,
            fontWeight: 900
          }}>
            Mi comunidad
          </h3>

          <div style={{
            textAlign: "center",
            padding: "28px 10px"
          }}>
            <div style={{ fontSize: 38 }}>🌐</div>

            <h4 style={{
              fontWeight: 900,
              fontSize: 20,
              marginTop: 12
            }}>
              0 amigos registrados
            </h4>

            <p style={{
              color: "#94a3b8",
              fontSize: 12,
              marginTop: 8,
              lineHeight: 1.7
            }}>
              Todavía no hay invitaciones verificadas.
              Esta sección es demostrativa y aún no registra
              referidos reales.
            </p>
          </div>
        </div>

        <div style={{
          background: "#e5f1ff",
          color: "#315b8e",
          padding: 15,
          borderRadius: 14,
          marginTop: 20,
          fontSize: 11,
          lineHeight: 1.7
        }}>
          <strong>Información:</strong> el código se genera a partir
          del identificador de tu cuenta. El registro de referidos,
          las recompensas y las verificaciones todavía no están
          conectados a un sistema central.
        </div>

        <p style={{
          fontSize: 11,
          color: "#94a3b8",
          textAlign: "center",
          marginTop: 18,
          overflowWrap: "anywhere"
        }}>
          Cuenta: {email}
        </p>

        {message && (
          <p style={{
            marginTop: 15,
            padding: 13,
            background: "#e5f1ff",
            color: "#1762d5",
            borderRadius: 12,
            fontSize: 12,
            fontWeight: 700
          }}>
            {message}
          </p>
        )}
      </section>

      {/* ================= NAV INFERIOR SG INVEST ================= */}
      <nav style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-around",
        padding: "13px 2% calc(13px + env(safe-area-inset-bottom))",
        background: "rgba(255,255,255,0.97)",
        borderTop: "1px solid #e1eafa",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)"
      }}>

        {/* 1. Inversiones */}
        <Link href="/investments" style={navStyle}>
          <span style={{ fontSize: 22 }}>📈</span>
          Inversiones
        </Link>

        {/* 2. Amigos — SECCIÓN ACTIVA */}
        <Link
          href="/friends"
          aria-current="page"
          style={{
            ...navStyle,
            color: "#1762d5",
            fontWeight: 800
          }}
        >
          <span style={{ fontSize: 22 }}>👥</span>
          Amigos
        </Link>

        {/* 3. Home — centrado, icono grande, fondo azul */}
        <Link
          href="/dashboard"
          style={{
            ...navStyle,
            color: "#1762d5",
            fontWeight: 800
          }}
        >
          <span style={{
            width: 46,
            height: 46,
            borderRadius: 16,
            background: "linear-gradient(135deg, #2563eb, #1749b5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 5px 14px rgba(37,99,235,0.28)"
          }}>
            <svg
              width="27"
              height="27"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m3 10 9-7 9 7" />
              <path d="M5 9v12h14V9" />
              <path d="M9 21v-7h6v7" />
            </svg>
          </span>
          Home
        </Link>

        {/* 4. Logros — SOLO VISUAL, sin navegación */}
        <div
          style={{ ...navStyle, cursor: "default" }}
          aria-disabled="true"
          role="presentation"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {/* Lazo / cinta */}
            <path
              d="M20 34 13 55 27 49 32 59 37 49 51 55 44 34"
              fill="#2563EB"
              stroke="none"
            />
            {/* Medalla exterior */}
            <circle
              cx="32"
              cy="25"
              r="19"
              fill="#D6A64A"
              stroke="#F5D78E"
            />
            {/* Aro interior */}
            <circle
              cx="32"
              cy="25"
              r="14"
              stroke="#F5D78E"
            />
            {/* Estrella */}
            <path
              d="m32 14 3.3 7 7.7 1-5.5 5.5 1.3 7.5-6.8-3.5-6.8 3.5 1.3-7.5L21 22l7.7-1Z"
              fill="#F5D78E"
              stroke="none"
            />
          </svg>
          Logros
        </div>

        {/* 5. Perfil — SVG profesional */}
        <Link href="/profile" style={navStyle}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
          </svg>
          Perfil
        </Link>

      </nav>
      {/* ============== FIN NAV INFERIOR SG INVEST ============== */}

    </main>
  );
    }
