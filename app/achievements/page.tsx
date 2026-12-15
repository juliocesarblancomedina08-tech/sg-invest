"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";
import AchievementBadge from "../components/AchievementBadge";

type AchievementStatus = "locked" | "in_progress" | "unclaimed" | "claimed";
type Category = "all" | "trading" | "deposits" | "special";

type Achievement = {
  id: string;
  code: string;
  title: string;
  description: string;
  reward: string;
  progress: number;
  target: number;
  status: AchievementStatus;
  category: Category;
  iconType: string;
  isLootBox?: boolean;
};

export default function AchievementsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [filter, setFilter] = useState<Category>("all");
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [equippedBadgeCode, setEquippedBadgeCode] = useState<string | null>(null);

  const [showChestModal, setShowChestModal] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [chestPrize, setChestPrize] = useState<{ title: string; color: string; icon: string } | null>(null);
  const [activeChestId, setActiveChestId] = useState<string | null>(null);

  const loadAchievements = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    // Cargar la insignia equipada del usuario.
    const { data: profile } = await supabase
      .from("sg_profiles")
      .select("equipped_badge_code")
      .eq("id", user.id)
      .maybeSingle();

    setEquippedBadgeCode(profile?.equipped_badge_code ?? null);

    // Cargar catálogo de logros y progreso.
    const { data: catalog } = await supabase
      .from("sg_achievements")
      .select("*");

    const { data: progress } = await supabase
      .from("sg_user_achievements")
      .select("achievement_id, progress, status")
      .eq("user_id", user.id);

    if (catalog) {
      const formatted = catalog.map((ach) => {
        const userProgress = progress?.find(
          (p) => p.achievement_id === ach.id
        );

        return {
          id: ach.id,
          code: ach.code,
          title: ach.title,
          description: ach.description,
          reward: ach.reward_text,
          progress: userProgress?.progress || 0,
          target: ach.target,
          status: (userProgress?.status as AchievementStatus) || "locked",
          category: ach.category as Category,
          iconType: ach.icon_type,
          isLootBox: ach.code === "chest_reward",
        };
      });

      setAchievements(formatted);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadAchievements();
  }, []);

  const handleClaim = async (ach: Achievement) => {
    if (ach.isLootBox) {
      setActiveChestId(ach.code);
      setShowChestModal(true);
      setIsOpening(false);
      setChestPrize(null);
    } else {
      setClaiming(true);

      const { data, error } = await supabase.rpc(
        "sg_claim_achievement",
        { p_achievement_code: ach.code }
      );

      if (error || data?.error) {
        setMessage({
          type: "error",
          text: data?.error || "Error al reclamar",
        });
      } else {
        setMessage({
          type: "success",
          text: "¡Recompensa reclamada con éxito!",
        });

        await loadAchievements();
      }

      setClaiming(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
  };

  const openChest = async () => {
    if (!activeChestId) return;

    setIsOpening(true);

    const { data, error } = await supabase.rpc(
      "sg_open_loot_box",
      { p_achievement_code: activeChestId }
    );

    setTimeout(async () => {
      if (error || data?.error) {
        setChestPrize({
          title: data?.error || "Error al abrir",
          color: "#DC2626",
          icon: "⚠️",
        });
      } else {
        let icon = "💰";
        let color = "#10B981";

        if (data.prize_name.includes("Multiplicador")) {
          icon = "⚡";
          color = "#8B5CF6";
        } else if (data.prize_name.includes("2.0")) {
          icon = "👑";
          color = "#FFD700";
        } else if (
          data.prize_name.includes("1.5") ||
          data.prize_name.includes("1.0")
        ) {
          icon = "💎";
          color = "#3B82F6";
        } else if (data.prize_name.includes("0.75")) {
          icon = "💵";
          color = "#10B981";
        }

        setChestPrize({ title: data.prize_name, color, icon });
        await loadAchievements();
      }

      setIsOpening(false);
    }, 2000);
  };

  const getCategoryName = (cat: Category) => {
    switch (cat) {
      case "trading":
        return "Trading";
      case "deposits":
        return "Recargas";
      case "special":
        return "Especiales";
      default:
        return "Todos";
    }
  };

  const getIcon = (type: string, status: AchievementStatus) => {
    const isLocked = status === "locked";

    if (type === "novato") {
      return (
        <div
          style={{
            width: 55,
            height: 55,
            borderRadius: "50%",
            background: isLocked
              ? isDark
                ? "#2A1B1F"
                : "#F1F5F9"
              : "linear-gradient(135deg, #B45309, #78350F)",
            display: "grid",
            placeItems: "center",
            border: isLocked
              ? "2px dashed #4A2B33"
              : "2px solid #FCD34D",
            boxShadow: isLocked
              ? "none"
              : "0 0 15px rgba(180, 83, 9, 0.4)",
          }}
        >
          <span
            style={{
              fontSize: 28,
              filter: isLocked
                ? "grayscale(100%) opacity(0.5)"
                : "drop-shadow(0 2px 4px rgba(0,0,0,0.5))",
            }}
          >
            🌱
          </span>
        </div>
      );
    }

    if (type === "pro_trader") {
      return (
        <div
          style={{
            width: 55,
            height: 55,
            borderRadius: 16,
            background: isLocked
              ? isDark
                ? "#2A2A1F"
                : "#F1F5F9"
              : "linear-gradient(135deg, #FCD34D, #B45309, #FCD34D)",
            display: "grid",
            placeItems: "center",
            border: isLocked
              ? "2px dashed #4D3E1D"
              : "2px solid #FFFFFF",
            boxShadow: isLocked
              ? "none"
              : "0 0 20px rgba(252, 211, 77, 0.5)",
          }}
        >
          <span
            style={{
              fontSize: 28,
              filter: isLocked
                ? "grayscale(100%) opacity(0.5)"
                : "drop-shadow(0 0 8px rgba(255,255,255,0.8))",
            }}
          >
            👑
          </span>
        </div>
      );
    }

    const color = isLocked
      ? isDark
        ? "#475569"
        : "#CBD5E1"
      : "#FFFFFF";

    const bgColor = isLocked
      ? isDark
        ? "rgba(71, 85, 105, 0.2)"
        : "#F1F5F9"
      : type === "trade"
        ? "linear-gradient(135deg, #10B981, #047857)"
        : type === "deposit"
          ? "linear-gradient(135deg, #3B82F6, #1D4ED8)"
          : type === "fire"
            ? "linear-gradient(135deg, #F59E0B, #B45309)"
            : type === "chest"
              ? "linear-gradient(135deg, #F59E0B, #D97706)"
              : "linear-gradient(135deg, #64748B, #334155)";

    const icon = () => {
      switch (type) {
        case "trade":
          return (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 17L9 11L13 15L21 7" />
              <path d="M15 7H21V13" />
            </svg>
          );

        case "deposit":
          return (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <line x1="3" y1="10" x2="21" y2="10" />
              <line x1="7" y1="15" x2="7" y2="15.01" />
            </svg>
          );

        case "fire":
          return (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2c0 0-4 5-4 9a4 4 0 0 0 8 0c0-4-4-9-4-9z" />
              <path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
            </svg>
          );

        case "chest":
          return (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 8H3V21H21V8Z" />
              <path d="M21 8L18 3H6L3 8" />
              <path d="M12 8V21" />
              <path d="M8 13H16" />
            </svg>
          );

        default:
          return (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          );
      }
    };

    return (
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 16,
          background: bgColor,
          display: "grid",
          placeItems: "center",
          boxShadow: !isLocked
            ? "0 4px 12px rgba(0,0,0,0.15)"
            : "none",
        }}
      >
        {icon()}
      </div>
    );
  };

  if (loading) return <SkeletonLoader />;

  const filteredAchievements =
    filter === "all"
      ? achievements
      : achievements.filter((a) => a.category === filter);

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
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <Link
          href="/dashboard"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 18px",
            borderRadius: 20,
            background: isDark
              ? "rgba(32,45,64,0.8)"
              : "rgba(255,255,255,0.8)",
            border: isDark
              ? "1px solid #394A62"
              : "1px solid #9AC2FF",
            color: isDark ? "#E8EEF8" : "#0751d8",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: 13,
            marginBottom: 24,
          }}
        >
          <span style={{ fontSize: 18 }}>←</span> Volver al inicio
        </Link>

        <header style={{ marginBottom: 30 }}>
          <span
            style={{
              color: isDark ? "#8BB8FF" : "#168aff",
              fontSize: 11,
              fontWeight: 900,
              letterSpacing: 2,
            }}
          >
            RECOMPENSAS
          </span>

          <h1
            style={{
              margin: "8px 0",
              fontSize: "clamp(28px, 6vw, 38px)",
              fontWeight: 900,
              letterSpacing: -1,
            }}
          >
            Tus Logros
          </h1>

          {equippedBadgeCode && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
                marginTop: 16,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: isDark ? "#A9B8CC" : "#64748b",
                }}
              >
                TU INSIGNIA EQUIPADA:
              </span>

              <AchievementBadge code={equippedBadgeCode} />
            </div>
          )}
        </header>

        <div
          style={{
            display: "flex",
            gap: 10,
            marginBottom: 25,
            overflowX: "auto",
            paddingBottom: 5,
          }}
        >
          {(["all", "trading", "deposits", "special"] as Category[]).map(
            (cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                style={{
                  padding: "10px 18px",
                  borderRadius: 20,
                  border: "none",
                  cursor: "pointer",
                  background:
                    filter === cat
                      ? "linear-gradient(135deg, #168aff, #0751d8)"
                      : isDark
                        ? "rgba(32,45,64,0.6)"
                        : "rgba(255,255,255,0.6)",
                  color:
                    filter === cat
                      ? "#fff"
                      : isDark
                        ? "#A9B8CC"
                        : "#64748b",
                  fontSize: 13,
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                }}
              >
                {getCategoryName(cat)}
              </button>
            )
          )}
        </div>

        {message.text && (
          <div
            style={{
              padding: 14,
              marginBottom: 20,
              borderRadius: 14,
              fontSize: 13,
              fontWeight: 700,
              background:
                message.type === "error"
                  ? isDark
                    ? "#331C1F"
                    : "#FEF2F2"
                  : isDark
                    ? "#142D22"
                    : "#ECFDF5",
              color:
                message.type === "error" ? "#FF8F9A" : "#35C997",
            }}
          >
            {message.text}
          </div>
        )}

        <div style={{ display: "grid", gap: 15 }}>
          {filteredAchievements.map((ach) => {
            const progressPercent =
              ach.target > 0
                ? Math.min(100, (ach.progress / ach.target) * 100)
                : 0;

            return (
              <div
                key={ach.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: 20,
                  borderRadius: 24,
                  background: isDark
                    ? "rgba(25,35,51,0.6)"
                    : "rgba(255,255,255,0.8)",
                  border:
                    ach.status === "unclaimed"
                      ? "1px solid rgba(22,138,255,0.5)"
                      : isDark
                        ? "1px solid #303D50"
                        : "1px solid #E2E8F0",
                  opacity: ach.status === "locked" ? 0.8 : 1,
                }}
              >
                {getIcon(ach.iconType, ach.status)}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 4,
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontSize: 16,
                        fontWeight: 900,
                      }}
                    >
                      {ach.title}
                    </h3>

                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 900,
                        color:
                          ach.status === "claimed"
                            ? "#10B981"
                            : "#168aff",
                      }}
                    >
                      {ach.reward}
                    </span>
                  </div>

                  <p
                    style={{
                      margin: "0 0 12px 0",
                      color: isDark ? "#A9B8CC" : "#64748b",
                      fontSize: 12,
                    }}
                  >
                    {ach.description}
                  </p>

                  {(ach.status === "in_progress" ||
                    ach.status === "locked") && (
                    <div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 10,
                          fontWeight: 700,
                          marginBottom: 4,
                        }}
                      >
                        <span>Progreso</span>
                        <span>
                          {ach.progress} / {ach.target}
                        </span>
                      </div>

                      <div
                        style={{
                          width: "100%",
                          height: 6,
                          background: isDark ? "#1E293B" : "#E2E8F0",
                          borderRadius: 3,
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${progressPercent}%`,
                            height: "100%",
                            background:
                              "linear-gradient(90deg, #168aff, #00D2FF)",
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {ach.status === "unclaimed" && (
                  <button
                    onClick={() => handleClaim(ach)}
                    disabled={claiming}
                    style={{
                      padding: "10px 16px",
                      borderRadius: 12,
                      border: "none",
                      background:
                        "linear-gradient(135deg, #168aff, #0751d8)",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 900,
                      cursor: "pointer",
                    }}
                  >
                    {ach.isLootBox ? "ABRIR COFRE" : "RECLAMAR"}
                  </button>
                )}

                {ach.status === "claimed" && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: "rgba(16,185,129,0.1)",
                      color: "#10B981",
                    }}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showChestModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(5px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
            padding: 20,
          }}
        >
          <div
            style={{
              background: isDark ? "#192333" : "#FFFFFF",
              borderRadius: 30,
              padding: "40px 30px",
              width: "100%",
              maxWidth: 400,
              textAlign: "center",
              border: "2px solid #F59E0B",
              boxShadow: "0 0 50px rgba(245,158,11,0.3)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {!chestPrize && !isOpening && (
              <>
                <div
                  style={{
                    fontSize: 80,
                    marginBottom: 20,
                    filter: "drop-shadow(0 10px 20px rgba(245,158,11,0.5))",
                  }}
                >
                  🎁
                </div>

                <h2
                  style={{
                    margin: "0 0 10px 0",
                    fontSize: 24,
                    fontWeight: 900,
                  }}
                >
                  ¡Cofre Misterioso!
                </h2>

                <p
                  style={{
                    color: isDark ? "#A9B8CC" : "#64748b",
                    fontSize: 14,
                    marginBottom: 30,
                  }}
                >
                  Puedes ganar entre 0.1 y 2 SC o un multiplicador de velocidad
                  de generación (24h).
                </p>

                <button
                  onClick={openChest}
                  style={{
                    width: "100%",
                    padding: 18,
                    borderRadius: 16,
                    border: "none",
                    background: "linear-gradient(135deg, #F59E0B, #D97706)",
                    color: "#fff",
                    fontSize: 16,
                    fontWeight: 900,
                    cursor: "pointer",
                    boxShadow: "0 10px 25px rgba(245,158,11,0.4)",
                  }}
                >
                  ABRIR AHORA
                </button>
              </>
            )}

            {isOpening && (
              <>
                <div
                  style={{
                    fontSize: 80,
                    marginBottom: 20,
                    animation: "shake 0.5s infinite",
                  }}
                >
                  🎁
                </div>

                <h2
                  style={{
                    margin: 0,
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#F59E0B",
                  }}
                >
                  Abriendo cofre...
                </h2>

                <style>{`
                  @keyframes shake {
                    0% { transform: rotate(0deg); }
                    25% { transform: rotate(10deg) scale(1.1); }
                    50% { transform: rotate(-10deg) scale(1.1); }
                    75% { transform: rotate(10deg) scale(1.1); }
                    100% { transform: rotate(0deg); }
                  }
                `}</style>
              </>
            )}

            {chestPrize && (
              <>
                <div
                  style={{
                    fontSize: 80,
                    marginBottom: 20,
                    filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.3))",
                  }}
                >
                  {chestPrize.icon}
                </div>

                <span
                  style={{
                    color: isDark ? "#A9B8CC" : "#64748b",
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: 2,
                  }}
                >
                  HAS GANADO
                </span>

                <h2
                  style={{
                    margin: "10px 0 30px 0",
                    fontSize: 32,
                    fontWeight: 900,
                    color: chestPrize.color,
                  }}
                >
                  {chestPrize.title}
                </h2>

                <button
                  onClick={() => setShowChestModal(false)}
                  style={{
                    width: "100%",
                    padding: 18,
                    borderRadius: 16,
                    border: "none",
                    background: isDark ? "#293B55" : "#E2E8F0",
                    color: isDark ? "#fff" : "#102d5c",
                    fontSize: 16,
                    fontWeight: 900,
                    cursor: "pointer",
                  }}
                >
                  RECOGER RECOMPENSA
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
