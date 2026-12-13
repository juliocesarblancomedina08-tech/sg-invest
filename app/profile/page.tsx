
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";
import { AdminAvatarFrame, AdminTitleBadge } from "../components/AdminAvatarFrame";

type Badge = {
  code: string;
  name: string;
  icon: string;
  color: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [customId, setCustomId] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  const [myBadges, setMyBadges] = useState<Badge[]>([]);
  const [equippedBadge, setEquippedBadge] = useState<string | null>(null);

  const isAdmin = equippedBadge === "admin";

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !user) {
        router.replace("/login");
        return;
      }

      setEmail(user.email || "");
      setUsername(
        user.user_metadata?.username ||
        user.email?.split("@")[0] ||
        "Usuario"
      );
      setAvatarUrl(user.user_metadata?.avatar_url || "");

      const { data: profile } = await supabase
        .from("sg_profiles")
        .select("public_id, equipped_badge_code")
        .eq("id", user.id)
        .single();

      if (profile) {
        setCustomId(profile.public_id || "");
        setEquippedBadge(profile.equipped_badge_code || null);
      }

      const { data: userBadges } = await supabase
        .from("sg_user_badges")
        .select("badge_code")
        .eq("user_id", user.id);

      if (userBadges && userBadges.length > 0) {
        const badgeCodes = userBadges.map((ub) => ub.badge_code);

        const { data: badgesInfo } = await supabase
          .from("sg_badges")
          .select("*")
          .in("code", badgeCodes);

        if (badgesInfo && active) {
          setMyBadges(badgesInfo as Badge[]);
        }
      }

      if (active) {
        setReady(true);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const copyId = () => {
    navigator.clipboard.writeText(customId);
    setMessage("ID copiado al portapapeles.");
    setTimeout(() => setMessage(""), 3000);
  };

  const handleEquipBadge = async (code: string | null) => {
    setMessage("Guardando...");

    const { error } = await supabase.rpc("sg_equip_badge", {
      p_badge_code: code
    });

    if (error) {
      setMessage("Error al equipar la insignia.");
    } else {
      setEquippedBadge(code);
      setMessage(code ? "Insignia equipada." : "Insignia desequipada.");
    }

    setTimeout(() => setMessage(""), 3000);
  };

  if (!ready) return <SkeletonLoader />;

  const cardStyle = {
    background: isDark ? "#192333" : "#ffffff",
    border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
    borderRadius: 25,
    padding: 24,
    marginTop: 20,
    boxShadow: isDark
      ? "0 12px 25px rgba(0,0,0,0.18)"
      : "0 12px 25px rgba(30,85,160,0.10)",
  } as const;

  const equippedData = myBadges.find((b) => b.code === equippedBadge);
  const initials = username.trim().charAt(0).toUpperCase() || "U";

  return (
    <main style={{
      minHeight: "100vh",
      padding: "25px 18px 40px",
      background: isDark
        ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)"
        : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)",
      color: isDark ? "#E8EEF8" : "#102d5c",
      fontFamily: "Arial, sans-serif"
    }}>

      <style>{`
        @keyframes badgePulse {
          0% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.4); transform: scale(1); }
          50% { box-shadow: 0 0 15px 5px rgba(255, 215, 0, 0.2); transform: scale(1.05); }
          100% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0); transform: scale(1); }
        }

        .badge-item {
          transition: all 0.3s ease;
        }

        .badge-item:hover {
          transform: translateY(-5px) scale(1.05);
          box-shadow: 0 10px 20px rgba(22,138,255,0.2);
          border-color: #168aff !important;
        }
      `}</style>

      <div style={{ maxWidth: 700, margin: "0 auto" }}>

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
            marginBottom: 30
          }}
        >
          <span style={{ fontSize: 22 }}>←</span> Volver al inicio
        </Link>

        <header style={{ marginBottom: 28 }}>
          <h1 style={{
            fontSize: 32,
            fontWeight: 900,
            margin: 0,
            color: isDark ? "#E8EEF8" : "#092b68"
          }}>
            Mi perfil
          </h1>

          <p style={{
            color: isDark ? "#A9B8CC" : "#526d94",
            fontSize: 14,
            margin: "6px 0 0"
          }}>
            Administra tu información e insignias.
          </p>
        </header>

        <div style={{
          position: "relative",
          borderRadius: 27,
          padding: "40px 25px 35px",
          overflow: "hidden",
          color: "#ffffff",
          textAlign: "center",
          background: "linear-gradient(125deg, #071D43 0%, #0D3980 42%, #087CF0 100%)",
          border: isDark ? "2px solid #34445B" : "2px solid rgba(105,205,255,0.7)",
          boxShadow: "0 17px 35px rgba(12,76,174,0.35)"
        }}>
          <div style={{ position: "relative", zIndex: 1 }}>

            {isAdmin ? (
              <div style={{ margin: "0 auto 18px", display: "flex", justifyContent: "center" }}>
                <AdminAvatarFrame
                  imageUrl={avatarUrl || undefined}
                  fallback={initials}
                  size={105}
                />
              </div>
            ) : (
              <div style={{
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
                border: "3px solid #FFFFFF",
                overflow: "hidden"
              }}>
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt="Avatar"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover"
                    }}
                  />
                ) : initials}
              </div>
            )}

            <h2 style={{
              fontSize: 26,
              fontWeight: 900,
              margin: 0
            }}>
              {username}
            </h2>

            {isAdmin ? (
              <div style={{ marginTop: 12 }}>
                <AdminTitleBadge />
              </div>
            ) : equippedData && (
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(255, 215, 0, 0.15)",
                padding: "6px 14px",
                borderRadius: 20,
                marginTop: 12,
                border: "1px solid #FFD700",
                fontSize: 13,
                fontWeight: 900,
                color: "#FFD700",
                animation: "badgePulse 2s infinite"
              }}>
                <span>{equippedData.icon}</span>
                {equippedData.name}
              </div>
            )}

            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(255,255,255,0.15)",
              padding: "6px 14px",
              borderRadius: 20,
              marginTop: 12,
              border: "1px solid rgba(255,255,255,0.3)"
            }}>
              <span style={{
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: 1
              }}>
                {customId || "Cargando ID..."}
              </span>

              <button
                onClick={copyId}
                style={{
                  background: "#168aff",
                  border: "none",
                  borderRadius: 8,
                  padding: "4px 8px",
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 900,
                  cursor: "pointer"
                }}
              >
                COPIAR
              </button>
            </div>

            <div style={{ marginTop: 20 }}>
              <Link
                href="/settings"
                style={{
                  display: "inline-block",
                  padding: "10px 22px",
                  borderRadius: 30,
                  background: "rgba(255,255,255,0.15)",
                  border: "1px solid rgba(255,255,255,0.5)",
                  color: "#ffffff",
                  fontSize: 13,
                  fontWeight: 900,
                  textDecoration: "none"
                }}
              >
                EDITAR PERFIL
              </Link>
            </div>
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{
            fontSize: 18,
            fontWeight: 900,
            color: isDark ? "#E8EEF8" : "#092b68",
            margin: "0 0 10px 0"
          }}>
            Mis Insignias
          </h3>

          {myBadges.length === 0 ? (
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "30px 20px",
              textAlign: "center"
            }}>
              <div style={{
                width: 70,
                height: 70,
                borderRadius: "50%",
                background: isDark ? "rgba(255, 215, 0, 0.05)" : "#FFFBEB",
                display: "grid",
                placeItems: "center",
                marginBottom: 15,
                border: isDark ? "1px dashed #4D3E1D" : "1px dashed #FDE68A"
              }}>
                <svg
                  width="35"
                  height="35"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={isDark ? "#FFD76A" : "#D97706"}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>

              <h4 style={{
                margin: "0 0 6px 0",
                fontSize: 16,
                fontWeight: 900,
                color: isDark ? "#E8EEF8" : "#102d5c"
              }}>
                Sin insignias aún
              </h4>

              <p style={{
                margin: 0,
                color: isDark ? "#A9B8CC" : "#64748b",
                fontSize: 13,
                lineHeight: 1.5,
                maxWidth: 260
              }}>
                Completa logros en la sección de recompensas para conseguirlas.
              </p>
            </div>
          ) : (
            <>
              <p style={{
                color: isDark ? "#A9B8CC" : "#64748b",
                fontSize: 12,
                marginBottom: 15
              }}>
                Toca una insignia para equiparla.
              </p>

              <div style={{
                display: "flex",
                gap: 15,
                overflowX: "auto",
                paddingBottom: 10
              }}>
                {myBadges.map((badge) => (
                  <div
                    key={badge.code}
                    onClick={() => handleEquipBadge(
                      badge.code === equippedBadge ? null : badge.code
                    )}
                    className="badge-item"
                    style={{
                      flexShrink: 0,
                      width: 100,
                      padding: 15,
                      borderRadius: 20,
                      cursor: "pointer",
                      background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC",
                      border: equippedBadge === badge.code
                        ? "2px solid #168aff"
                        : (isDark ? "1px solid #303D50" : "1px solid #E2E8F0"),
                      textAlign: "center",
                      boxShadow: equippedBadge === badge.code
                        ? "0 0 15px rgba(22,138,255,0.2)"
                        : "none"
                    }}
                  >
                    <div style={{ fontSize: 32, marginBottom: 8 }}>
                      {badge.icon}
                    </div>

                    <span style={{
                      fontSize: 11,
                      fontWeight: 800,
                      color: isDark ? "#E8EEF8" : "#102d5c"
                    }}>
                      {badge.name}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div style={cardStyle}>
          <h3 style={{
            fontSize: 18,
            fontWeight: 900,
            color: isDark ? "#E8EEF8" : "#092b68",
            margin: "0 0 20px 0"
          }}>
            Información de la cuenta
          </h3>

          <div style={{ marginBottom: 15 }}>
            <p style={{
              color: isDark ? "#A9B8CC" : "#64748b",
              fontSize: 12,
              margin: 0
            }}>
              Correo electrónico
            </p>

            <p style={{
              fontWeight: 900,
              fontSize: 15,
              margin: "4px 0 0"
            }}>
              {email}
            </p>
          </div>

          <button
            onClick={logout}
            style={{
              width: "100%",
              marginTop: 10,
              padding: 16,
              borderRadius: 16,
              border: isDark ? "1px solid #4A2B33" : "1px solid #F4D6DA",
              background: isDark ? "#2A1B1F" : "#FFF5F5",
              color: isDark ? "#FF8F9A" : "#C33C4B",
              fontWeight: 900,
              fontSize: 14,
              cursor: "pointer"
            }}
          >
            Cerrar sesión
          </button>
        </div>

        {message && (
          <div style={{
            position: "fixed",
            bottom: 30,
            left: "50%",
            transform: "translateX(-50%)",
            background: message.startsWith("Error") ? "#DC2626" : "#10B981",
            color: "#fff",
            padding: "14px 24px",
            borderRadius: 30,
            fontSize: 14,
            fontWeight: 700,
            boxShadow: "0 10px 30px rgba(16,185,129,0.3)",
            zIndex: 50
          }}>
            {message}
          </div>
        )}
      </div>
    </main>
  );
}
