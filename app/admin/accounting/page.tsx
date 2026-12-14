"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { useTheme } from "../../theme-provider";

type AccountingStats = {
  currency: string;
  deposits: number;
  withdrawals: number | null;
  withdrawals_available: boolean;
  trading_fees: number;
  trading_losses: number;
  trading_spent: number;
  trading_gains: number;
  automatic_profit: number;
  frozen_capital: number;
  updated_at: string;
};

function formatUSDT(value: number | null | undefined) {
  if (value === null || value === undefined) return "No disponible";

  return (
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 9,
    }).format(Number(value)) + " USDT"
  );
}

function StatIcon({ name, color }: { name: string; color: string }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "deposit":
      return (
        <svg {...common}>
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
      );
    case "withdraw":
      return (
        <svg {...common}>
          <path d="M12 21V9" />
          <path d="m7 14 5-5 5 5" />
          <path d="M5 3h14" />
        </svg>
      );
    case "spent":
      return (
        <svg {...common}>
          <path d="M3 7l6 6 4-4 8 8" />
          <path d="M21 11v6h-6" />
        </svg>
      );
    case "fees":
      return (
        <svg {...common}>
          <line x1="19" y1="5" x2="5" y2="19" />
          <circle cx="6.5" cy="6.5" r="2.5" />
          <circle cx="17.5" cy="17.5" r="2.5" />
        </svg>
      );
    case "loss":
      return (
        <svg {...common}>
          <path d="M7 7l10 10" />
          <path d="M17 9v8H9" />
        </svg>
      );
    case "gain":
      return (
        <svg {...common}>
          <path d="M7 17 17 7" />
          <path d="M9 7h8v8" />
        </svg>
      );
    case "auto":
      return (
        <svg {...common}>
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <rect x="10" y="10" width="4" height="4" />
          <path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
        </svg>
      );
    case "frozen":
      return (
        <svg {...common}>
          <path d="M12 2v20M4.2 6.5l15.6 11M19.8 6.5 4.2 17.5" />
          <path d="M12 6l2-2M12 6l-2-2M12 18l2 2M12 18l-2 2" />
        </svg>
      );
    case "net":
      return (
        <svg {...common}>
          <path d="M12 2v20" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case "info":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
        </svg>
      );
  }
}

