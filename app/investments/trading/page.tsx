
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import { useTheme } from "../../theme-provider";

type Position = {
  id: string;
  side: "long" | "short";
  leverage: number;
  margin: number;
  position_value: number;
  quantity: number;
  entry_price: number;
  liquidation_price: number;
  opening_fee: number;
  status: string;
  opened_at: string;
};

const LEVERAGES = [1, 2, 5, 10, 20, 50, 100];

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function shortMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(value);
}

function TradingChart({ isDark }: { isDark: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const widgetContainer = document.createElement("div");
    widgetContainer.className = "tradingview-widget-container";
    widgetContainer.style.width = "100%";
    widgetContainer.style.height = "100%";

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.width = "100%";
    widget.style.height = "100%";

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;

    script.textContent = JSON.stringify({
      autosize: true,
      symbol: "BINANCE:BTCUSDT",
      interval: "1",
      timezone: "Etc/UTC",
      theme: isDark ? "dark" : "light",
      style: "1",
      locale: "es",
      backgroundColor: isDark ? "#101722" : "#FFFFFF",
      gridColor: isDark
        ? "rgba(255,255,255,0.06)"
        : "rgba(0,0,0,0.06)",
      allow_symbol_change: false,
      calendar: false,
      details: false,
      hide_side_toolbar: true,
      hide_top_toolbar: false,
      hide_legend: false,
      hide_volume: false,
      withdateranges: true,
      save_image: false,
      support_host: "https://www.tradingview.com",
      studies: [
        "Volume@tv-basicstudies",
        "RSI@tv-basicstudies",
        "MASimple@tv-basicstudies",
      ],
    });

    widgetContainer.appendChild(widget);
    widgetContainer.appendChild(script);
    container.appendChild(widgetContainer);

    return () => {
      container.innerHTML = "";
    };
  }, [isDark]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: 440,
        background: "#101722",
      }}
    />
  );
}

