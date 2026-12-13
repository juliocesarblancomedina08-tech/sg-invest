
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../../lib/supabase";
import { useTheme } from "../../../theme-provider";

type HistoryItem = {
  id: string;
  position_id: string | null;
  event_type: string;
  description: string | null;
  amount: number | null;
  created_at: string;
};

type FilterType = "all" | "opened" | "closed" | "liquidated";

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(value);
}

function dateFormat(value: string) {
  return new Date(value).toLocaleString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TradingHistoryPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  const panel = isDark ? "#111C2B" : "#FFFFFF";
  const textColor = isDark ? "#E8EEF8" : "#102D5C";
  const muted = isDark ? "#8FA2BB" : "#7185A3";
  const border = isDark ? "#26384F" : "#DCE7F5";
  const background = isDark ? "#0B1421" : "#EDF4FC";

  async function loadHistory() {
    try {
      setLoading(true);
      setError("");

      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session?.access_token) {
        throw new Error(
          "Tu sesión ha expirado. Inicia sesión nuevamente."
        );
      }

      const response = await fetch("/api/trading/history", {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "No se pudo cargar el historial."
        );
      }

      setHistory(result.history || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error cargando el historial."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const filteredHistory = useMemo(() => {
    if (filter === "all") return history;

    return history.filter(
      (item) => item.event_type === filter
    );
  }, [history, filter]);

  const counts = useMemo(() => ({
    all: history.length,
    opened: history.filter(
      (item) => item.event_type === "opened"
    ).length,
    closed: history.filter(
      (item) => item.event_type === "closed"
    ).length,
    liquidated: history.filter(
      (item) => item.event_type === "liquidated"
    ).length,
  }), [history]);

  function eventLabel(type: string) {
    switch (type) {
      case "opened":
        return "POSICIÓN ABIERTA";
      case "closed":
        return "POSICIÓN CERRADA";
      case "liquidated":
        return "POSICIÓN LIQUIDADA";
      default:
        return type.toUpperCase();
    }
  }

  function eventColor(type: string) {
    switch (type) {
      case "opened":
        return "#2389FF";
      case "closed":
        return "#00C087";
      case "liquidated":
        return "#F05A67";
      default:
        return muted;
    }
  }

  function eventIcon(type: string) {
    switch (type) {
      case "opened":
        return "↗";
      case "closed":
        return "✓";
      case "liquidated":
        return "!";
      default:
        return "•";
    }
  }

  const filters: {
    id: FilterType;
    label: string;
    count: number;
  }[] = [
    { id: "all", label: "Todas", count: counts.all },
    { id: "opened", label: "Abiertas", count: counts.opened },
    { id: "closed", label: "Cerradas", count: counts.closed },
    {
      id: "liquidated",
      label: "Liquidadas",
      count: counts.liquidated,
    },
  ];

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "16px 12px 45px",
        background: isDark
          ? "linear-gradient(145deg,#08111D,#111E30)"
          : "linear-gradient(145deg,#EAF3FF,#DCEAFF)",
        color: textColor,
        fontFamily: "Arial,Helvetica,sans-serif",
      }}
    >
      <div style={{ maxWidth: 850, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Link
            href="/investments/trading"
            style={{
              display: "inline-flex",
              padding: "10px 15px",
              borderRadius: 10,
              background: "#1268DC",
              color: "#FFFFFF",
              textDecoration: "none",
              fontWeight: 800,
              fontSize: 12,
            }}
          >
            ← Trading
          </Link>

          <button
            type="button"
            onClick={loadHistory}
            disabled={loading}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              background: panel,
              color: textColor,
              border: `1px solid ${border}`,
              fontWeight: 800,
              fontSize: 12,
            }}
          >
            ↻ Actualizar
          </button>
        </div>

        <header style={{ margin: "27px 0 20px" }}>
          <div
            style={{
              color: "#168AFF",
              fontSize: 11,
              fontWeight: 900,
              letterSpacing: 2,
              marginBottom: 8,
            }}
          >
            SG INVEST · BTC/USDT
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 25,
              fontWeight: 900,
              letterSpacing: 0.3,
            }}
          >
            Historial de posiciones
          </h1>

          <p
            style={{
              margin: "8px 0 0",
              color: muted,
              fontSize: 12,
            }}
          >
            Registro de tus movimientos de trading.
          </p>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2,minmax(0,1fr))",
            gap: 10,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              padding: 16,
              borderRadius: 15,
              background: panel,
              border: `1px solid ${border}`,
            }}
          >
            <div style={{ color: muted, fontSize: 11 }}>
              TOTAL DE MOVIMIENTOS
            </div>
            <div
              style={{
                fontSize: 27,
                fontWeight: 900,
                marginTop: 7,
              }}
            >
              {counts.all}
            </div>
          </div>

          <div
            style={{
              padding: 16,
              borderRadius: 15,
              background: panel,
              border: `1px solid ${border}`,
            }}
          >
            <div style={{ color: muted, fontSize: 11 }}>
              POSICIONES CERRADAS
            </div>
            <div
              style={{
                fontSize: 27,
                fontWeight: 900,
                color: "#00C087",
                marginTop: 7,
              }}
            >
              {counts.closed}
            </div>
          </div>
        </section>

        <div
          style={{
            display: "flex",
            gap: 7,
            overflowX: "auto",
            paddingBottom: 12,
            marginBottom: 8,
          }}
        >
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              style={{
                flex: "0 0 auto",
                padding: "11px 13px",
                borderRadius: 10,
                border:
                  filter === item.id
                    ? "1px solid #168AFF"
                    : `1px solid ${border}`,
                background:
                  filter === item.id
                    ? "#1268DC"
                    : panel,
                color: filter === item.id ? "#FFFFFF" : muted,
                fontSize: 11,
                fontWeight: 900,
                whiteSpace: "nowrap",
              }}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "10px 5px",
            color: muted,
            fontSize: 11,
          }}
        >
          <span>ACTIVIDAD</span>
          <span>{filteredHistory.length} registros</span>
        </div>

        {loading && (
          <div
            style={{
              padding: 35,
              borderRadius: 15,
              background: panel,
              border: `1px solid ${border}`,
              textAlign: "center",
              color: muted,
            }}
          >
            Cargando historial...
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            style={{
              padding: 17,
              borderRadius: 13,
              background: "#8D2632",
              color: "#FFFFFF",
              fontSize: 13,
            }}
          >
            {error}
            <button
              type="button"
              onClick={loadHistory}
              style={{
                display: "block",
                marginTop: 12,
                padding: "9px 13px",
                border: "none",
                borderRadius: 8,
                background: "#FFFFFF",
                color: "#8D2632",
                fontWeight: 900,
              }}
            >
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && filteredHistory.length === 0 && (
          <div
            style={{
              padding: 35,
              borderRadius: 16,
              background: panel,
              border: `1px solid ${border}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 35, marginBottom: 12 }}>
              ◷
            </div>

            <strong style={{ fontSize: 15 }}>
              No hay movimientos
            </strong>

            <p
              style={{
                color: muted,
                fontSize: 12,
                marginBottom: 0,
              }}
            >
              No encontramos registros en esta categoría.
            </p>
          </div>
        )}

        {!loading && !error && filteredHistory.length > 0 && (
          <div style={{ display: "grid", gap: 10 }}>
            {filteredHistory.map((item) => {
              const color = eventColor(item.event_type);

              return (
                <article
                  key={item.id}
                  style={{
                    overflow: "hidden",
                    borderRadius: 15,
                    background: panel,
                    border: `1px solid ${border}`,
                  }}
                >
                  <div
                    style={{
                      height: 3,
                      background: color,
                    }}
                  />

                  <div style={{ padding: 16 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 9,
                        }}
                      >
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            display: "grid",
                            placeItems: "center",
                            background: `${color}20`,
                            color,
                            fontSize: 20,
                            fontWeight: 900,
                          }}
                        >
                          {eventIcon(item.event_type)}
                        </div>

                        <div>
                          <strong
                            style={{
                              display: "block",
                              fontSize: 12,
                              color,
                            }}
                          >
                            {eventLabel(item.event_type)}
                          </strong>

                          <span
                            style={{
                              display: "block",
                              marginTop: 4,
                              fontSize: 10,
                              color: muted,
                            }}
                          >
                            BTC/USDT · PERPETUO
                          </span>
                        </div>
                      </div>

                      <span
                        style={{
                          padding: "6px 8px",
                          borderRadius: 7,
                          background: background,
                          color: muted,
                          fontSize: 9,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {dateFormat(item.created_at)}
                      </span>
                    </div>

                    <div
                      style={{
                        marginTop: 16,
                        padding: 13,
                        borderRadius: 10,
                        background: background,
                      }}
                    >
                      <div
                        style={{
                          color: muted,
                          fontSize: 10,
                          marginBottom: 7,
                        }}
                      >
                        DETALLE DEL MOVIMIENTO
                      </div>

                      <div
                        style={{
                          fontSize: 13,
                          lineHeight: 1.6,
                          color: textColor,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {item.description ||
                          "Movimiento de Trading"}
                      </div>
                    </div>

                    {item.amount !== null && (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 10,
                          marginTop: 15,
                        }}
                      >
                        <span
                          style={{
                            color: muted,
                            fontSize: 11,
                          }}
                        >
                          Importe registrado
                        </span>

                        <strong
                          style={{
                            color,
                            fontSize: 19,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {money(Number(item.amount))} SC
                        </strong>
                      </div>
                    )}

                    {item.position_id && (
                      <div
                        style={{
                          marginTop: 14,
                          paddingTop: 11,
                          borderTop: `1px solid ${border}`,
                          color: muted,
                          fontSize: 9,
                          overflowWrap: "anywhere",
                        }}
                      >
                        ID DE POSICIÓN: {item.position_id}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div
          style={{
            marginTop: 22,
            textAlign: "center",
            color: muted,
            fontSize: 10,
          }}
        >
          SG INVEST · HISTORIAL DE TRADING
        </div>
      </div>
    </main>
  );
}