function StatCard({
  title,
  value,
  description,
  icon,
  color,
  accent,
}: {
  title: string;
  value: string;
  description: string;
  icon: string;
  color: string;
  accent: string;
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 22,
        border: isDark ? "1px solid #34445B" : "1px solid rgba(190,215,250,0.75)",
        background: isDark
          ? "linear-gradient(145deg, #202D40, #172233)"
          : "linear-gradient(145deg, #FFFFFF, #F8FBFF)",
        padding: 20,
        boxShadow: isDark
          ? "0 12px 25px rgba(0,0,0,0.22)"
          : "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          background: accent,
        }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: 1,
            textTransform: "uppercase",
            color: isDark ? "#A9B8CC" : "#64748b",
            maxWidth: "70%",
          }}
        >
          {title}
        </p>

        <div
          style={{
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: 12,
            display: "grid",
            placeItems: "center",
            background: isDark ? "rgba(255,255,255,0.05)" : "#F0F6FF",
            border: isDark ? "1px solid #39485E" : "1px solid #DCEBFF",
          }}
        >
          <StatIcon name={icon} color={accent} />
        </div>
      </div>

      <p
        style={{
          margin: "16px 0 0",
          fontSize: "clamp(20px, 3vw, 26px)",
          fontWeight: 900,
          letterSpacing: -0.5,
          color,
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </p>

      <div
        style={{
          marginTop: 14,
          paddingTop: 12,
          borderTop: isDark ? "1px solid #303D50" : "1px solid #E2E8F0",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: 11,
            lineHeight: 1.5,
            color: isDark ? "#8291A8" : "#64748b",
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}

export default function AccountingPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [stats, setStats] = useState<AccountingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdate, setLastUpdate] = useState("");

  const loadAccounting = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data, error: rpcError } = await supabase.rpc(
        "admin_get_accounting_stats"
      );

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      if (!data) {
        throw new Error("Supabase no devolvió estadísticas.");
      }

      setStats(data as AccountingStats);

      setLastUpdate(
        data.updated_at
          ? new Date(data.updated_at).toLocaleString()
          : new Date().toLocaleString()
      );
    } catch (err) {
      console.error("Error cargando contabilidad:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar las estadísticas."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAccounting();
  }, [loadAccounting]);

  const netTrading = stats
    ? stats.trading_gains - stats.trading_losses - stats.trading_fees
    : 0;

  const cGreen = isDark ? "#34D399" : "#059669";
  const cRed = isDark ? "#F87171" : "#DC2626";
  const cOrange = isDark ? "#FBBF24" : "#D97706";
  const cBlue = isDark ? "#60A5FA" : "#2563EB";

  const gold = isDark ? "#F5C96B" : "#B45309";
  const goldSoft = isDark ? "rgba(245,201,107,0.12)" : "rgba(180,83,9,0.10)";
  const goldBorder = isDark ? "rgba(245,201,107,0.25)" : "rgba(180,83,9,0.25)";

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "25px 18px 40px",
        background: isDark
          ? "radial-gradient(ellipse at 80% 0%, rgba(200,160,50,0.12), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(35,95,180,0.12), transparent 40%), linear-gradient(145deg, #101722, #151F2D 48%, #101722)"
          : "radial-gradient(ellipse at 80% 0%, rgba(255,190,80,0.25), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(119,190,255,0.2), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
        color: isDark ? "#E8EEF8" : "#102d5c",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <style>{`
        @keyframes accSpin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        {/* ENCABEZADO */}
        <header style={{ marginBottom: 30 }}>
          <Link
            href="/admin"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 18px",
              borderRadius: 20,
              background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)",
              border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF",
              color: isDark ? "#E8EEF8" : "#0751d8",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            <span style={{ fontSize: 18 }}>←</span> Volver al panel administrativo
          </Link>

          <div
            style={{
              marginTop: 24,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span
                  style={{
                    width: 32,
                    height: 4,
                    borderRadius: 4,
                    background: gold,
                  }}
                />
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 900,
                    letterSpacing: 2,
                    color: gold,
                  }}
                >
                  SG INVEST
                </span>
              </div>

              <h1
                style={{
                  margin: 0,
                  fontSize: "clamp(28px, 5vw, 38px)",
                  fontWeight: 900,
                  letterSpacing: -1,
                }}
              >
                Contabilidad
              </h1>

              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: 14,
                  color: isDark ? "#A9B8CC" : "#526d94",
                  maxWidth: 560,
                  lineHeight: 1.5,
                }}
              >
                Centro de control financiero y estadísticas generales de la plataforma.
              </p>
            </div>

            <button
              onClick={loadAccounting}
              disabled={loading}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "12px 20px",
                borderRadius: 16,
                border: `1px solid ${goldBorder}`,
                background: goldSoft,
                color: gold,
                fontWeight: 900,
                fontSize: 13,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.6 : 1,
                boxShadow: isDark ? "0 8px 20px rgba(0,0,0,0.2)" : "0 8px 20px rgba(30,85,160,0.08)",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  animation: loading ? "accSpin 1s linear infinite" : "none",
                }}
              >
                ↻
              </span>
              {loading ? "Actualizando..." : "Actualizar datos"}
            </button>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div
            style={{
              marginBottom: 20,
              padding: 18,
              borderRadius: 20,
              border: isDark ? "1px solid #4D262B" : "1px solid #FECACA",
              background: isDark ? "#331C1F" : "#FEF2F2",
            }}
          >
            <p style={{ margin: 0, fontWeight: 900, color: cRed }}>
              Error al cargar la contabilidad
            </p>
            <p
              style={{
                margin: "8px 0 0",
                fontSize: 13,
                color: isDark ? "#FF8F9A" : "#DC2626",
                overflowWrap: "anywhere",
              }}
            >
              {error}
            </p>
            <p
              style={{
                margin: "10px 0 0",
                fontSize: 11,
                color: isDark ? "#A9B8CC" : "#64748b",
              }}
            >
              Comprueba que has iniciado sesión con una cuenta autorizada como administrador.
            </p>
          </div>
        )}

        {/* CARGANDO */}
        {loading && !stats && (
          <div
            style={{
              borderRadius: 24,
              border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
              background: isDark ? "#192333" : "#ffffff",
              padding: 50,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                margin: "0 auto 16px",
                borderRadius: "50%",
                border: isDark ? "4px solid #303D50" : "4px solid #E2E8F0",
                borderTopColor: gold,
                animation: "accSpin 0.8s linear infinite",
              }}
            />
            <p style={{ margin: 0, fontSize: 13, color: isDark ? "#A9B8CC" : "#64748b" }}>
              Cargando información financiera...
            </p>
          </div>
        )}

        {/* CONTENIDO */}
        {stats && (
          <>
            {/* RESUMEN */}
            <div
              style={{
                marginBottom: 16,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>
                  Resumen financiero
                </h2>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: isDark ? "#8291A8" : "#64748b" }}>
                  Indicadores generales de SG INVEST
                </p>
              </div>

              <span
                style={{
                  padding: "6px 14px",
                  borderRadius: 20,
                  border: `1px solid ${goldBorder}`,
                  background: goldSoft,
                  fontSize: 11,
                  fontWeight: 900,
                  letterSpacing: 1,
                  color: gold,
                }}
              >
                ● {stats.currency || "USDT"}
              </span>
            </div>

            {/* TARJETAS */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 15,
              }}
            >
              <StatCard
                title="Dinero ingresado"
                value={formatUSDT(stats.deposits)}
                description="Depósitos externos confirmados y acreditados."
                icon="deposit"
                color={cGreen}
                accent={cGreen}
              />

              <StatCard
                title="Dinero retirado"
                value={
                  stats.withdrawals_available
                    ? formatUSDT(stats.withdrawals)
                    : "No disponible"
                }
                description="Retiros externos con registro verificable."
                icon="withdraw"
                color={cOrange}
                accent={cOrange}
              />

              <StatCard
                title="Gasto en trading"
                value={formatUSDT(stats.trading_spent)}
                description="Comisiones más pérdidas de posiciones."
                icon="spent"
                color={cRed}
                accent={cRed}
              />

              <StatCard
                title="Comisiones"
                value={formatUSDT(stats.trading_fees)}
                description="Comisiones registradas en aperturas y cierres."
                icon="fees"
                color={cOrange}
                accent={cOrange}
              />

              <StatCard
                title="Pérdidas en trading"
                value={formatUSDT(stats.trading_losses)}
                description="Pérdidas brutas de posiciones cerradas."
                icon="loss"
                color={cRed}
                accent={cRed}
              />

              <StatCard
                title="Ganancias en trading"
                value={formatUSDT(stats.trading_gains)}
                description="Ganancias brutas antes de descontar comisiones."
                icon="gain"
                color={cGreen}
                accent={cGreen}
              />

              <StatCard
                title="Inversión automática"
                value={formatUSDT(stats.automatic_profit)}
                description="Ganancias acumuladas generadas por las inversiones."
                icon="auto"
                color={cGreen}
                accent={cGreen}
              />

              <StatCard
                title="Capital congelado"
                value={formatUSDT(stats.frozen_capital)}
                description="Capital principal en inversiones automáticas activas."
                icon="frozen"
                color={cBlue}
                accent={cBlue}
              />
            </div>

            {/* RESULTADO NETO */}
            <section
              style={{
                position: "relative",
                overflow: "hidden",
                marginTop: 25,
                borderRadius: 24,
                border: `1px solid ${goldBorder}`,
                background: isDark
                  ? "linear-gradient(135deg, #1E2430 0%, #141B27 60%, #101722 100%)"
                  : "linear-gradient(135deg, #FFFFFF 0%, #F1F7FF 60%, #EAF3FF 100%)",
                padding: "26px 24px",
                boxShadow: isDark
                  ? "0 18px 40px rgba(0,0,0,0.3)"
                  : "0 18px 40px rgba(30,85,160,0.10)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  right: -60,
                  top: -70,
                  width: 220,
                  height: 220,
                  borderRadius: "50%",
                  background: goldSoft,
                  filter: "blur(20px)",
                  pointerEvents: "none",
                }}
              />

              <div style={{ position: "relative" }}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 11,
                        fontWeight: 900,
                        letterSpacing: 2,
                        color: gold,
                      }}
                    >
                      BALANCE DE TRADING
                    </p>
                    <h2 style={{ margin: "6px 0 0", fontSize: 22, fontWeight: 900 }}>
                      Resultado neto
                    </h2>
                    <p style={{ margin: "4px 0 0", fontSize: 12, color: isDark ? "#A9B8CC" : "#64748b" }}>
                      Ganancias menos pérdidas y comisiones.
                    </p>
                  </div>

                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      display: "grid",
                      placeItems: "center",
                      background: goldSoft,
                      border: `1px solid ${goldBorder}`,
                    }}
                  >
                    <StatIcon name="net" color={gold} />
                  </div>
                </div>

                <p
                  style={{
                    margin: "20px 0 0",
                    fontSize: "clamp(28px, 6vw, 40px)",
                    fontWeight: 900,
                    letterSpacing: -1,
                    color: netTrading >= 0 ? cGreen : cRed,
                    overflowWrap: "anywhere",
                  }}
                >
                  {formatUSDT(netTrading)}
                </p>

                <p style={{ margin: "6px 0 0", fontSize: 11, color: isDark ? "#8291A8" : "#64748b" }}>
                  Resultado calculado con las posiciones cerradas registradas.
                </p>
              </div>
            </section>

            {/* INFORMACIÓN */}
            <section
              style={{
                marginTop: 25,
                borderRadius: 24,
                border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
                background: isDark ? "#192333" : "#ffffff",
                padding: 24,
                boxShadow: isDark
                  ? "0 12px 25px rgba(0,0,0,0.18)"
                  : "0 12px 25px rgba(30,85,160,0.10)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    display: "grid",
                    placeItems: "center",
                    background: goldSoft,
                    border: `1px solid ${goldBorder}`,
                  }}
                >
                  <StatIcon name="info" color={gold} />
                </div>

                <div>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900 }}>
                    Información contable
                  </h3>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: isDark ? "#8291A8" : "#64748b" }}>
                    Criterios utilizados para calcular los indicadores.
                  </p>
                </div>
              </div>

              <div
                style={{
                  marginTop: 18,
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 10,
                }}
              >
                {[
                  "Solo se contabilizan depósitos externos confirmados y acreditados.",
                  "Las transferencias entre billeteras internas no cuentan como retiros externos.",
                  "Las comisiones no se suman dos veces.",
                  "La ganancia automática incluye beneficios ya retirados y acumulados.",
                  "El capital congelado solo incluye inversiones activas.",
                ].map((item, index) => (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "flex-start",
                      padding: 12,
                      borderRadius: 14,
                      border: isDark ? "1px solid #2A3A50" : "1px solid #E0EDFF",
                      background: isDark ? "rgba(255,255,255,0.02)" : "#F8FBFF",
                    }}
                  >
                    <span style={{ color: gold, fontWeight: 900, fontSize: 13 }}>✓</span>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 12,
                        lineHeight: 1.5,
                        color: isDark ? "#A9B8CC" : "#64748b",
                      }}
                    >
                      {item}
                    </p>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: 22,
                  paddingTop: 16,
                  borderTop: isDark ? "1px solid #303D50" : "1px solid #E2E8F0",
                }}
              >
                <p style={{ margin: 0, fontSize: 11, color: isDark ? "#8291A8" : "#64748b" }}>
                  Última actualización
                </p>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: 14,
                    fontWeight: 700,
                    color: isDark ? "#E8EEF8" : "#102d5c",
                  }}
                >
                  {lastUpdate || "Pendiente"}
                </p>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
          }
