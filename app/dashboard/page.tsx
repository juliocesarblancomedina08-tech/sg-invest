"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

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
  const [equippedBadge, setEquippedBadge] = useState<{ name: string; icon: string } | null>(null);

  const loadWallet = useCallback(async (userId: string) => {
    const { data, error } = await supabase.from("sg_wallets").select("balance").eq("user_id", userId).eq("wallet_type", "main").maybeSingle();
    if (error) { setWalletError("No se pudo consultar tu billetera."); return; }
    if (!data) { setWalletError("No se encontró tu billetera principal."); return; }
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

      if (!user) { router.replace("/login"); return; }
      userId = user.id;
      
      const metadata = user.user_metadata || {};
      setUsername(metadata.username || metadata.full_name || user.email?.split("@")[0] || "Usuario");
      setAvatarUrl(metadata.avatar_url || "");
      await loadWallet(user.id);

      // LEER LA INSIGNIA DESDE SUPABASE
      const { data: profile } = await supabase.from("sg_profiles").select("equipped_badge_code").eq("id", user.id).single();
      
      if (profile?.equipped_badge_code) {
        const badgesData: Record<string, { name: string; icon: string }> = {
          "novato": { name: "Novato", icon: "🌱" },
          "pro_trader": { name: "Pro Trader", icon: "👑" }
        };
        setEquippedBadge(badgesData[profile.equipped_badge_code] || null);
      } else {
        setEquippedBadge(null);
      }

      if (!active) return;
      setReady(true);

      interval = setInterval(() => { if (active && userId) loadWallet(userId); }, 10000);
    }

    initialize();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && active) router.replace("/login");
    });

    return () => {
      active = false;
      if (interval) clearInterval(interval);
      subscription.unsubscribe();
    };
  }, [router, loadWallet]);

  async function logout() { await supabase.auth.signOut(); router.replace("/login"); }

  const initials = username.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
  const formatSC = (value: number) => `${value.toFixed(2)} SC`;

  const navStyle = {
    color: isDark ? "#A9B8CC" : "#64748b", textDecoration: "none", display: "flex", flexDirection: "column" as const,
    alignItems: "center", justifyContent: "center", gap: 5, fontSize: 11, fontWeight: 700, flex: 1
  };

  const quickCard = {
    textDecoration: "none", color: isDark ? "#E8EEF8" : "#102B59",
    background: isDark ? "linear-gradient(145deg, #202D40, #172233)" : "linear-gradient(145deg, #FFFFFF, #F8FBFF)",
    border: isDark ? "1px solid #34445B" : "1px solid rgba(190,215,250,0.75)",
    borderRadius: 25, padding: "18px 14px", minHeight: 155,
    boxShadow: isDark ? "0 12px 25px rgba(0,0,0,0.22)" : "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
    display: "flex", flexDirection: "column" as const, justifyContent: "center", gap: 10, position: "relative" as const, overflow: "hidden"
  };

  if (!ready) return <SkeletonLoader />;

  return (
    <main style={{
      minHeight: "100vh", paddingBottom: 120,
      background: isDark ? `radial-gradient(ellipse at 5% 5%, rgba(35,95,180,0.16), transparent 35%), linear-gradient(145deg, #101722 0%, #151F2D 100%)` : `radial-gradient(ellipse at 5% 5%, rgba(65,150,255,0.20), transparent 35%), linear-gradient(145deg, #EAF3FF 0%, #E5F0FF 100%)`,
      color: isDark ? "#E8EEF8" : "#102B59", fontFamily: "Arial, Helvetica, sans-serif", position: "relative", overflowX: "hidden"
    }}>

      <style>{`
        @keyframes badgePulse {
          0% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.4); transform: scale(1); }
          50% { box-shadow: 0 0 15px 5px rgba(255, 215, 0, 0.2); transform: scale(1.05); }
          100% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0); transform: scale(1); }
        }
      `}</style>

      <header style={{
        position: "relative", zIndex: 1, padding: "22px 5%", display: "flex", justifyContent: "space-between", alignItems: "center",
        background: isDark ? "rgba(20,29,43,0.78)" : "rgba(255,255,255,0.60)", borderBottom: isDark ? "1px solid #303D50" : "1px solid rgba(190,210,240,0.65)",
        backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)"
      }}>
        <Link href="/profile" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none", minWidth: 0 }}>
          {avatarUrl ? <img src={avatarUrl} alt="Perfil" style={{ width: 54, height: 54, borderRadius: "50%", objectFit: "cover", border: isDark ? "3px solid #303D50" : "3px solid #FFFFFF" }} /> : <div style={{ width: 54, height: 54, borderRadius: "50%", background: "linear-gradient(135deg, #168DFF, #123F9A)", color: "#FFF", display: "grid", placeItems: "center", fontSize: 18, fontWeight: 900 }}>{initials}</div>}
          <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ color: isDark ? "#A9B8CC" : "#526D96", fontSize: 12 }}>Bienvenido</div>
            <div style={{ color: isDark ? "#F1F5FB" : "#102B59", fontSize: 19, fontWeight: 900, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 160 }}>{username}</div>
            
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "linear-gradient(90deg, #168DFF, #0754CF)", color: "#FFFFFF", padding: "4px 8px", borderRadius: 20, fontSize: 9, fontWeight: 900 }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="#FFD700"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/></svg> CUENTA SG INVEST
              </div>
              {/* AQUI SE MUESTRA LA INSIGNIA SI EXISTE EN SUPABASE */}
              {equippedBadge && (
                <div style={{ display: "inline-flex", alignItems: "center", gap: 4, background: isDark ? "rgba(255, 215, 0, 0.15)" : "rgba(255, 215, 0, 0.25)", border: "1px solid #FFD700", color: isDark ? "#FFD700" : "#B45309", padding: "4px 8px", borderRadius: 20, fontSize: 9, fontWeight: 900, animation: "badgePulse 2s infinite" }}>
                  <span style={{ fontSize: 11 }}>{equippedBadge.icon}</span> {equippedBadge.name.toUpperCase()}
                </div>
              )}
            </div>
          </div>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 9, flexShrink: 0 }}>
          <button onClick={toggleTheme} style={{ width: 48, height: 48, borderRadius: 17, border: isDark ? "1px solid #394A62" : "1px solid #FFFFFF", background: isDark ? "#202D40" : "rgba(255,255,255,0.95)", color: isDark ? "#FFD76A" : "#1762D5", fontSize: 23, cursor: "pointer", display: "grid", placeItems: "center" }}>{isDark ? "☀️" : "🌙"}</button>
          <button onClick={() => router.push("/notifications")} style={{ width: 48, height: 48, borderRadius: 17, border: isDark ? "1px solid #394A62" : "1px solid #FFFFFF", background: isDark ? "#202D40" : "rgba(255,255,255,0.95)", color: isDark ? "#A9C9FF" : "#1762d5", fontSize: 22, cursor: "pointer", display: "grid", placeItems: "center" }}>🔔</button>
        </div>
      </header>

      <section style={{ maxWidth: 1000, margin: "auto", padding: "28px 5% 30px", position: "relative", zIndex: 1 }}>
        <div style={{ padding: "27px 23px 20px", borderRadius: 30, color: "#FFFFFF", background: "linear-gradient(125deg, #071D43 0%, #0D3980 42%, #087CF0 100%)", boxShadow: "0 20px 45px rgba(20,75,160,0.28)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <p style={{ fontSize: 13, fontWeight: 800, opacity: 0.95, letterSpacing: 1.2, margin: 0 }}>BILLETERA PRINCIPAL</p>
              <h1 style={{ fontSize: "clamp(32px, 7vw, 46px)", fontWeight: 900, margin: "17px 0 5px", letterSpacing: -1 }}>{formatSC(balance)}</h1>
              <p style={{ fontSize: 13, margin: 0, opacity: 0.80 }}>Silver Coin · SC</p>
            </div>
            <div style={{ width: 100, height: 100, borderRadius: 27, background: "linear-gradient(145deg, rgba(255,255,255,0.23), rgba(255,255,255,0.07))", border: "1px solid rgba(255,255,255,0.35)", display: "grid", placeItems: "center" }}>
              <svg width="72" height="72" viewBox="0 0 64 64" fill="none"><rect x="8" y="17" width="48" height="35" rx="8" fill="#B9DFFF" stroke="#FFF" strokeWidth="2"/><path d="M8 25H56" stroke="#FFF" strokeWidth="2"/></svg>
            </div>
          </div>
          <div style={{ marginTop: 24, paddingTop: 19, borderTop: "1px solid rgba(255,255,255,0.25)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
            <Link href="/bank" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "15px 8px", borderRadius: 30, background: "#FFF", color: "#0757CE", textDecoration: "none", fontWeight: 900, fontSize: 13 }}>＋ Agregar crédito</Link>
            <Link href="/wallets" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "15px 8px", borderRadius: 30, background: "#FFF", color: "#0757CE", textDecoration: "none", fontWeight: 900, fontSize: 13 }}>⇄ Transferir</Link>
          </div>
        </div>

        <div style={{ marginTop: 34, marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 6, height: 48, borderRadius: 10, background: "linear-gradient(180deg, #087CF0, #42B8FF)" }} />
            <div><h2 style={{ fontSize: 23, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#102B59" }}>Accesos rápidos</h2></div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 15 }}>
          <Link href="/investments" style={quickCard}>
            <div style={{ width: 50, height: 50, display: "grid", placeItems: "center" }}><svg width="45" height="45" viewBox="0 0 64 64" fill="none"><path d="M8 45L23 29L34 37L55 11" stroke="#0785F9" strokeWidth="5" strokeLinecap="round"/></svg></div>
            <div style={{ width: "100%", marginTop: 4 }}><strong style={{ fontSize: 15, display: "block", marginBottom: 4 }}>Inversiones</strong><span style={{ color: isDark ? "#A9B8CC" : "#7083A1", fontSize: 11, display: "block" }}>Explorar simulaciones</span></div>
          </Link>

          <Link href="/friends" style={quickCard}>
            <div style={{ width: 50, height: 50, display: "grid", placeItems: "center" }}><svg width="45" height="45" viewBox="0 0 64 64" fill="none"><circle cx="24" cy="18" r="12" fill="#5365FF"/><path d="M4 53C4 39 12 32 24 32C36 32 43 39 43 53V56H4V53Z" fill="#4154E8"/></svg></div>
            <div style={{ width: "100%", marginTop: 4 }}><strong style={{ fontSize: 15, display: "block", marginBottom: 4 }}>Amigos</strong><span style={{ color: isDark ? "#A9B8CC" : "#7083A1", fontSize: 11, display: "block" }}>Comparte invitaciones</span></div>
          </Link>
        </div>

        <button onClick={logout} style={{ width: "100%", marginTop: 30, padding: 17, border: "none", borderRadius: 20, background: isDark ? "#202D40" : "#FFF", color: isDark ? "#C4D1E3" : "#526987", fontWeight: 900, fontSize: 14, cursor: "pointer" }}>Cerrar sesión</button>
      </section>

      <nav style={{ position: "fixed", bottom: 15, left: "4%", right: "4%", zIndex: 10, display: "flex", alignItems: "center", justifyContent: "space-around", padding: "12px 10px", background: isDark ? "#1B2738" : "#FFFFFF", borderRadius: 35, border: isDark ? "1px solid #35445A" : "1px solid rgba(190,215,250,0.5)" }}>
        <Link href="/investments" style={navStyle}><span style={{ fontSize: 22 }}>📈</span>Inversiones</Link>
        <Link href="/friends" style={navStyle}><span style={{ fontSize: 22 }}>👥</span>Amigos</Link>
        <Link href="/dashboard" style={{ ...navStyle, color: isDark ? "#8BB8FF" : "#1762d5", fontWeight: 800 }}>
          <span style={{ width: 52, height: 52, borderRadius: 18, background: "linear-gradient(135deg, #2563eb, #1749b5)", display: "flex", alignItems: "center", justifyContent: "center", transform: "translateY(-18px)", border: isDark ? "4px solid #1B2738" : "4px solid #FFFFFF" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5"><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9" /></svg>
          </span><span style={{ transform: "translateY(-10px)" }}>Home</span>
        </Link>
        <Link href="/achievements" style={navStyle}>
          <svg width="24" height="24" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginBottom: 2 }}><circle cx="32" cy="25" r="19" fill="#D6A64A" stroke="#F5D78E" /><path d="m32 14 3.3 7 7.7 1-5.5 5.5 1.3 7.5-6.8-3.5-6.8 3.5 1.3-7.5L21 22l7.7-1Z" fill="#F5D78E" stroke="none" /></svg>Logros
        </Link>
        <Link href="/profile" style={navStyle}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ marginBottom: 2 }}><circle cx="12" cy="8" r="4" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg>Perfil</Link>
      </nav>
    </main>
  );
    }
