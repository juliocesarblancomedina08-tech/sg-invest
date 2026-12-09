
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

      <nav style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        display: "flex",
        justifyContent: "space-around",
        padding: "13px 5% calc(13px + env(safe-area-inset-bottom))",
        background: "rgba(255,255,255,0.97)",
        borderTop: "1px solid #e1eafa",
        backdropFilter: "blur(12px)"
      }}>
        {[
          { href: "/tasks", icon: "✓", label: "Tareas" },
          { href: "/bank", icon: "▤", label: "Banco" },
          { href: "/dashboard", icon: "⌂", label: "Home" },
          { href: "/profile", icon: "◎", label: "Perfil" },
          { href: "/friends", icon: "♧", label: "Amigos" }
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            style={{
              color: item.href === "/friends" ? "#1762d5" : "#64748b",
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 700
            }}
          >
            <span style={{ fontSize: 21 }}>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
