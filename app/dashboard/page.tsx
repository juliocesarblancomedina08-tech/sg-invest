"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";

export default function DashboardPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const [username, setUsername] = useState("Usuario");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [balance, setBalance] = useState(0);
  const [ready, setReady] = useState(false);
  const [walletError, setWalletError] = useState("");
  const [hasNotifications, setHasNotifications] = useState(false);

  // 1. FUNCIÓN PARA CARGAR LA BILLETERA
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

  // 2. EFECTO DE CARGA INICIAL Y ACTUALIZACIÓN CADA 10 SEGUNDOS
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

      // Actualizar el saldo periódicamente cada 10s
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

  // 3. CERRAR SESIÓN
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

  const formatSC = (value: number) => `${value.toFixed(2)} SC`;

  // 4. ESTILOS DINÁMICOS (TypeScript-safe)
  const navStyle = {
    color: isDark ? "#A9B8CC" : "#64748b",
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

  const quickCard = {
    textDecoration: "none",
    color: isDark ? "#E8EEF8" : "#102B59",
    background: isDark
      ? "linear-gradient(145deg, #202D40, #172233)"
      : "linear-gradient(145deg, #FFFFFF, #F8FBFF)",
    border: isDark
      ? "1px solid #34445B"
      : "1px solid rgba(190,215,250,0.75)",
    borderRadius: 25,
    padding: "19px 15px",
    minHeight: 145,
    boxShadow: isDark
      ? "0 12px 25px rgba(0,0,0,0.22)"
      : "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
    display: "flex",
    alignItems: "center",
    gap: 13,
    position: "relative" as const,
    overflow: "hidden"
  };

  // 5. PANTALLA DE CARGA
  if (!ready) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: isDark ? "#101722" : "#EDF5FF",
        color: isDark ? "#8BB8FF" : "#1762d5",
        fontWeight: 800,
        fontFamily: "Arial, Helvetica, sans-serif"
      }}>
        CARGANDO SG INVEST...
      </main>
    );
  }

  // 6. RENDERIZADO PRINCIPAL
  return (
    <main style={{
      minHeight: "100vh",
      paddingBottom: 120,
      background: isDark
        ? `
          radial-gradient(ellipse at 5% 5%, rgba(35,95,180,0.16), transparent 35%),
          radial-gradient(ellipse at 95% 35%, rgba(60,100,180,0.10), transparent 35%),
          linear-gradient(145deg, #101722 0%, #151F2D 48%, #101722 100%)
        `
        : `
          radial-gradient(ellipse at 5% 5%, rgba(65,150,255,0.20), transparent 35%),
          radial-gradient(ellipse at 95% 35%, rgba(100,150,255,0.14), transparent 35%),
          linear-gradient(145deg, #EAF3FF 0%, #F5F9FF 48%, #E5F0FF 100%)
        `,
      color: isDark ? "#E8EEF8" : "#102B59",
      fontFamily: "Arial, Helvetica, sans-serif",
      position: "relative",
      overflowX: "hidden"
    }}>

      {/* DECORACIÓN DEL FONDO */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 230,
        background: isDark
          ? "linear-gradient(125deg, rgba(80,120,180,0.10), rgba(75,155,255,0.04))"
          : "linear-gradient(125deg, rgba(255,255,255,0.65), rgba(75,155,255,0.12))",
        clipPath: "polygon(0 0, 100% 0, 100% 55%, 55% 100%, 0 55%)",
        pointerEvents: "none"
      }} />

      {/* ENCABEZADO */}
      <header style={{
        position: "relative",
        zIndex: 1,
        padding: "22px 5%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: isDark ? "rgba(20,29,43,0.78)" : "rgba(255,255,255,0.60)",
        borderBottom: isDark ? "1px solid #303D50" : "1px solid rgba(190,210,240,0.65)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)"
      }}>

        <Link
          href="/profile"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            textDecoration: "none",
            minWidth: 0
          }}
        >
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt="Foto de perfil"
              style={{
                width: 54,
                height: 54,
                borderRadius: "50%",
                objectFit: "cover",
                border: isDark ? "3px solid #303D50" : "3px solid #FFFFFF",
                boxShadow: "0 5px 15px rgba(30,90,180,0.20)"
              }}
            />
          ) : (
            <div style={{
              width: 54,
              height: 54,
              flexShrink: 0,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #168DFF, #123F9A)",
              color: "#FFFFFF",
              display: "grid",
              placeItems: "center",
              fontSize: 18,
              fontWeight: 900,
              border: isDark ? "3px solid #303D50" : "3px solid #FFFFFF",
              boxShadow: "0 5px 15px rgba(30,90,180,0.20)"
            }}>
              {initials || "U"}
            </div>
          )}

          <div style={{ minWidth: 0 }}>
            <div style={{
              color: isDark ? "#A9B8CC" : "#526D96",
              fontSize: 12,
              marginBottom: 2
            }}>
              Bienvenido
            </div>

            <div style={{
              color: isDark ? "#F1F5FB" : "#102B59",
              fontSize: 19,
              fontWeight: 900,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 190,
              marginBottom: 4
            }}>
              {username}
            </div>

            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              background: "linear-gradient(90deg, #168DFF, #0754CF)",
              color: "#FFFFFF",
              padding: "4px 10px",
              borderRadius: 20,
              fontSize: 9,
              fontWeight: 900,
              letterSpacing: 0.5
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#FFD700">
                <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
              </svg>
              CUENTA SG INVEST
            </div>
          </div>
        </Link>

        {/* BOTONES DEL ENCABEZADO (TEMA Y NOTIFICACIONES) */}
        <div style={{ display: "flex", alignItems: "center", gap: 9, flexShrink: 0 }}>

          <button
            type="button"
            aria-label={isDark ? "Activar modo claro" : "Activar modo oscuro"}
            onClick={toggleTheme}
            style={{
              width: 48,
              height: 48,
              borderRadius: 17,
              border: isDark ? "1px solid #394A62" : "1px solid #FFFFFF",
              background: isDark ? "#202D40" : "rgba(255,255,255,0.95)",
              color: isDark ? "#FFD76A" : "#1762D5",
              fontSize: 23,
              cursor: "pointer",
              boxShadow: isDark ? "0 6px 18px rgba(0,0,0,0.22)" : "0 6px 18px rgba(30,90,180,0.10)",
              display: "grid",
              placeItems: "center",
              transition: "all 0.2s ease"
            }}
          >
            {isDark ? "☀️" : "🌙"}
          </button>

          <button
            type="button"
            aria-label="Notificaciones"
            onClick={() => router.push("/notifications")}
            style={{
              width: 48,
              height: 48,
              flexShrink: 0,
              borderRadius: 17,
              border: isDark ? "1px solid #394A62" : "1px solid #FFFFFF",
              background: isDark ? "#202D40" : "rgba(255,255,255,0.95)",
              color: isDark ? "#A9C9FF" : "#1762d5",
              fontSize: 22,
              cursor: "pointer",
              boxShadow: isDark ? "0 6px 18px rgba(0,0,0,0.22)" : "0 6px 18px rgba(30,90,180,0.10)",
              position: "relative",
              display: "grid",
              placeItems: "center"
            }}
          >
            🔔
            {hasNotifications && (
              <span style={{
                position: "absolute",
                top: 8,
                right: 8,
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: "#FF3B30",
                border: isDark ? "2px solid #202D40" : "2px solid #FFFFFF"
              }} />
            )}
          </button>
        </div>
      </header>

      <section style={{
        maxWidth: 1000,
        margin: "auto",
        padding: "28px 5% 30px",
        position: "relative",
        zIndex: 1
      }}>

        {/* BILLETERA PRINCIPAL PREMIUM */}
        <div style={{
          marginTop: 5,
          padding: "27px 23px 20px",
          borderRadius: 30,
          color: "#FFFFFF",
          background: "linear-gradient(125deg, #071D43 0%, #0D3980 42%, #087CF0 100%)",
          boxShadow: "0 20px 45px rgba(20,75,160,0.28), inset 0 1px 0 rgba(255,255,255,0.22)",
          position: "relative",
          overflow: "hidden"
        }}>
          {/* Reflejos decorativos */}
          <div style={{ position: "absolute", width: 240, height: 240, borderRadius: "50%", background: "rgba(0,153,255,0.16)", right: -100, top: -110, pointerEvents: "none" }} />
          <div style={{ position: "absolute", width: 170, height: 170, borderRadius: "50%", background: "rgba(0,190,255,0.10)", right: 25, bottom: -120, pointerEvents: "none" }} />

          <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <p style={{ fontSize: 13, fontWeight: 800, opacity: 0.95, letterSpacing: 1.2, margin: 0 }}>
                BILLETERA PRINCIPAL
              </p>
              <h1 style={{ fontSize: "clamp(32px, 7vw, 46px)", fontWeight: 900, margin: "17px 0 5px", letterSpacing: -1, overflowWrap: "anywhere" }}>
                {formatSC(balance)}
              </h1>
              <p style={{ fontSize: 13, margin: 0, opacity: 0.80 }}>
                Silver Coin · SC
              </p>
            </div>

            <div style={{
              width: 100,
              height: 100,
              flexShrink: 0,
              borderRadius: 27,
              background: "linear-gradient(145deg, rgba(255,255,255,0.23), rgba(255,255,255,0.07))",
              border: "1px solid rgba(255,255,255,0.35)",
              display: "grid",
              placeItems: "center",
              boxShadow: "inset 0 1px 8px rgba(255,255,255,0.15), 0 8px 20px rgba(0,30,90,0.15)"
            }}>
              <svg width="72" height="72" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect x="8" y="17" width="48" height="35" rx="8" fill="#B9DFFF" stroke="#FFFFFF" strokeWidth="2"/>
                <path d="M8 25H56" stroke="#FFFFFF" strokeWidth="2"/>
                <path d="M12 17L17 10H47L52 17" fill="#75B9F4" stroke="#FFFFFF" strokeWidth="2"/>
                <path d="M39 30H56V43H39C35 43 33 40 33 36.5C33 33 35 30 39 30Z" fill="#246ACB" stroke="#FFFFFF" strokeWidth="1.5"/>
                <circle cx="42" cy="36.5" r="2" fill="#FFFFFF"/>
                <path d="M16 34H25" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
          </div>

          {walletError && (
            <p style={{ position: "relative", fontSize: 12, color: "#fff0c2", marginTop: 12 }}>
              {walletError}
            </p>
          )}

          <div style={{ marginTop: 24, paddingTop: 19, borderTop: "1px solid rgba(255,255,255,0.25)", position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
            <Link href="/bank" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "15px 8px", borderRadius: 30, background: "linear-gradient(145deg, #FFFFFF, #EAF3FF)", color: "#0757CE", textDecoration: "none", fontWeight: 900, fontSize: 13, boxShadow: "0 5px 15px rgba(0,25,80,0.12)" }}>
              <span style={{ fontSize: 22 }}>＋</span>
              Agregar crédito
            </Link>
            <Link href="/wallets" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "15px 8px", borderRadius: 30, background: "linear-gradient(145deg, #FFFFFF, #EAF3FF)", border: "1px solid rgba(255,255,255,0.75)", color: "#0757CE", textDecoration: "none", fontWeight: 900, fontSize: 13, boxShadow: "0 5px 15px rgba(0,25,80,0.12)" }}>
              ⇄ Transferir
            </Link>
          </div>
        </div>

        {/* TÍTULO DE ACCESOS RÁPIDOS */}
        <div style={{ marginTop: 34, marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 6, height: 48, borderRadius: 10, background: "linear-gradient(180deg, #087CF0, #42B8FF)", boxShadow: "0 4px 12px rgba(0,120,240,0.22)" }} />
            <div>
              <h2 style={{ fontSize: 23, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#102B59" }}>
                Accesos rápidos
              </h2>
              <p style={{ color: isDark ? "#A9B8CC" : "#60789E", fontSize: 13, margin: "5px 0 0" }}>
                Explora las opciones de tu cuenta
              </p>
            </div>
          </div>
        </div>

        {/* TARJETAS DE ACCESO */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 15 }}>

          {/* INVERSIONES */}
          <Link href="/investments" style={quickCard}>
            <div style={{ width: 65, height: 65, flexShrink: 0, display: "grid", placeItems: "center" }}>
              <svg width="61" height="61" viewBox="0 0 64 64" fill="none">
                <path d="M8 45L23 29L34 37L55 11" stroke="#0785F9" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M42 11H55V24" stroke="#0785F9" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
                <rect x="9" y="45" width="12" height="13" rx="3" fill="#A9CFFF" stroke="#438FEF" strokeWidth="2"/>
                <rect x="27" y="38" width="12" height="20" rx="3" fill="#3789F5" stroke="#1762D5" strokeWidth="2"/>
                <rect x="45" y="28" width="12" height="30" rx="3" fill="#087CF0" stroke="#1762D5" strokeWidth="2"/>
              </svg>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <strong style={{ fontSize: 15, display: "block" }}>Inversiones</strong>
              <span style={{ color: isDark ? "#A9B8CC" : "#7083A1", fontSize: 11, display: "block", marginTop: 7 }}>Explorar simulaciones</span>
            </div>
            <div style={{ width: 35, height: 35, flexShrink: 0, borderRadius: "50%", background: isDark ? "#293B55" : "#E8F2FF", display: "grid", placeItems: "center", color: "#1762D5", fontSize: 24, fontWeight: 800 }}>›</div>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 7, background: "linear-gradient(90deg, #1689F8, #00C2FF)" }} />
          </Link>

          {/* AMIGOS */}
          <Link href="/friends" style={quickCard}>
            <div style={{ width: 65, height: 65, flexShrink: 0, display: "grid", placeItems: "center" }}>
              <svg width="61" height="61" viewBox="0 0 64 64" fill="none">
                <circle cx="24" cy="18" r="12" fill="#5365FF"/>
                <circle cx="45" cy="23" r="10" fill="#9639EE"/>
                <path d="M4 53C4 39 12 32 24 32C36 32 43 39 43 53V56H4V53Z" fill="#4154E8" stroke="#7185FF" strokeWidth="2"/>
                <path d="M35 39C38 35 42 33 47 33C56 33 62 40 62 53V56H42" fill="#7626DB" stroke="#A46AFF" strokeWidth="2"/>
              </svg>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <strong style={{ fontSize: 15, display: "block" }}>Amigos</strong>
              <span style={{ color: isDark ? "#A9B8CC" : "#7083A1", fontSize: 11, display: "block", marginTop: 7 }}>Comparte invitaciones</span>
            </div>
            <div style={{ width: 35, height: 35, flexShrink: 0, borderRadius: "50%", background: isDark ? "#352B50" : "#F0E9FF", display: "grid", placeItems: "center", color: "#A58AFF", fontSize: 24, fontWeight: 800 }}>›</div>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 7, background: "linear-gradient(90deg, #7542F4, #D44BFA)" }} />
          </Link>

          {/* HISTORIAL */}
          <Link href="/history" style={quickCard}>
            <div style={{ width: 65, height: 65, flexShrink: 0, display: "grid", placeItems: "center" }}>
              <svg width="61" height="61" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="24" stroke="#05C8D7" strokeWidth="7"/>
                <path d="M32 17V33L43 40" stroke="#0AAEBE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 24L5 33L16 35" stroke="#05C8D7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M53 42L59 33L48 31" stroke="#05C8D7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <strong style={{ fontSize: 15, display: "block" }}>Historial</strong>
              <span style={{ color: isDark ? "#A9B8CC" : "#7083A1", fontSize: 11, display: "block", marginTop: 7 }}>Movimientos de demostración</span>
            </div>
            <div style={{ width: 35, height: 35, flexShrink: 0, borderRadius: "50%", background: isDark ? "#203D49" : "#E4FAFC", display: "grid", placeItems: "center", color: "#32C9D5", fontSize: 24, fontWeight: 800 }}>›</div>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 7, background: "linear-gradient(90deg, #00C4D1, #35E0CF)" }} />
          </Link>

          {/* PERFIL */}
          <Link href="/profile" style={quickCard}>
            <div style={{ width: 65, height: 65, flexShrink: 0, display: "grid", placeItems: "center" }}>
              <svg width="61" height="61" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="20" r="15" fill="#087CF0" stroke="#55B5FF" strokeWidth="2"/>
                <path d="M9 58C9 43 18 36 32 36C46 36 55 43 55 58" fill="#1762D5" stroke="#55A7FF" strokeWidth="2"/>
              </svg>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <strong style={{ fontSize: 15, display: "block" }}>Perfil</strong>
              <span style={{ color: isDark ? "#A9B8CC" : "#7083A1", fontSize: 11, display: "block", marginTop: 7 }}>Tu información personal</span>
            </div>
            <div style={{ width: 35, height: 35, flexShrink: 0, borderRadius: "50%", background: isDark ? "#293B55" : "#E8F2FF", display: "grid", placeItems: "center", color: "#1762D5", fontSize: 24, fontWeight: 800 }}>›</div>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 7, background: "linear-gradient(90deg, #087CF0, #478EFF)" }} />
          </Link>

        </div>

        {/* AVISO INFORMATIVO */}
        <div style={{
          marginTop: 25,
          padding: "17px 18px",
          borderRadius: 22,
          background: isDark ? "linear-gradient(120deg, #1D3049, #202D40)" : "linear-gradient(120deg, rgba(211,230,255,0.95), rgba(230,241,255,0.90))",
          border: isDark ? "1px solid #354B68" : "1px solid rgba(175,208,255,0.65)",
          color: isDark ? "#C3D2E8" : "#254B82",
          fontSize: 12,
          lineHeight: 1.75,
          boxShadow: isDark ? "0 6px 18px rgba(0,0,0,0.18)" : "0 6px 18px rgba(50,110,190,0.06)"
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div style={{ width: 33, height: 33, flexShrink: 0, borderRadius: "50%", background: "linear-gradient(135deg, #168DFF, #0754CF)", color: "#FFFFFF", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 19 }}>
              i
            </div>
            <div>
              <strong style={{ color: isDark ? "#8BB8FF" : "#0757CE" }}>
                Modo de demostración:
              </strong>{" "}
              los saldos SC representan créditos ficticios. No son dinero real ni representan inversiones financieras.
            </div>
          </div>
        </div>

        {/* CERRAR SESIÓN */}
        <button
          onClick={logout}
          style={{
            width: "100%",
            marginTop: 23,
            padding: 17,
            border: isDark ? "1px solid #394A62" : "1px solid rgba(195,215,245,0.8)",
            borderRadius: 20,
            background: isDark ? "linear-gradient(145deg, #202D40, #192536)" : "linear-gradient(145deg, #FFFFFF, #F3F7FF)",
            color: isDark ? "#C4D1E3" : "#526987",
            fontWeight: 900,
            fontSize: 14,
            cursor: "pointer",
            boxShadow: isDark ? "0 7px 20px rgba(0,0,0,0.20)" : "0 7px 20px rgba(40,90,160,0.08)"
          }}
        >
          Cerrar sesión
        </button>

      </section>

      {/* NAVEGACIÓN INFERIOR */}
      <nav style={{
        position: "fixed",
        bottom: 15,
        left: "4%",
        right: "4%",
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-around",
        padding: "12px 10px",
        background: isDark ? "#1B2738" : "#FFFFFF",
        borderRadius: 35,
        boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.35)" : "0 10px 30px rgba(30,85,160,0.15)",
        border: isDark ? "1px solid #35445A" : "1px solid rgba(190,215,250,0.5)"
      }}>

        <Link href="/investments" style={navStyle}>
          <span style={{ fontSize: 22 }}>📈</span>
          Inversiones
        </Link>

        <Link href="/friends" style={navStyle}>
          <span style={{ fontSize: 22 }}>👥</span>
          Amigos
        </Link>

        <Link
          href="/dashboard"
          aria-current="page"
          style={{
            ...navStyle,
            color: isDark ? "#8BB8FF" : "#1762d5",
            fontWeight: 800
          }}
        >
          <span style={{
            width: 52,
            height: 52,
            borderRadius: 18,
            background: "linear-gradient(135deg, #2563eb, #1749b5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 8px 20px rgba(37,99,235,0.35)",
            transform: "translateY(-18px)",
            border: isDark ? "4px solid #1B2738" : "4px solid #FFFFFF"
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m3 10 9-7 9 7" />
              <path d="M5 9v12h14V9" />
              <path d="M9 21v-7h6v7" />
            </svg>
          </span>
          <span style={{ transform: "translateY(-10px)" }}>Home</span>
        </Link>

        <div style={{ ...navStyle, cursor: "default" }} aria-disabled="true" role="presentation">
          <svg width="24" height="24" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true" style={{ marginBottom: 2 }}>
            <path d="M20 34 13 55 27 49 32 59 37 49 51 55 44 34" fill="#2563EB" stroke="none" />
            <circle cx="32" cy="25" r="19" fill="#D6A64A" stroke="#F5D78E" />
            <circle cx="32" cy="25" r="14" stroke="#F5D78E" />
            <path d="m32 14 3.3 7 7.7 1-5.5 5.5 1.3 7.5-6.8-3.5-6.8 3.5 1.3-7.5L21 22l7.7-1Z" fill="#F5D78E" stroke="none" />
          </svg>
          Logros
        </div>

        <Link href="/profile" style={navStyle}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ marginBottom: 2 }}>
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
          </svg>
          Perfil
        </Link>

      </nav>

    </main>
  );
                                 }
