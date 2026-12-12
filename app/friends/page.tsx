"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

// Tipo estricto para evitar errores de compilación en Vercel
type FriendResult = {
  id: string;
  name: string;
  badge: string;
  badgeIcon: string;
};

export default function FriendsPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [userId, setUserId] = useState("");
  const [ready, setReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<FriendResult | null>(null);
  const [searching, setSearching] = useState(false);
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
      setReady(true);
    }
    loadUser();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setSearchResult(null);
    setMessage("");

    // Simulación de búsqueda (Luego conectas esto a Supabase)
    setTimeout(() => {
      if (searchQuery.toUpperCase() === "SG-A1B2C3") {
        setSearchResult({
          id: "123",
          name: "Juan Díaz",
          badge: "Pro Trader",
          badgeIcon: "👑",
        });
      } else {
        setMessage("No se encontró ningún usuario con ese ID.");
      }
      setSearching(false);
    }, 1000);
  };

  if (!ready) return <SkeletonLoader />;

  const referralCode = userId
    ? `SG${userId.replace(/-/g, "").slice(0, 8).toUpperCase()}`
    : "CARGANDO...";

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "25px 18px 40px",
        background: isDark
          ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)"
          : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)",
        color: isDark ? "#E8EEF8" : "#102d5c",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: 650, margin: "0 auto" }}>
        
        {/* BOTÓN VOLVER */}
        <Link
          href="/dashboard"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 11,
            padding: "12px 22px",
            borderRadius: 30,
            background: "linear-gradient(135deg, #168aff, #0751d8)",
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: 900,
            fontSize: 15,
            border: "2px solid rgba(255,255,255,0.8)",
            boxShadow: "0 9px 22px rgba(16,91,220,0.4)",
            marginBottom: 30,
          }}
        >
          <span style={{ fontSize: 22 }}>←</span> Volver al inicio
        </Link>

        {/* ENCABEZADO */}
        <header style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#092b68" }}>
            Comunidad
          </h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, margin: "6px 0 0" }}>
            Busca amigos o comparte tu código.
          </p>
        </header>

        {/* BARRA DE BÚSQUEDA */}
        <form onSubmit={handleSearch} style={{ display: "flex", gap: 10, marginBottom: 25 }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              background: isDark ? "rgba(25,35,51,0.8)" : "#ffffff",
              border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF",
              borderRadius: 16,
              padding: "0 15px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke={isDark ? "#8BB8FF" : "#168aff"}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Buscar por ID (Ej: SG-A1B2C3)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
              style={{
                width: "100%",
                height: 52,
                border: "none",
                background: "transparent",
                color: isDark ? "#fff" : "#102d5c",
                fontSize: 14,
                fontWeight: 700,
                outline: "none",
                paddingLeft: 10,
              }}
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            style={{
              padding: "0 24px",
              borderRadius: 16,
              border: "none",
              background: "linear-gradient(135deg, #168aff, #0751d8)",
              color: "#fff",
              fontWeight: 900,
              fontSize: 14,
              cursor: searching ? "not-allowed" : "pointer",
              opacity: searching ? 0.7 : 1,
            }}
          >
            {searching ? "..." : "BUSCAR"}
          </button>
        </form>

        {/* MENSAJES DE ERROR */}
        {message && (
          <div
            style={{
              padding: 15,
              background: isDark ? "#331C1F" : "#FEF2F2",
              border: isDark ? "1px solid #4D262B" : "1px solid #FECACA",
              color: isDark ? "#FF8F9A" : "#DC2626",
              borderRadius: 14,
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 20,
            }}
          >
            {message}
          </div>
        )}

        {/* RESULTADO DE LA BÚSQUEDA */}
        {searchResult && (
          <div
            style={{
              background: isDark ? "#192333" : "#ffffff",
              border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0",
              borderRadius: 25,
              padding: 24,
              marginBottom: 20,
            }}
          >
            <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: "0 0 15px 0" }}>
              Resultado de búsqueda
            </h3>
            <Link
              href={`/users/${searchResult.id}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                textDecoration: "none",
                padding: "15px",
                background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC",
                borderRadius: 16,
                border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
                <div
                  style={{
                    width: 45,
                    height: 45,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #168aff, #0751d8)",
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 900,
                    fontSize: 18,
                  }}
                >
                  {searchResult.name.charAt(0)}
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>
                    {searchResult.name}
                  </h4>
                  <span style={{ fontSize: 11, color: "#10B981", fontWeight: 700 }}>
                    {searchResult.badgeIcon} {searchResult.badge}
                  </span>
                </div>
              </div>
              <span style={{ color: "#168aff", fontWeight: 900, fontSize: 13 }}>Ver perfil →</span>
            </Link>
          </div>
        )}

        {/* LISTA DE AMIGOS (MOCK) */}
        <div
          style={{
            background: isDark ? "#192333" : "#ffffff",
            border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0",
            borderRadius: 25,
            padding: 24,
            marginBottom: 20,
          }}
        >
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: "0 0 15px 0" }}>
            Mis Amigos
          </h3>

          <Link
            href="/users/123"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              textDecoration: "none",
              padding: "15px",
              background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC",
              borderRadius: 16,
              border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
              <div
                style={{
                  width: 45,
                  height: 45,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #168aff, #0751d8)",
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 900,
                  fontSize: 18,
                }}
              >
                J
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>
                  Juan Díaz
                </h4>
                <span style={{ fontSize: 11, color: "#10B981", fontWeight: 700 }}>
                  👑 Pro Trader
                </span>
              </div>
            </div>
            <span style={{ color: "#168aff", fontWeight: 900, fontSize: 13 }}>Ver perfil →</span>
          </Link>
        </div>

        {/* TARJETA DEL CÓDIGO DE INVITACIÓN */}
        <div
          style={{
            background: isDark ? "#192333" : "#ffffff",
            border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0",
            borderRadius: 25,
            padding: 24,
          }}
        >
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: 0 }}>
            Tu código de invitación
          </h3>
          <div
            style={{
              padding: "20px",
              borderRadius: 18,
              background: isDark ? "#111B29" : "#F0F6FF",
              border: isDark ? "2px dashed #39485E" : "2px dashed #9AC2FF",
              color: isDark ? "#8BB8FF" : "#0751d8",
              textAlign: "center",
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 3,
              marginTop: 18,
            }}
          >
            {referralCode}
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(referralCode);
              setMessage("Código copiado al portapapeles");
              setTimeout(() => setMessage(""), 3000);
            }}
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
            }}
          >
            Copiar código
          </button>
        </div>

      </div>
    </main>
  );
    }
