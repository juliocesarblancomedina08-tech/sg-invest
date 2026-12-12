
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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

type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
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

function TradingChart({
  candles,
  positions,
  currentPrice,
}: {
  candles: Candle[];
  positions: Position[];
  currentPrice: number;
}) {
  const width = 800;
  const height = 440;
  const left = 15;
  const right = 105;
  const top = 20;
  const chartBottom = 325;
  const volumeTop = 350;
  const volumeBottom = 410;
  const chartWidth = width - left - right;
  const chartHeight = chartBottom - top;

  const chartData = useMemo(
    () => [...candles].sort((a, b) => a.time - b.time).slice(-100),
    [candles]
  );

  const validPositions = positions.filter(
    (position) =>
      Number(position.entry_price) > 0 &&
      Number(position.liquidation_price) > 0
  );

  const values = [
    ...chartData.flatMap((candle) => [candle.high, candle.low]),
    ...validPositions.flatMap((position) => [
      Number(position.entry_price),
      Number(position.liquidation_price),
    ]),
    ...(currentPrice > 0 ? [currentPrice] : []),
  ].filter((value) => Number.isFinite(value) && value > 0);

  if (chartData.length === 0 || values.length === 0) {
    return (
      <div
        style={{
          height: 440,
          display: "grid",
          placeItems: "center",
          background: "#101722",
          color: "#A9B8CC",
        }}
      >
        Cargando gráfica del mercado...
      </div>
    );
  }

  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const padding = Math.max((rawMax - rawMin) * 0.08, rawMax * 0.0005);
  const minPrice = rawMin - padding;
  const maxPrice = rawMax + padding;
  const priceRange = maxPrice - minPrice || 1;

  const y = (price: number) =>
    top + ((maxPrice - price) / priceRange) * chartHeight;

  const candleStep = chartWidth / chartData.length;
  const candleWidth = Math.max(3, Math.min(9, candleStep * 0.65));

  const maxVolume = Math.max(
    ...chartData.map((candle) => candle.volume),
    1
  );

  const levels = Array.from({ length: 6 }, (_, index) => {
    return maxMaxPrice(maxPrice, minPrice, index);
  });

  function formatPrice(value: number) {
    return value.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  return (
    <div
      style={{
        width: "100%",
        background: "#101722",
        overflow: "hidden",
      }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{
          display: "block",
          width: "100%",
          height: "auto",
          minHeight: 310,
          background: "#101722",
        }}
      >
        {levels.map((value, index) => (
          <g key={`grid-${index}`}>
            <line
              x1={left}
              x2={width - right}
              y1={y(value)}
              y2={y(value)}
              stroke="#263344"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <text
              x={width - right + 8}
              y={y(value) + 4}
              fill="#A9B8CC"
              fontSize="12"
            >
              {formatPrice(value)}
            </text>
          </g>
        ))}

        {/* VELAS JAPONESAS */}
        {chartData.map((candle, index) => {
          const x = left + index * candleStep + candleStep / 2;
          const bullish = candle.close >= candle.open;
          const color = bullish ? "#00C087" : "#F05A67";
          const bodyTop = y(Math.max(candle.open, candle.close));
          const bodyBottom = y(Math.min(candle.open, candle.close));
          const bodyHeight = Math.max(1.5, bodyBottom - bodyTop);

          return (
            <g key={`${candle.time}-${index}`}>
              <line
                x1={x}
                x2={x}
                y1={y(candle.high)}
                y2={y(candle.low)}
                stroke={color}
                strokeWidth="1.5"
              />
              <rect
                x={x - candleWidth / 2}
                y={bodyTop}
                width={candleWidth}
                height={bodyHeight}
                fill={color}
                rx="0.5"
              />
            </g>
          );
        })}

        {/* VOLUMEN */}
        {chartData.map((candle, index) => {
          const x = left + index * candleStep + candleStep / 2;
          const barHeight =
            (candle.volume / maxVolume) * (volumeBottom - volumeTop);

          return (
            <rect
              key={`volume-${candle.time}`}
              x={x - candleWidth / 2}
              y={volumeBottom - barHeight}
              width={candleWidth}
              height={barHeight}
              fill={
                candle.close >= candle.open ? "#00C087" : "#F05A67"
              }
              opacity="0.7"
            />
          );
        })}

        <line
          x1={left}
          x2={width - right}
          y1={volumeTop - 8}
          y2={volumeTop - 8}
          stroke="#34445B"
          strokeWidth="1"
        />

        <text
          x={left}
          y={volumeTop - 15}
          fill="#A9B8CC"
          fontSize="11"
        >
          VOLUMEN
        </text>

        {/* PRECIO ACTUAL */}
        {currentPrice > minPrice && currentPrice < maxPrice && (
          <g>
            <line
              x1={left}
              x2={width - right}
              y1={y(currentPrice)}
              y2={y(currentPrice)}
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeDasharray="5 5"
              opacity="0.8"
            />
            <rect
              x={width - right + 3}
              y={y(currentPrice) - 11}
              width={right - 8}
              height="22"
              rx="4"
              fill="#64748B"
            />
            <text
              x={width - right + 8}
              y={y(currentPrice) + 4}
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="bold"
            >
              {formatPrice(currentPrice)}
            </text>
          </g>
        )}

        {/* LÍNEAS DE ENTRADA Y LIQUIDACIÓN */}
        {validPositions.map((position, index) => {
          const entry = Number(position.entry_price);
          const liquidation = Number(position.liquidation_price);

          const entryColor =
            position.side === "long" ? "#00D68F" : "#FF5964";

          return (
            <g key={`position-${position.id}`}>
              {/* ENTRADA */}
              {entry >= minPrice && entry <= maxPrice && (
                <>
                  <line
                    x1={left}
                    x2={width - right}
                    y1={y(entry)}
                    y2={y(entry)}
                    stroke={entryColor}
                    strokeWidth="2"
                    strokeDasharray="8 4"
                  />
                  <rect
                    x={width - right + 3}
                    y={y(entry) - 12}
                    width={right - 8}
                    height="24"
                    rx="4"
                    fill={entryColor}
                  />
                  <text
                    x={width - right + 7}
                    y={y(entry) - 1}
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {position.side.toUpperCase()} #{index + 1}
                  </text>
                  <text
                    x={width - right + 7}
                    y={y(entry) + 9}
                    fill="#FFFFFF"
                    fontSize="8"
                  >
                    {formatPrice(entry)}
                  </text>
                </>
              )}

              {/* LIQUIDACIÓN */}
              {liquidation >= minPrice &&
                liquidation <= maxPrice && (
                  <>
                    <line
                      x1={left}
                      x2={width - right}
                      y1={y(liquidation)}
                      y2={y(liquidation)}
                      stroke="#FFD43B"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                    <rect
                      x={width - right + 3}
                      y={y(liquidation) - 10}
                      width={right - 8}
                      height="20"
                      rx="4"
                      fill="#C99A13"
                    />
                    <text
                      x={width - right + 7}
                      y={y(liquidation) + 4}
                      fill="#FFFFFF"
                      fontSize="10"
                      fontWeight="bold"
                    >
                      LIQ. {formatPrice(liquidation)}
                    </text>
                  </>
                )}
            </g>
          );
        })}

        <text x={left} y={435} fill="#A9B8CC" fontSize="10">
          BTC/USDT · Velas de 1 minuto
        </text>
      </svg>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 15,
          padding: "12px 14px",
          color: "#D5DFEC",
          fontSize: 11,
          borderTop: "1px solid #263344",
        }}
      >
        <span style={{ color: "#00D68F" }}>━ LONG / ENTRADA</span>
        <span style={{ color: "#FF5964" }}>━ SHORT / ENTRADA</span>
        <span style={{ color: "#FFD43B" }}>━ LIQUIDACIÓN</span>
        <span style={{ color: "#FFFFFF" }}>┄ PRECIO ACTUAL</span>
      </div>
    </div>
  );
}

