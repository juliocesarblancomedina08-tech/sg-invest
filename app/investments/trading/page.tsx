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

type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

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
  timeframe,
  fullscreen,
  onToggleFullscreen,
  showEMA,
  onToggleEMA,
}: {
  candles: Candle[];
  positions: Position[];
  currentPrice: number;
  timeframe: string;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  showEMA: boolean;
  onToggleEMA: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const candleSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<any>(null);
  const emaSeriesRef = useRef<any>(null);
  const priceLinesRef = useRef<any[]>([]);
  const visibleRangeRef = useRef(false);
  const updateMarkersRef = useRef<() => void>(() => {});

  const [chartReady, setChartReady] = useState(false);
  const [chartError, setChartError] = useState("");
  const [liquidationMarkers, setLiquidationMarkers] = useState<
    { id: string; price: number; y: number; edge: "top" | "bottom" }[]
  >([]);

  useEffect(() => {
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    let chart: any = null;
    let rangeListener: (() => void) | null = null;

    async function initializeChart() {
      if (!containerRef.current) return;

      try {
        const library = await import("lightweight-charts");

        if (cancelled || !containerRef.current) return;

        const height = fullscreen
          ? Math.max(window.innerHeight - 145, 250)
          : 390;

        chart = library.createChart(containerRef.current, {
          width: containerRef.current.clientWidth,
          height,
          layout: {
            background: { color: "#0B111A" },
            textColor: "#A9B8CC",
            fontFamily: "Arial, sans-serif",
          },
          grid: {
            vertLines: { color: "#1B283A" },
            horzLines: { color: "#1B283A" },
          },
          crosshair: {
            mode: library.CrosshairMode.Normal,
          },
          rightPriceScale: {
            borderColor: "#34445B",
            scaleMargins: {
              top: 0.08,
              bottom: 0.25,
            },
          },
          timeScale: {
            borderColor: "#34445B",
            timeVisible: true,
            secondsVisible: false,
            rightOffset: 8,
            barSpacing: 7,
          },
          handleScroll: {
            mouseWheel: true,
            pressedMouseMove: true,
            horzTouchDrag: true,
            vertTouchDrag: false,
          },
          handleScale: {
            axisPressedMouseMove: true,
            mouseWheel: true,
            pinch: true,
          },
        });

        const candleSeries = chart.addSeries(
          library.CandlestickSeries,
          {
            upColor: "#00C087",
            downColor: "#F05A67",
            borderUpColor: "#00C087",
            borderDownColor: "#F05A67",
            wickUpColor: "#00C087",
            wickDownColor: "#F05A67",
            priceLineVisible: true,
            lastValueVisible: true,
          }
        );

        const volumeSeries = chart.addSeries(
          library.HistogramSeries,
          {
            priceFormat: { type: "volume" },
            priceScaleId: "",
            lastValueVisible: false,
            priceLineVisible: false,
          }
        );

        volumeSeries.priceScale().applyOptions({
          scaleMargins: {
            top: 0.82,
            bottom: 0,
          },
        });

        const emaSeries = chart.addSeries(
          library.LineSeries,
          {
            color: "#F5C451",
            lineWidth: 2,
            priceLineVisible: false,
            lastValueVisible: false,
            crosshairMarkerVisible: false,
          }
        );

        chartRef.current = chart;
        candleSeriesRef.current = candleSeries;
        volumeSeriesRef.current = volumeSeries;
        emaSeriesRef.current = emaSeries;

        const updateMarkers = () => {
          if (!chartRef.current || !candleSeriesRef.current) return;

          const chartHeight =
            containerRef.current?.clientHeight || height;

          const markers = positions
            .map((position) => {
              const liquidation = Number(position.liquidation_price);

              if (!Number.isFinite(liquidation) || liquidation <= 0) {
                return null;
              }

              const coordinate =
                candleSeriesRef.current.priceToCoordinate(liquidation);

              if (coordinate === null || !Number.isFinite(coordinate)) {
                return {
                  id: position.id,
                  price: liquidation,
                  y: position.side === "long" ? chartHeight - 25 : 5,
                  edge: position.side === "long" ? "bottom" as const : "top" as const,
                };
              }

              if (coordinate < 0) {
                return {
                  id: position.id,
                  price: liquidation,
                  y: 5,
                  edge: "top" as const,
                };
              }

              if (coordinate > chartHeight) {
                return {
                  id: position.id,
                  price: liquidation,
                  y: chartHeight - 25,
                  edge: "bottom" as const,
                };
              }

              return null;
            })
            .filter(Boolean) as {
              id: string;
              price: number;
              y: number;
              edge: "top" | "bottom";
            }[];

          setLiquidationMarkers(markers);
        };

        updateMarkersRef.current = updateMarkers;

        rangeListener = updateMarkers;

        chart.timeScale().subscribeVisibleLogicalRangeChange(
          rangeListener
        );

        resizeObserver = new ResizeObserver(() => {
          if (!containerRef.current || !chartRef.current) return;

          chartRef.current.applyOptions({
            width: Math.max(
              300,
              Math.floor(containerRef.current.clientWidth)
            ),
          });

          requestAnimationFrame(updateMarkers);
        });

        resizeObserver.observe(containerRef.current);

        const handleScaleChange = () => {
          requestAnimationFrame(updateMarkers);
        };

        containerRef.current.addEventListener(
          "wheel",
          handleScaleChange,
          { passive: true }
        );

        containerRef.current.addEventListener(
          "pointerup",
          handleScaleChange
        );

        containerRef.current.addEventListener(
          "touchend",
          handleScaleChange
        );

        (chart as any).__handleScaleChange = handleScaleChange;

        setChartError("");
        setChartReady(true);
      } catch {
        setChartError(
          "No se pudo iniciar el gráfico. Recarga la página."
        );
      }
    }

    initializeChart();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();

      if (chart && rangeListener) {
        chart.timeScale().unsubscribeVisibleLogicalRangeChange(
          rangeListener
        );
      }

      const handleScaleChange = chart?.__handleScaleChange;

      if (handleScaleChange && containerRef.current) {
        containerRef.current.removeEventListener(
          "wheel",
          handleScaleChange
        );
        containerRef.current.removeEventListener(
          "pointerup",
          handleScaleChange
        );
        containerRef.current.removeEventListener(
          "touchend",
          handleScaleChange
        );
      }

      if (chart) {
        chart.remove();
      }

      chartRef.current = null;
      candleSeriesRef.current = null;
      volumeSeriesRef.current = null;
      emaSeriesRef.current = null;
      priceLinesRef.current = [];
      visibleRangeRef.current = false;
      updateMarkersRef.current = () => {};
      setLiquidationMarkers([]);
      setChartReady(false);
    };
  }, [fullscreen]);

  const chartData = useMemo(() => {
    return [...candles]
      .filter(
        (c) =>
          Number.isFinite(c.time) &&
          Number.isFinite(c.open) &&
          Number.isFinite(c.high) &&
          Number.isFinite(c.low) &&
          Number.isFinite(c.close)
      )
      .sort((a, b) => a.time - b.time);
  }, [candles]);

  useEffect(() => {
    if (!chartReady || !candleSeriesRef.current) return;

    const candleData = chartData.map((c) => ({
      time: Math.floor(c.time / 1000) as any,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    const volumeData = chartData.map((c) => ({
      time: Math.floor(c.time / 1000) as any,
      value: c.volume,
      color:
        c.close >= c.open
          ? "rgba(0,192,135,0.45)"
          : "rgba(240,90,103,0.45)",
    }));

    candleSeriesRef.current.setData(candleData);
    volumeSeriesRef.current?.setData(volumeData);

    let previousEma = 0;
    const period = 20;
    const multiplier = 2 / (period + 1);

    const emaData = chartData.map((c, index) => {
      previousEma =
        index === 0
          ? c.close
          : c.close * multiplier +
            previousEma * (1 - multiplier);

      return {
        time: Math.floor(c.time / 1000) as any,
        value: previousEma,
      };
    });

    if (showEMA) {
      emaSeriesRef.current?.setData(emaData);
    } else {
      emaSeriesRef.current?.setData([]);
    }

    if (chartData.length > 0 && !visibleRangeRef.current) {
      chartRef.current?.timeScale().fitContent();
      visibleRangeRef.current = true;
    }

    requestAnimationFrame(() => {
      updateMarkersRef.current();
    });
  }, [chartData, chartReady, showEMA]);

  useEffect(() => {
    if (!chartReady || !candleSeriesRef.current) return;

    for (const item of priceLinesRef.current) {
      try {
        candleSeriesRef.current.removePriceLine(item);
      } catch {
        // Línea ya eliminada.
      }
    }

    priceLinesRef.current = [];

    for (const position of positions) {
      const entry = Number(position.entry_price);
      const liquidation = Number(position.liquidation_price);

      if (entry > 0) {
        const entryLine =
          candleSeriesRef.current.createPriceLine({
            price: entry,
            color:
              position.side === "long"
                ? "#00D68F"
                : "#FF5964",
            lineWidth: 2,
            lineStyle: 2,
            axisLabelVisible: true,
            title: `${position.side.toUpperCase()} ENTRADA`,
          });

        priceLinesRef.current.push(entryLine);
      }

      if (liquidation > 0) {
        const liquidationLine =
          candleSeriesRef.current.createPriceLine({
            price: liquidation,
            color: "#FFD43B",
            lineWidth: 2,
            lineStyle: 2,
            axisLabelVisible: true,
            title: "LIQUIDACIÓN",
          });

        priceLinesRef.current.push(liquidationLine);
      }
    }

    if (currentPrice > 0) {
      const currentLine =
        candleSeriesRef.current.createPriceLine({
          price: currentPrice,
          color: "#FFFFFF",
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: "PRECIO",
        });

      priceLinesRef.current.push(currentLine);
    }

    requestAnimationFrame(() => {
      updateMarkersRef.current();
    });
  }, [positions, currentPrice, chartReady]);

  return (
    <div style={{ background: "#0B111A", color: "#FFFFFF" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 8,
          padding: "10px 12px",
        }}
      >
        <div>
          <strong style={{ fontSize: 14 }}>BTC/USDT</strong>
          <div style={{ color: "#A9B8CC", fontSize: 10 }}>
            {timeframe} · Velas japonesas · Mark Price
          </div>
        </div>

        <div style={{ display: "flex", gap: 7 }}>
          <button
            type="button"
            onClick={onToggleEMA}
            style={{
              padding: "8px 11px",
              borderRadius: 8,
              border: "1px solid #40516A",
              background: showEMA ? "#705A19" : "#1B283A",
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: 11,
            }}
          >
            EMA 20 {showEMA ? "ON" : "OFF"}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            style={{
              padding: "8px 11px",
              borderRadius: 8,
              border: "1px solid #40516A",
              background: "#1B283A",
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: 11,
            }}
          >
            {fullscreen ? "Salir ⤢" : "⛶ Expandir"}
          </button>
        </div>
      </div>

      {chartError ? (
        <div
          style={{
            minHeight: 300,
            display: "grid",
            placeItems: "center",
            color: "#F05A67",
            padding: 20,
          }}
        >
          {chartError}
        </div>
      ) : (
        <div
          style={{
            position: "relative",
            width: "100%",
            height: fullscreen
              ? "calc(100dvh - 145px)"
              : 390,
            minHeight: fullscreen ? 250 : 390,
            touchAction: "pan-y",
          }}
        >
          <div
            ref={containerRef}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
            }}
          />

          {liquidationMarkers.map((marker) => (
            <div
              key={marker.id}
              style={{
                position: "absolute",
                zIndex: 10,
                left: 8,
                right: 65,
                top: marker.y,
                height: 0,
                borderTop: "2px dashed #FFD43B",
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  [marker.edge]: 0,
                  left: 0,
                  transform:
                    marker.edge === "top"
                      ? "translateY(0)"
                      : "translateY(-100%)",
                  padding: "5px 9px",
                  borderRadius: 6,
                  background: "#FFD43B",
                  color: "#171717",
                  fontSize: 10,
                  fontWeight: 900,
                  whiteSpace: "nowrap",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
                }}
              >
                LIQUIDACIÓN · ${money(marker.price)}
              </span>
            </div>
          ))}
        </div>
      )}

      {!chartReady && !chartError && (
        <div
          style={{
            padding: 20,
            textAlign: "center",
            color: "#A9B8CC",
          }}
        >
          Cargando gráfico profesional...
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 13,
          justifyContent: "center",
          padding: "12px 8px",
          borderTop: "1px solid #263344",
          fontSize: 10,
          color: "#D5DFEC",
        }}
      >
        <span style={{ color: "#00D68F" }}>━ LONG</span>
        <span style={{ color: "#FF5964" }}>━ SHORT</span>
        <span style={{ color: "#FFD43B" }}>━ LIQUIDACIÓN</span>
        <span style={{ color: "#FFFFFF" }}>━ PRECIO ACTUAL</span>
        <span style={{ color: "#F5C451" }}>━ EMA 20</span>
      </div>
    </div>
  );
}

