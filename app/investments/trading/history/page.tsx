
"use client";

import { useEffect, useState } from "react";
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

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(value);
}

export default function TradingHistoryPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const panel = isDark ? "#1B283A" : "#FFFFFF";
  const textColor = isDark ? "#E8EEF8" : "#102D5C";
  const muted = isDark ? "#A9B8CC" : "#637A9B";
  const border = isDark ? "#34445B" : "#D7E6FA";

  useEffect(() => {
    let active = true;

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

        const response = await fetch(
          "/api/trading/history",
          {
            headers: {
              Authorization: `Bearer ${data.session.access_token}`,
            },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.error || "No se pudo cargar el historial."
          );
        }

        if (active) {
          setHistory(result.history || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Error cargando el historial."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  function eventLabel(type: string) {
    switch (type) {
      case "opened":
        return "OPERACIÓN ABIERTA";
      case "closed":
        return "OPERACIÓN CERRADA";
      case "liquidated":
        return "OPERACIÓN LIQUIDADA";
      default:
        return type.toUpperCase();
    }
  }

  function eventColor(type: string) {
    switch (type) {
      case "opened":
        return "#168AFF";
      case "closed":
        return "#00B879";
      case "liquidated":
        return "#F05A67";
      default:
        return muted;
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "20px 12px 40px",
        background: isDark
          ? "linear-gradient(145deg,#101722,#17243A)"
          : "linear-gradient(145deg,#EAF5FF,#DCEBFF)",
        color: textColor,
        fontFamily: "Arial,Helvetica,sans-serif",
      }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <Link
          href="/investments/trading"
          style={{
            display: "inline-flex",
            padding: "11px 19px",
            borderRadius: 30,
            background: "#1268DC",
            color: "#FFFFFF",
            textDecoration: "none",
            fontWeight: 800,
          }}
        >
          ← Volver a Trading
        </Link>

        <h1 style={{ fontSize: 26, margin: "25px 0 8px" }}>
          HISTORIAL DE POSICIONES
        </h1>

        <p style={{ color: muted, fontSize: 13, marginBottom: 22 }}>
          Consulta tus operaciones abiertas, cerradas y liquidadas.
        </p>

        {loading && (
          <div
            style={{
              padding: 25,
              borderRadius: 16,
              background: panel,
              border: `1px solid ${border}`,
              textAlign: "center",
            }}
          >
            Cargando historial...
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            style={{
              padding: 16,
              borderRadius: 14,
              background: "#8D2632",
              color: "#FFFFFF",
            }}
          >
            {error}
          </div>
        )}

        {!loading && !error && history.length === 0 && (
          <div
            style={{
              padding: 30,
              borderRadius: 18,
              background: panel,
              border: `1px solid ${border}`,
              textAlign: "center",
              color: muted,
            }}
          >
            Todavía no tienes movimientos en tu historial.
          </div>
        )}

        {!loading && !error && history.length > 0 && (
          <div style={{ display: "grid", gap: 12 }}>
            {history.map((item) => (
              <article
                key={item.id}
                style={{
                  padding: 18,
                  borderRadius: 17,
                  background: panel,
                  border: `1px solid ${border}`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <strong
                    style={{
                      color: eventColor(item.event_type),
                      fontSize: 13,
                    }}
                  >
                    {eventLabel(item.event_type)}
                  </strong>

                  <span
                    style={{
                      color: muted,
                      fontSize: 11,
                    }}
                  >
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: 13,
                    fontSize: 14,
                    lineHeight: 1.6,
                  }}
                >
                  {item.description || "Movimiento de Trading"}
                </div>

                {item.amount !== null && (
                  <div
                    style={{
                      marginTop: 12,
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    {money(Number(item.amount))} SC
                  </div>
                )}

                {item.position_id && (
                  <div
                    style={{
                      marginTop: 8,
                      color: muted,
                      fontSize: 10,
                      wordBreak: "break-all",
                    }}
                  >
                    ID: {item.position_id}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