function maxMaxPrice(max: number, min: number, index: number) {
  return max - ((max - min) * index) / 5;
}

export default function TradingPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [price, setPrice] = useState(0);
  const [source, setSource] = useState("");
  const [balance, setBalance] = useState(0);
  const [positions, setPositions] = useState<Position[]>([]);
  const [candles, setCandles] = useState<Candle[]>([]);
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

  const loadCandles = useCallback(async () => {
    const response = await fetch("/api/trading/candles", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "No se pudieron obtener las velas.");
    }

    setCandles(data.candles || []);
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
      await Promise.all([loadPrice(), loadAccount(), loadCandles()]);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error actualizando Trading."
      );
    } finally {
      setLoading(false);
    }
  }, [loadPrice, loadAccount, loadCandles]);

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

        {/* GRÁFICA CON NIVELES DE OPERACIÓN */}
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

          <TradingChart
            candles={candles}
            positions={positions}
            currentPrice={price}
          />

          <div
            style={{
              padding: 10,
              color: "#A9B8CC",
              fontSize: 10,
              background: "#101722",
              textAlign: "center",
            }}
          >
            Velas de 1 minuto · Actualización automática.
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
                border:
                  side === "long"
                    ? "2px solid #00B879"
                    : `1px solid ${border}`,
                background:
                  side === "long"
                    ? "#087B53"
                    : isDark
                      ? "#26364A"
                      : "#EDF4FC",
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
                border:
                  side === "short"
                    ? "2px solid #FF6464"
                    : `1px solid ${border}`,
                background:
                  side === "short"
                    ? "#B83242"
                    : isDark
                      ? "#26364A"
                      : "#EDF4FC",
                color: side === "short" ? "#fff" : textColor,
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              SHORT ↓
            </button>
          </div>

          <label
            style={{
              display: "block",
              marginTop: 20,
              fontSize: 13,
              fontWeight: 800,
            }}
          >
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
                  border:
                    leverage === item
                      ? "2px solid #168AFF"
                      : `1px solid ${border}`,
                  background:
                    leverage === item
                      ? "#1268DC"
                      : isDark
                        ? "#26364A"
                        : "#EDF4FC",
                  color: leverage === item ? "#fff" : textColor,
                  fontWeight: 900,
                }}
              >
                {item}x
              </button>
            ))}
          </div>

          <label
            style={{
              display: "block",
              marginTop: 20,
              fontSize: 13,
              fontWeight: 800,
            }}
          >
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
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 10,
                      }}
                    >
                      <strong style={{ fontSize: 17 }}>
                        BTC/USDT · {position.side.toUpperCase()}
                      </strong>

                      <strong
                        style={{
                          color:
                            position.side === "long"
                              ? "#00B879"
                              : "#F05A67",
                        }}
                      >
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
                        <strong>
                          {shortMoney(Number(position.position_value))} SC
                        </strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Entrada</span>
                        <strong>${money(Number(position.entry_price))}</strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Liquidación</span>
                        <strong>
                          ${money(Number(position.liquidation_price))}
                        </strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Ganancia / Pérdida</span>
                        <strong
                          style={{
                            color: positive ? "#00B879" : "#F05A67",
                          }}
                        >
                          {positive ? "+" : ""}
                          {shortMoney(pnl)} SC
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