export default function TradingPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [price, setPrice] = useState(0);
  const [source, setSource] = useState("");
  const [balance, setBalance] = useState(0);
  const [positions, setPositions] = useState<Position[]>([]);
  const [side, setSide] = useState<"long" | "short">("long");
  const [leverage, setLeverage] = useState(10);
  const [margin, setMargin] = useState("");
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const [closingId, setClosingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const panel = isDark ? "#1B283A" : "#FFFFFF";
  const textColor = isDark ? "#E8EEF8" : "#102D5C";
  const muted = isDark ? "#A9B8CC" : "#637A9B";
  const border = isDark ? "#34445B" : "#D7E6FA";

  const getToken = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session?.access_token) {
      throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
    }

    return data.session.access_token;
  }, []);

  const loadPrice = useCallback(async () => {
    const response = await fetch("/api/trading/price", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "No se pudo obtener BTC/USDT.");
    }

    setPrice(Number(data.price));
    setSource(data.source || "Mercado");
  }, []);

  const loadAccount = useCallback(async () => {
    const token = await getToken();

    const [walletResult, positionsResponse] = await Promise.all([
      supabase
        .from("sg_wallets")
        .select("balance")
        .eq("wallet_type", "trading")
        .single(),

      fetch("/api/trading/positions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }),
    ]);

    if (walletResult.error) {
      throw new Error("No se pudo consultar la billetera trading.");
    }

    if (!positionsResponse.ok) {
      throw new Error("No se pudieron consultar las posiciones.");
    }

    const positionsData = await positionsResponse.json();

    if (!positionsData.success) {
      throw new Error(
        positionsData.error || "Error cargando las posiciones."
      );
    }

    setBalance(Number(walletResult.data?.balance || 0));
    setPositions(positionsData.positions || []);
  }, [getToken]);

  const refresh = useCallback(async () => {
    try {
      await Promise.all([loadPrice(), loadAccount()]);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error actualizando Trading."
      );
    } finally {
      setLoading(false);
    }
  }, [loadPrice, loadAccount]);

  useEffect(() => {
    refresh();

    const interval = window.setInterval(refresh, 5000);

    return () => window.clearInterval(interval);
  }, [refresh]);

  const marginNumber = Number(margin);

  const validMargin =
    Number.isFinite(marginNumber) &&
    marginNumber > 0 &&
    marginNumber <= balance;

  const positionValue = validMargin ? marginNumber * leverage : 0;
  const openingFee = positionValue * 0.003;
  const totalRequired = marginNumber + openingFee;

  const estimatedLiquidation = useMemo(() => {
    if (!price) return 0;

    return side === "long"
      ? price * (1 - 0.995 / leverage)
      : price * (1 + 0.995 / leverage);
  }, [price, side, leverage]);

  function unrealizedPnl(position: Position) {
    if (!price) return 0;

    return position.side === "long"
      ? (price - Number(position.entry_price)) *
          Number(position.quantity)
      : (Number(position.entry_price) - price) *
          Number(position.quantity);
  }

  async function openPosition() {
    setError("");
    setMessage("");

    if (!validMargin) {
      setError("Introduce un margen válido.");
      return;
    }

    if (totalRequired > balance) {
      setError("Saldo insuficiente para margen y comisión.");
      return;
    }

    if (!price) {
      setError("Esperando el precio del mercado.");
      return;
    }

    const confirmed = window.confirm(
      `¿Confirmas abrir ${side.toUpperCase()} con ${leverage}x?\n\n` +
        `Margen: ${shortMoney(marginNumber)} SC\n` +
        `Valor: ${shortMoney(positionValue)} SC\n` +
        `Comisión: ${shortMoney(openingFee)} SC`
    );

    if (!confirmed) return;

    setOpening(true);

    try {
      const token = await getToken();

      const response = await fetch("/api/trading/open", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          side,
          leverage,
          margin: marginNumber,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "No se pudo abrir la posición.");
      }

      setMessage("Posición abierta correctamente.");
      setMargin("");
      await refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error abriendo posición."
      );
    } finally {
      setOpening(false);
    }
  }

  async function closePosition(positionId: string) {
    setError("");
    setMessage("");

    if (!window.confirm("¿Cerrar esta posición al precio actual?")) {
      return;
    }

    setClosingId(positionId);

    try {
      const token = await getToken();

      const response = await fetch("/api/trading/close", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          position_id: positionId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "No se pudo cerrar la posición.");
      }

      setMessage("Posición cerrada correctamente.");
      await refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error cerrando posición."
      );
    } finally {
      setClosingId("");
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "16px 12px 40px",
        background: isDark
          ? "linear-gradient(145deg,#101722,#17243A)"
          : "linear-gradient(145deg,#EAF5FF,#DCEBFF)",
        color: textColor,
        fontFamily: "Arial,Helvetica,sans-serif",
      }}
    >
      <div style={{ maxWidth: 750, margin: "0 auto" }}>
        <Link
          href="/investments"
          style={{
            display: "inline-flex",
            padding: "11px 19px",
            borderRadius: 30,
            background: "#1268DC",
            color: "#fff",
            textDecoration: "none",
            fontWeight: 800,
          }}
        >
          ← Volver a inversiones
        </Link>

        <header style={{ margin: "22px 0 16px" }}>
          <h1 style={{ fontSize: 29, margin: 0, fontWeight: 900 }}>
            BTCUSDT <span style={{ fontSize: 15 }}>PERPETUO</span>
          </h1>
          <p style={{ color: muted, fontSize: 13, marginTop: 7 }}>
            Futuros simulados · Margen aislado
          </p>
        </header>

        {/* GRÁFICA EN TIEMPO REAL */}
        <section
          style={{
            overflow: "hidden",
            borderRadius: 17,
            background: "#101722",
            border: `1px solid ${border}`,
            marginBottom: 18,
          }}
        >
          <div
            style={{
              padding: "13px 15px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "#101722",
              color: "#FFFFFF",
            }}
          >
            <strong>BTC/USDT · Gráfico en vivo</strong>
            <span style={{ fontSize: 11, color: "#26C98B" }}>
              ● MERCADO
            </span>
          </div>

          <TradingChart isDark={isDark} />

          <div
            style={{
              padding: 10,
              color: "#A9B8CC",
              fontSize: 10,
              background: "#101722",
              textAlign: "center",
            }}
          >
            Gráfica proporcionada por TradingView.
          </div>
        </section>

        {/* PRECIO Y BILLETERA */}
        <section
          style={{
            padding: 20,
            borderRadius: 20,
            background: panel,
            border: `1px solid ${border}`,
            marginBottom: 18,
          }}
        >
          <div style={{ color: muted, fontSize: 12 }}>
            PRECIO BTC/USDT
          </div>

          <div style={{ fontSize: 29, fontWeight: 900, marginTop: 7 }}>
            {price > 0 ? `$${money(price)}` : "Cargando..."}
          </div>

          <div style={{ color: muted, fontSize: 11, marginTop: 5 }}>
            Fuente de operaciones: {source || "Conectando"}
          </div>

          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: `1px solid ${border}`,
            }}
          >
            <div style={{ color: muted, fontSize: 12 }}>
              BILLETERA TRADING
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, marginTop: 5 }}>
              {shortMoney(balance)} SC
            </div>
            <div style={{ color: muted, fontSize: 11 }}>
              Saldo disponible para operar.
            </div>
          </div>
        </section>

        {/* FORMULARIO DE OPERACIÓN */}
        <section
          style={{
            padding: 20,
            borderRadius: 20,
            background: panel,
            border: `1px solid ${border}`,
            marginBottom: 18,
          }}
        >
          <h2 style={{ margin: "0 0 17px", fontSize: 21 }}>
            Abrir posición
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
            }}
          >
            <button
              type="button"
              onClick={() => setSide("long")}
              style={{
                padding: 15,
                borderRadius: 12,
                border: side === "long"
                  ? "2px solid #00B879"
                  : `1px solid ${border}`,
                background: side === "long"
                  ? "#087B53"
                  : isDark ? "#26364A" : "#EDF4FC",
                color: side === "long" ? "#fff" : textColor,
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              LONG ↑
            </button>

            <button
              type="button"
              onClick={() => setSide("short")}
              style={{
                padding: 15,
                borderRadius: 12,
                border: side === "short"
                  ? "2px solid #FF6464"
                  : `1px solid ${border}`,
                background: side === "short"
                  ? "#B83242"
                  : isDark ? "#26364A" : "#EDF4FC",
                color: side === "short" ? "#fff" : textColor,
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              SHORT ↓
            </button>
          </div>

          <label style={{ display: "block", marginTop: 20, fontSize: 13, fontWeight: 800 }}>
            Apalancamiento
          </label>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 8,
              marginTop: 10,
            }}
          >
            {LEVERAGES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLeverage(item)}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: leverage === item
                    ? "2px solid #168AFF"
                    : `1px solid ${border}`,
                  background: leverage === item
                    ? "#1268DC"
                    : isDark ? "#26364A" : "#EDF4FC",
                  color: leverage === item ? "#fff" : textColor,
                  fontWeight: 900,
                }}
              >
                {item}x
              </button>
            ))}
          </div>

          <label style={{ display: "block", marginTop: 20, fontSize: 13, fontWeight: 800 }}>
            Margen de la operación (SC)
          </label>

          <input
            type="number"
            min="0"
            step="0.000000001"
            value={margin}
            onChange={(event) => setMargin(event.target.value)}
            placeholder="Introduce el margen"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: 15,
              marginTop: 9,
              borderRadius: 12,
              border: `1px solid ${border}`,
              background: isDark ? "#101B2B" : "#F5F9FF",
              color: textColor,
              fontSize: 17,
              outline: "none",
            }}
          />

          <div
            style={{
              marginTop: 17,
              padding: 15,
              borderRadius: 14,
              background: isDark ? "#142135" : "#F0F6FF",
              fontSize: 13,
              lineHeight: 2,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Valor de posición</span>
              <strong>{shortMoney(positionValue)} SC</strong>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Comisión apertura (0.30%)</span>
              <strong>{shortMoney(openingFee)} SC</strong>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Total necesario</span>
              <strong>{shortMoney(totalRequired)} SC</strong>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span>Precio estimado liquidación</span>
              <strong>
                {estimatedLiquidation
                  ? `$${money(estimatedLiquidation)}`
                  : "—"}
              </strong>
            </div>
          </div>

          <button
            type="button"
            disabled={
              opening ||
              loading ||
              !validMargin ||
              totalRequired > balance ||
              !price
            }
            onClick={openPosition}
            style={{
              width: "100%",
              marginTop: 18,
              padding: 17,
              border: "none",
              borderRadius: 14,
              background: side === "long" ? "#087B53" : "#B83242",
              color: "#fff",
              fontSize: 16,
              fontWeight: 900,
              opacity:
                opening ||
                loading ||
                !validMargin ||
                totalRequired > balance ||
                !price
                  ? 0.5
                  : 1,
            }}
          >
            {opening ? "Abriendo..." : `ABRIR ${side.toUpperCase()}`}
          </button>
        </section>

        {error && (
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: "#8D2632",
              color: "#fff",
              marginBottom: 15,
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        {message && (
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: "#087B53",
              color: "#fff",
              marginBottom: 15,
              fontSize: 13,
            }}
          >
            {message}
          </div>
        )}

        {/* POSICIONES ABIERTAS */}
        <section>
          <h2 style={{ fontSize: 21, marginBottom: 15 }}>
            Posiciones abiertas ({positions.length})
          </h2>

          {positions.length === 0 ? (
            <div
              style={{
                padding: 25,
                borderRadius: 18,
                background: panel,
                border: `1px solid ${border}`,
                textAlign: "center",
                color: muted,
              }}
            >
              No tienes posiciones abiertas.
            </div>
          ) : (
            <div style={{ display: "grid", gap: 13 }}>
              {positions.map((position) => {
                const pnl = unrealizedPnl(position);
                const positive = pnl >= 0;

                return (
                  <article
                    key={position.id}
                    style={{
                      padding: 19,
                      borderRadius: 18,
                      background: panel,
                      border: `1px solid ${border}`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <strong style={{ fontSize: 17 }}>
                        BTC/USDT · {position.side.toUpperCase()}
                      </strong>

                      <strong style={{
                        color: position.side === "long" ? "#00B879" : "#F05A67",
                      }}>
                        {position.leverage}x
                      </strong>
                    </div>

                    <div style={{ marginTop: 15, fontSize: 13, lineHeight: 2 }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Margen</span>
                        <strong>{shortMoney(Number(position.margin))} SC</strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Valor posición</span>
                        <strong>{shortMoney(Number(position.position_value))} SC</strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Entrada</span>
                        <strong>${money(Number(position.entry_price))}</strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Liquidación</span>
                        <strong>${money(Number(position.liquidation_price))}</strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Ganancia / Pérdida</span>
                        <strong style={{ color: positive ? "#00B879" : "#F05A67" }}>
                          {positive ? "+" : ""}{shortMoney(pnl)} SC
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={closingId === position.id}
                      onClick={() => closePosition(position.id)}
                      style={{
                        width: "100%",
                        marginTop: 15,
                        padding: 14,
                        borderRadius: 12,
                        border: "none",
                        background: "#B83242",
                        color: "#fff",
                        fontWeight: 900,
                        opacity: closingId === position.id ? 0.5 : 1,
                      }}
                    >
                      {closingId === position.id
                        ? "Cerrando..."
                        : "CERRAR POSICIÓN"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div
          style={{
            marginTop: 25,
            padding: 15,
            borderRadius: 14,
            background: isDark ? "#26364A" : "#E2EEFF",
            color: muted,
            fontSize: 12,
            lineHeight: 1.6,
            textAlign: "center",
          }}
        >
          SG INVEST · Trading simulado BTC/USDT.
          No se envían órdenes a exchanges ni se realizan operaciones reales.
        </div>
      </div>
    </main>
  );
}