const LEVERAGES = [1, 2, 5, 10, 20, 50, 100];

const TIMEFRAMES = [
  { label: "1m", value: "1m" },
  { label: "5m", value: "5m" },
  { label: "15m", value: "15m" },
  { label: "1H", value: "1h" },
  { label: "4H", value: "4h" },
  { label: "1D", value: "1d" },
];

export default function TradingPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [price, setPrice] = useState(0);
  const [source, setSource] = useState("");
  const [balance, setBalance] = useState(0);
  const [positions, setPositions] = useState<Position[]>([]);
  const [candles, setCandles] = useState<Candle[]>([]);

  const [timeframe, setTimeframe] = useState("1m");
  const [fullscreen, setFullscreen] = useState(false);
  const [showEMA, setShowEMA] = useState(true);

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
    const response = await fetch(
      `/api/trading/candles?interval=${timeframe}`,
      { cache: "no-store" }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "No se pudieron obtener las velas.");
    }

    setCandles(data.candles || []);
  }, [timeframe]);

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
      await Promise.all([
        loadPrice(),
        loadAccount(),
        loadCandles(),
      ]);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error actualizando Trading."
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

  useEffect(() => {
    if (!fullscreen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setFullscreen(false);
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [fullscreen]);

  const marginNumber = Number(margin);

  const validMargin =
    Number.isFinite(marginNumber) &&
    marginNumber > 0 &&
    marginNumber <= balance;

  const positionValue = validMargin
    ? marginNumber * leverage
    : 0;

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
        err instanceof Error
          ? err.message
          : "Error abriendo posición."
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
        err instanceof Error
          ? err.message
          : "Error cerrando posición."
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
      <div style={{ maxWidth: 850, margin: "0 auto" }}>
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
        </header>

        <section
          style={{
            overflow: "hidden",
            borderRadius: 17,
            background: "#0B111A",
            border: `1px solid ${border}`,
            marginBottom: 15,
          }}
        >
          <div
            style={{
              padding: "14px 15px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              background: "#0B111A",
              color: "#FFFFFF",
            }}
          >
            <strong>BTC/USDT · Gráfico en vivo</strong>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "#26C98B", fontSize: 11 }}>
                ● MERCADO
              </div>
              <div style={{ fontSize: 13, fontWeight: 800 }}>
                {price > 0 ? `$${money(price)}` : "Cargando..."}
              </div>
              <div style={{ fontSize: 10, color: "#A9B8CC" }}>
                {source}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 7,
              padding: "5px 10px 12px",
              overflowX: "auto",
              background: "#0B111A",
            }}
          >
            {TIMEFRAMES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setTimeframe(item.value)}
                style={{
                  flex: "0 0 auto",
                  minWidth: 48,
                  padding: "8px 12px",
                  borderRadius: 9,
                  border: "none",
                  background:
                    timeframe === item.value
                      ? "#1268DC"
                      : "#1B283A",
                  color: "#FFFFFF",
                  fontWeight: 800,
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <TradingChart
            candles={candles}
            positions={positions}
            currentPrice={price}
            timeframe={timeframe}
            fullscreen={fullscreen}
            onToggleFullscreen={() => setFullscreen(!fullscreen)}
            showEMA={showEMA}
            onToggleEMA={() => setShowEMA(!showEMA)}
          />
        </section>

        {fullscreen && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              background: "#0B111A",
              overflowY: "auto",
              padding: "12px 5px 25px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 10px 14px",
                color: "#FFFFFF",
              }}
            >
              <strong>BTC/USDT · Gráfica completa</strong>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                style={{
                  padding: "10px 14px",
                  border: "1px solid #40516A",
                  borderRadius: 9,
                  background: "#1B283A",
                  color: "#FFFFFF",
                  fontWeight: 800,
                }}
              >
                ✕ Cerrar
              </button>
            </div>

            <div
              style={{
                display: "flex",
                gap: 7,
                padding: "4px 8px 12px",
                overflowX: "auto",
              }}
            >
              {TIMEFRAMES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTimeframe(item.value)}
                  style={{
                    flex: "0 0 auto",
                    padding: "9px 14px",
                    borderRadius: 9,
                    border: "none",
                    background:
                      timeframe === item.value
                        ? "#1268DC"
                        : "#1B283A",
                    color: "#FFFFFF",
                    fontWeight: 800,
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <TradingChart
              candles={candles}
              positions={positions}
              currentPrice={price}
              timeframe={timeframe}
              fullscreen={true}
              onToggleFullscreen={() => setFullscreen(false)}
              showEMA={showEMA}
              onToggleEMA={() => setShowEMA(!showEMA)}
            />
          </div>
        )}

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            marginBottom: 15,
          }}
        >
          <button
            type="button"
            onClick={() => setSide("long")}
            style={{
              padding: 17,
              borderRadius: 13,
              border:
                side === "long"
                  ? "2px solid #00D68F"
                  : "1px solid #087B53",
              background: "#087B53",
              color: "#FFFFFF",
              fontSize: 17,
              fontWeight: 900,
              opacity: side === "long" ? 1 : 0.72,
            }}
          >
            LONG ↑
          </button>

          <button
            type="button"
            onClick={() => setSide("short")}
            style={{
              padding: 17,
              borderRadius: 13,
              border:
                side === "short"
                  ? "2px solid #FF7474"
                  : "1px solid #B83242",
              background: "#B83242",
              color: "#FFFFFF",
              fontSize: 17,
              fontWeight: 900,
              opacity: side === "short" ? 1 : 0.72,
            }}
          >
            SHORT ↓
          </button>
        </section>

        <section
          style={{
            padding: 19,
            borderRadius: 20,
            background: panel,
            border: `1px solid ${border}`,
            marginBottom: 18,
          }}
        >
          <div style={{ color: muted, fontSize: 12 }}>
            BILLETERA TRADING
          </div>
          <div style={{ fontSize: 25, fontWeight: 900, marginTop: 6 }}>
            {shortMoney(balance)} SC
          </div>
          <div style={{ color: muted, fontSize: 11 }}>
            Saldo disponible para operar.
          </div>
        </section>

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
            Abrir posición {side.toUpperCase()}
          </h2>

          <label style={{ display: "block", fontSize: 13, fontWeight: 800 }}>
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
              <span>Precio BTC/USDT</span>
              <strong>${money(price)}</strong>
            </div>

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
                        <strong>{shortMoney(Number(position.position_value))} SC</strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Entrada</span>
                        <strong>${money(Number(position.entry_price))}</strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Liquidación</span>
                        <strong style={{ color: "#D6A928" }}>
                          ${money(Number(position.liquidation_price))}
                        </strong>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: muted }}>Ganancia / Pérdida</span>
                        <strong style={{ color: positive ? "#00B879" : "#F05A67" }}>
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
      </div>
    </main>
  );
}
