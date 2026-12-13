
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../../lib/supabase";
import { useTheme } from "../../../theme-provider";

type PositionInfo = {
  id: string;
  side: string;
  leverage: number;
  margin: number;
  position_value: number;
  quantity: number;
  entry_price: number;
  exit_price: number | null;
  liquidation_price: number | null;
  opening_fee: number;
  closing_fee: number;
  realized_pnl: number | null;
  status: string;
  opened_at: string;
  closed_at: string | null;
  total_fees: number;
};

type HistoryItem = {
  id: string;
  position_id: string | null;
  event_type: string;
  description: string | null;
  amount: number | null;
  created_at: string;
  position: PositionInfo | null;
};

type FilterType = "all" | "opened" | "closed" | "liquidated";

function money(value: number) {
  const safeValue = Number(value);

  if (!Number.isFinite(safeValue)) {
    return "0.00";
  }

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(safeValue);
}

function dateFormat(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return date.toLocaleString("es-ES", {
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

  const green = "#00C087";
  const red = "#F05A67";
  const yellow = "#F2C94C";

  const loadHistory = useCallback(async () => {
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
        method: "GET",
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

      setHistory(
        Array.isArray(result.history) ? result.history : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error cargando el historial."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const filteredHistory = useMemo(() => {
    if (filter === "all") {
      return history;
    }

    return history.filter(
      (item) => item.event_type === filter
    );
  }, [history, filter]);

  const counts = useMemo(
    () => ({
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
    }),
    [history]
  );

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
        return green;
      case "liquidated":
        return red;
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

  function AmountRow({
    label,
    value,
    color,
    signed = false,
  }: {
    label: string;
    value: number;
    color: string;
    signed?: boolean;
  }) {
    const safeValue = Number(value);
    const validValue = Number.isFinite(safeValue)
      ? safeValue
      : 0;

    const displayed =
      signed && validValue > 0
        ? `+${money(validValue)}`
        : signed && validValue < 0
          ? `-${money(Math.abs(validValue))}`
          : money(validValue);

    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          padding: "10px 0",
          borderBottom: `1px solid ${border}`,
        }}
      >
        <span style={{ color: muted, fontSize: 11 }}>
          {label}
        </span>

        <strong
          style={{
            color,
            fontSize: 15,
            fontWeight: 900,
            fontVariantNumeric: "tabular-nums",
            textAlign: "right",
          }}
        >
          {displayed} SC
        </strong>
      </div>
    );
  }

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
            onClick={() => void loadHistory()}
            disabled={loading}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              background: panel,
              color: textColor,
              border: `1px solid ${border}`,
              fontWeight: 800,
              fontSize: 12,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1,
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
            Consulta tus operaciones, resultados y comisiones.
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
                color: green,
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
                  filter === item.id ? "#1268DC" : panel,
                color:
                  filter === item.id ? "#FFFFFF" : muted,
                fontSize: 11,
                fontWeight: 900,
                whiteSpace: "nowrap",
                cursor: "pointer",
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
              onClick={() => void loadHistory()}
              style={{
                display: "block",
                marginTop: 12,
                padding: "9px 13px",
                border: "none",
                borderRadius: 8,
                background: "#FFFFFF",
                color: "#8D2632",
                fontWeight: 900,
                cursor: "pointer",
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
              const position = item.position;

              const isClosed =
                item.event_type === "closed" ||
                item.event_type === "liquidated";

              const pnl = position?.realized_pnl;

              const pnlColor =
                pnl === null || pnl === undefined
                  ? muted
                  : pnl > 0
                    ? green
                    : pnl < 0
                      ? red
                      : muted;

              const fees = position
                ? isClosed
                  ? position.total_fees
                  : position.opening_fee
                : null;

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
                          background,
                          color: muted,
                          fontSize: 9,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {dateFormat(item.created_at)}
                      </span>
                    </div>

                    {position && (
                      <>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 8,
                            marginTop: 15,
                          }}
                        >
                          <span
                            style={{
                              padding: "7px 10px",
                              borderRadius: 7,
                              background:
                                position.side?.toUpperCase() === "LONG"
                                  ? `${green}20`
                                  : `${red}20`,
                              color:
                                position.side?.toUpperCase() === "LONG"
                                  ? green
                                  : red,
                              fontSize: 11,
                              fontWeight: 900,
                            }}
                          >
                            {position.side?.toUpperCase() || "TRADING"}
                          </span>

                          <span
                            style={{
                              padding: "7px 10px",
                              borderRadius: 7,
                              background,
                              color: textColor,
                              fontSize: 11,
                              fontWeight: 900,
                            }}
                          >
                            {position.leverage}x
                          </span>
                        </div>

                        <div
                          style={{
                            marginTop: 14,
                            padding: 13,
                            borderRadius: 10,
                            background,
                          }}
                        >
                          <div
                            style={{
                              color: muted,
                              fontSize: 10,
                              fontWeight: 900,
                              marginBottom: 5,
                            }}
                          >
                            INFORMACIÓN DE LA OPERACIÓN
                          </div>

                          <AmountRow
                            label="Importe invertido"
                            value={position.margin}
                            color={textColor}
                          />

                          <AmountRow
                            label="Valor de la posición"
                            value={position.position_value}
                            color={textColor}
                          />

                          <AmountRow
                            label="Precio de entrada"
                            value={position.entry_price}
                            color={textColor}
                          />

                          {isClosed &&
                            position.exit_price !== null &&
                            position.exit_price !== undefined && (
                              <AmountRow
                                label="Precio de cierre"
                                value={position.exit_price}
                                color={textColor}
                              />
                            )}

                          {isClosed &&
                            pnl !== null &&
                            pnl !== undefined && (
                              <AmountRow
                                label="Ganancia / pérdida al cierre"
                                value={pnl}
                                color={pnlColor}
                                signed
                              />
                            )}

                          {fees !== null &&
                            fees !== undefined && (
                              <AmountRow
                                label={
                                  isClosed
                                    ? "Comisiones descontadas (apertura + cierre)"
                                    : "Comisión de apertura descontada"
                                }
                                value={fees}
                                color={yellow}
                              />
                            )}

                          {position.quantity > 0 && (
                            <AmountRow
                              label="Cantidad BTC"
                              value={position.quantity}
                              color={textColor}
                            />
                          )}
                        </div>
                      </>
                    )}

                    {!position && (
                      <div
                        style={{
                          marginTop: 16,
                          padding: 13,
                          borderRadius: 10,
                          background,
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

                        <p
                          style={{
                            color: muted,
                            fontSize: 11,
                            marginBottom: 0,
                          }}
                        >
                          No se encontraron los datos financieros
                          asociados a esta operación.
                        </p>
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
