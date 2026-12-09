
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
        color: "#1762d5",
        fontWeight: 800
      }}>
        CARGANDO PERFIL...
      </main>
    );
  }

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e4edfa",
    borderRadius: 19,
    padding: 19,
    marginTop: 15,
    boxShadow: "0 8px 25px rgba(30, 90, 160, 0.05)"
  } as const;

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
          Mi perfil
        </h1>

        <p style={{
          color: "#718096",
          fontSize: 13,
          marginTop: 7
        }}>
          Administra tu información personal.
        </p>
      </header>

      <section style={{
        maxWidth: 700,
        margin: "auto",
        padding: "25px 5%"
      }}>
        <div style={{
          borderRadius: 23,
          padding: 25,
          background: "linear-gradient(125deg, #1454bd, #3989ed, #65b4ff)",
          color: "#ffffff",
          textAlign: "center",
          boxShadow: "0 15px 35px rgba(23, 98, 213, 0.18)"
        }}>
          <div style={{
            width: 82,
            height: 82,
            borderRadius: "50%",
            background: "#ffffff",
            color: "#1762d5",
            display: "grid",
            placeItems: "center",
            fontSize: 35,
            fontWeight: 900,
            margin: "0 auto 15px"
          }}>
            {username.charAt(0).toUpperCase()}
          </div>

          <h2 style={{
            fontSize: 23,
            fontWeight: 900
          }}>
            {username}
          </h2>

          <p style={{
            fontSize: 12,
            opacity: 0.9,
            marginTop: 7
          }}>
            Miembro de SG INVEST
          </p>

          <div style={{
            display: "inline-block",
            marginTop: 14,
            padding: "7px 13px",
            borderRadius: 30,
            background: "rgba(255,255,255,0.2)",
            fontSize: 11,
            fontWeight: 800
          }}>
            SILVER COIN · SC
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{
            fontSize: 16,
            fontWeight: 900,
            marginBottom: 18
          }}>
            Información de la cuenta
          </h3>

          <div style={{ marginBottom: 18 }}>
            <p style={{
              color: "#94a3b8",
              fontSize: 11
            }}>
              Nombre de usuario
            </p>

            <p style={{
              fontWeight: 800,
              fontSize: 14,
              marginTop: 5
            }}>
              {username}
            </p>
          </div>

          <div style={{ marginBottom: 18 }}>
            <p style={{
              color: "#94a3b8",
              fontSize: 11
            }}>
              Correo electrónico
            </p>

            <p style={{
              fontWeight: 800,
              fontSize: 14,
              marginTop: 5,
              overflowWrap: "anywhere"
            }}>
              {email}
            </p>
          </div>

          <div style={{ marginBottom: 18 }}>
            <p style={{
              color: "#94a3b8",
              fontSize: 11
            }}>
              Fecha de registro
            </p>

            <p style={{
              fontWeight: 800,
              fontSize: 14,
              marginTop: 5
            }}>
              {createdAt}
            </p>
          </div>

          <div>
            <p style={{
              color: "#94a3b8",
              fontSize: 11
            }}>
              Identificador de usuario
            </p>

            <p style={{
              fontSize: 11,
              fontWeight: 700,
              marginTop: 7,
              overflowWrap: "anywhere"
            }}>
              {userId}
            </p>

            <button
              onClick={copyUserId}
              style={{
                marginTop: 12,
                border: "1px solid #dce8f8",
                background: "#f5f9ff",
                color: "#1762d5",
                borderRadius: 10,
                padding: "9px 13px",
                fontSize: 12,
                fontWeight: 800
              }}
            >
              Copiar identificador
            </button>
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{
            fontSize: 16,
            fontWeight: 900,
            marginBottom: 15
          }}>
            Configuración
          </h3>

          <Link href="/settings" style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "14px 0",
            borderBottom: "1px solid #edf2fa",
            color: "#263c58",
            textDecoration: "none",
            fontSize: 13,
            fontWeight: 700
          }}>
            Ajustes de cuenta
            <span style={{ color: "#1762d5" }}>›</span>
          </Link>

          <button
            onClick={logout}
            style={{
              width: "100%",
              marginTop: 18,
              padding: 14,
              border: "1px solid #f4d6da",
              borderRadius: 12,
              background: "#fff5f5",
              color: "#c33c4b",
              fontWeight: 800
            }}
          >
            Cerrar sesión
          </button>
        </div>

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

        <p style={{
          textAlign: "center",
          color: "#94a3b8",
          fontSize: 11,
          marginTop: 25
        }}>
          SG INVEST · Silver Coin (SC)
        </p>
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
              color: item.href === "/profile" ? "#1762d5" : "#64748b",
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
