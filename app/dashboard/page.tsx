
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function DashboardPage() {
  const router = useRouter();

  const [username, setUsername] = useState("Usuario");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [balance, setBalance] = useState(0);
  const [ready, setReady] = useState(false);
  const [walletError, setWalletError] = useState("");

  const loadWallet = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("sg_wallets")
      .select("balance")
      .eq("user_id", userId)
      .eq("wallet_type", "main")
      .maybeSingle();

    if (error) {
      setWalletError("No se pudo consultar tu billetera.");
      return;
    }

    if (!data) {
      setWalletError("No se encontró tu billetera principal.");
      return;
    }

    setWalletError("");
    setBalance(Number(data.balance) || 0);
  }, []);

  useEffect(() => {
    let active = true;
    let interval: ReturnType<typeof setInterval> | undefined;
    let userId = "";

    async function initialize() {
      const { data } = await supabase.auth.getSession();

      if (!active) return;

      const user = data.session?.user;

      if (!user) {
        router.replace("/login");
        return;
      }

      userId = user.id;

      const metadata = user.user_metadata || {};

      setUsername(
        metadata.username ||
        metadata.full_name ||
        user.email?.split("@")[0] ||
        "Usuario"
      );

      setAvatarUrl(metadata.avatar_url || "");

      await loadWallet(user.id);

      if (!active) return;

      setReady(true);

      // Actualizar el saldo periódicamente.
      interval = setInterval(() => {
        if (active && userId) {
          loadWallet(userId);
        }
      }, 10000);
    }

    initialize();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && active) {
        router.replace("/login");
      }
    });

    return () => {
      active = false;

      if (interval) clearInterval(interval);

      subscription.unsubscribe();
    };
  }, [router, loadWallet]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const initials = username
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const formatSC = (value: number) =>
    `${value.toFixed(2)} SC`;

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
        background: "#f4f8ff",
        color: "#1762d5",
        fontWeight: 800
      }}>
        CARGANDO SG INVEST...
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
        padding: "18px 5%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#ffffff",
        borderBottom: "1px solid #e5eefb"
      }}>

        <Link
          href="/profile"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 11,
            textDecoration: "none",
            minWidth: 0
          }}
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Foto de perfil"
              style={{
                width: 49,
                height: 49,
                borderRadius: "50%",
                objectFit: "cover",
                border: "3px solid #e2edff"
              }}
            />
          ) : (
            <div style={{
              width: 49,
              height: 49,
              flexShrink: 0,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #1762d5, #55a5ff)",
              color: "#ffffff",
              display: "grid",
              placeItems: "center",
              fontSize: 17,
              fontWeight: 900,
              border: "3px solid #e2edff"
            }}>
              {initials || "U"}
            </div>
          )}

          <div style={{ minWidth: 0 }}>
            <div style={{
              color: "#718096",
              fontSize: 11
            }}>
              Bienvenido
            </div>

            <div style={{
              color: "#172b45",
              fontSize: 15,
              fontWeight: 900,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 180
            }}>
              {username}
            </div>

            <div style={{
              color: "#1762d5",
              fontSize: 10,
              fontWeight: 800
            }}>
              CUENTA SG INVEST
            </div>
          </div>
        </Link>

        <button
          type="button"
          aria-label="Notificaciones"
          onClick={() => router.push("/notifications")}
          style={{
            width: 43,
            height: 43,
            flexShrink: 0,
            borderRadius: 14,
            border: "1px solid #dce8f8",
            background: "#f5f9ff",
            color: "#1762d5",
            fontSize: 22,
            cursor: "pointer"
          }}
        >
          🔔
        </button>
      </header>

      <section style={{
        maxWidth: 850,
        margin: "auto",
        padding: "28px 5% 25px"
      }}>

        {/* BILLETERA PRINCIPAL */}

        <div style={{
          marginTop: 5,
          padding: 23,
          borderRadius: 25,
          color: "#ffffff",
          background: "linear-gradient(125deg, #1454bd, #3989ed, #65b4ff)",
          boxShadow: "0 15px 35px rgba(23, 98, 213, 0.22)",
          position: "relative",
          overflow: "hidden"
        }}>

          <div style={{
            position: "absolute",
            width: 180,
            height: 180,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.08)",
            right: -65,
            top: -65
          }} />

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            position: "relative"
          }}>

            <div style={{ minWidth: 0 }}>
              <p style={{
                fontSize: 12,
                fontWeight: 700,
                opacity: 0.9,
                letterSpacing: 1
              }}>
                BILLETERA PRINCIPAL
              </p>

              <h1 style={{
                fontSize: 32,
                fontWeight: 900,
                marginTop: 12,
                overflowWrap: "anywhere"
              }}>
                {formatSC(balance)}
              </h1>

              <p style={{
                fontSize: 11,
                marginTop: 7,
                opacity: 0.85
              }}>
                Silver Coin · SC
              </p>
            </div>

            <div style={{
              width: 83,
              height: 83,
              flexShrink: 0,
              borderRadius: 24,
              background: "rgba(255,255,255,0.17)",
              border: "1px solid rgba(255,255,255,0.28)",
              display: "grid",
              placeItems: "center",
              fontSize: 48
            }}>
              👛
            </div>

          </div>

          {walletError && (
            <p style={{
              position: "relative",
              fontSize: 12,
              color: "#fff0c2",
              marginTop: 12
            }}>
              {walletError}
            </p>
          )}

          <div style={{
            marginTop: 23,
            paddingTop: 17,
            borderTop: "1px solid rgba(255,255,255,0.25)",
            position: "relative",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10
          }}>
            <Link
              href="/bank"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
                padding: 14,
                borderRadius: 14,
                background: "#ffffff",
                color: "#1762d5",
                textDecoration: "none",
                fontWeight: 900,
                fontSize: 12
              }}
            >
              ＋ Agregar crédito
            </Link>

            <Link
              href="/wallets"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
                padding: 14,
                borderRadius: 14,
                background: "rgba(255,255,255,0.18)",
                border: "1px solid rgba(255,255,255,0.4)",
                color: "#ffffff",
                textDecoration: "none",
                fontWeight: 900,
                fontSize: 12
              }}
            >
              ⇄ Transferir
            </Link>
          </div>

        </div>

        <div style={{
          marginTop: 30,
          marginBottom: 16
        }}>
          <h2 style={{
            fontSize: 19,
            fontWeight: 900
          }}>
            Accesos rápidos
          </h2>

          <p style={{
            color: "#718096",
            fontSize: 12,
            marginTop: 5
          }}>
            Explora las opciones de tu cuenta
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 14
        }}>

          <Link href="/investments" style={{
            textDecoration: "none",
            color: "#172b45",
            background: "#ffffff",
            border: "1px solid #e4edfa",
            borderRadius: 21,
            padding: 21,
            minHeight: 125,
            boxShadow: "0 8px 25px rgba(30, 90, 160, 0.05)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 12
          }}>
            <span style={{ fontSize: 34 }}>📈</span>
            <strong style={{ fontSize: 14 }}>Inversiones</strong>
            <span style={{
              color: "#718096",
              fontSize: 11
            }}>
              Explorar simulaciones
            </span>
          </Link>

          <Link href="/friends" style={{
            textDecoration: "none",
            color: "#172b45",
            background: "#ffffff",
            border: "1px solid #e4edfa",
            borderRadius: 21,
            padding: 21,
            minHeight: 125,
            boxShadow: "0 8px 25px rgba(30, 90, 160, 0.05)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 12
          }}>
            <span style={{ fontSize: 34 }}>👥</span>
            <strong style={{ fontSize: 14 }}>Amigos</strong>
            <span style={{
              color: "#718096",
              fontSize: 11
            }}>
              Comparte invitaciones
            </span>
          </Link>

          <Link href="/history" style={{
            textDecoration: "none",
            color: "#172b45",
            background: "#ffffff",
            border: "1px solid #e4edfa",
            borderRadius: 21,
            padding: 21,
            minHeight: 125,
            boxShadow: "0 8px 25px rgba(30, 90, 160, 0.05)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 12
          }}>
            <span style={{ fontSize: 34 }}>◷</span>
            <strong style={{ fontSize: 14 }}>Historial</strong>
            <span style={{
              color: "#718096",
              fontSize: 11
            }}>
              Movimientos de demostración
            </span>
          </Link>

          <Link href="/profile" style={{
            textDecoration: "none",
            color: "#172b45",
            background: "#ffffff",
            border: "1px solid #e4edfa",
            borderRadius: 21,
            padding: 21,
            minHeight: 125,
            boxShadow: "0 8px 25px rgba(30, 90, 160, 0.05)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 12
          }}>
            <span style={{ fontSize: 34 }}>◎</span>
            <strong style={{ fontSize: 14 }}>Perfil</strong>
            <span style={{
              color: "#718096",
              fontSize: 11
            }}>
              Tu información personal
            </span>
          </Link>

        </div>

        <div style={{
          marginTop: 24,
          padding: 15,
          borderRadius: 15,
          background: "#e5f1ff",
          color: "#315b8e",
          fontSize: 11,
          lineHeight: 1.7
        }}>
          <strong>Modo de demostración:</strong> los saldos SC
          representan créditos ficticios. No son dinero real
          ni representan inversiones financieras.
        </div>

        <button
          onClick={logout}
          style={{
            width: "100%",
            marginTop: 20,
            padding: 14,
            border: "1px solid #dce8f8",
            borderRadius: 13,
            background: "#ffffff",
            color: "#64748b",
            fontWeight: 800,
            cursor: "pointer"
          }}
        >
          Cerrar sesión
        </button>

      </section>

      <nav style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        display: "flex",
        justifyContent: "space-around",
        padding: "13px 3% calc(13px + env(safe-area-inset-bottom))",
        background: "rgba(255,255,255,0.97)",
        borderTop: "1px solid #e1eafa",
        backdropFilter: "blur(12px)"
      }}>

        <Link href="/dashboard" style={{
          ...navStyle,
          color: "#1762d5"
        }}>
          <span style={{ fontSize: 22 }}>⌂</span>
          Home
        </Link>

        <Link href="/investments" style={navStyle}>
          <span style={{ fontSize: 22 }}>📈</span>
          Inversiones
        </Link>

        <Link href="/friends" style={navStyle}>
          <span style={{ fontSize: 22 }}>👥</span>
          Amigos
        </Link>

        <Link href="/profile" style={navStyle}>
          <span style={{ fontSize: 22 }}>◎</span>
          Perfil
        </Link>

      </nav>
    </main>
  );
}
