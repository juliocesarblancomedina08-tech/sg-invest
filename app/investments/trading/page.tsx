
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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

type OrientationWithLock = ScreenOrientation & {
  lock?: (orientation: "landscape") => Promise<void>;
  unlock?: () => void;
};

const LEVERAGES = [1, 2, 5, 10, 20, 50, 100];

const TIMEFRAMES = [
  { label: "1m", value: "1m" },
  { label: "5m", value: "5m" },
  { label: "15m", value: "15m" },
  { label: "30m", value: "30m" },
  { label: "1H", value: "1h" },
  { label: "4H", value: "4h" },
];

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

  const [chartReady, setChartReady] = useState(false);
  const [chartError, setChartError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;

    async function initializeChart() {
      if (!containerRef.current) return;

      try {
        const library = await import("lightweight-charts");

        if (cancelled || !containerRef.current) return;

        const chart = library.createChart(containerRef.current, {
          width: containerRef.current.clientWidth,
          height: fullscreen
            ? Math.max(window.innerHeight - 145, 250)
            : 390,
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

        resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0];

          if (!entry || !chartRef.current) return;

          chartRef.current.applyOptions({
            width: Math.max(
              300,
              Math.floor(entry.contentRect.width)
            ),
          });
        });

        resizeObserver.observe(containerRef.current);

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

      if (chartRef.current) {
        chartRef.current.remove();
      }

      chartRef.current = null;
      candleSeriesRef.current = null;
      volumeSeriesRef.current = null;
      emaSeriesRef.current = null;
      priceLinesRef.current = [];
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

    chartRef.current?.timeScale().fitContent();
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
            {timeframe} · Velas japonesas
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
          ref={containerRef}
          style={{
            width: "100%",
            minHeight: fullscreen ? 250 : 390,
            touchAction: "pan-y",
          }}
        />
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
  const [showEMA, setShowEMA] = useState(false);

  const [leverage, setLeverage] = useState(10);
  const [margin, setMargin] = useState("0");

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
      throw new Error(
        "Tu sesión ha expirado. Inicia sesión nuevamente."
      );
    }

    return data.session.access_token;
  }, []);

  const loadPrice = useCallback(async () => {
    const response = await fetch("/api/trading/price", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || "No se pudo obtener BTC/USDT."
      );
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
      throw new Error(
        data.error || "No se pudieron obtener las velas."
      );
    }

    setCandles(data.candles || []);
  }, [timeframe]);

  const loadAccount = useCallback(async () => {
    const token = await getToken();

    const [walletResult, positionsResponse] =
      await Promise.all([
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
      throw new Error(
        "No se pudo consultar la billetera trading."
      );
    }

    if (!positionsResponse.ok) {
      throw new Error(
        "No se pudieron consultar las posiciones."
      );
    }

    const positionsData = await positionsResponse.json();

    if (!positionsData.success) {
      throw new Error(
        positionsData.error ||
          "Error cargando las posiciones."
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
    if (!message) return;

    const timeout = window.setTimeout(() => {
      setMessage("");
    }, 3500);

    return () => window.clearTimeout(timeout);
  }, [message]);

  const marginNumber = Number(margin);

  const maxMargin =
    balance > 0
      ? balance / (1 + leverage * 0.003)
      : 0;

  const validMargin =
    Number.isFinite(marginNumber) &&
    marginNumber > 0 &&
    marginNumber <= maxMargin;

  const positionValue = validMargin
    ? marginNumber * leverage
    : 0;

  const openingFee = positionValue * 0.003;
  const totalRequired = marginNumber + openingFee;

  const estimatedLiquidation = useMemo(() => {
    if (!price) return 0;

    return price * (1 - 0.995 / leverage);
  }, [price, leverage]);

  function estimatedShortLiquidation() {
    if (!price) return 0;
    return price * (1 + 0.995 / leverage);
  }

  function unrealizedPnl(position: Position) {
    if (!price) return 0;

    return position.side === "long"
      ? (price - Number(position.entry_price)) *
          Number(position.quantity)
      : (Number(position.entry_price) - price) *
          Number(position.quantity);
  }

  async function openPosition(
    tradeSide: "long" | "short"
  ) {
    if (opening) return;

    setError("");
    setMessage("");

    if (!validMargin) {
      setError(
        "Desliza la barra para seleccionar una cantidad válida."
      );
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
          side: tradeSide,
          leverage,
          margin: marginNumber,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "No se pudo abrir la posición."
        );
      }

      setMargin("0");
      setMessage(
        `Operación ${tradeSide.toUpperCase()} abierta correctamente.`
      );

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
        throw new Error(
          data.error || "No se pudo cerrar la posición."
        );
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

  const toggleFullscreen = useCallback(async () => {
    const orientation =
      screen.orientation as OrientationWithLock;

    if (!fullscreen) {
      setFullscreen(true);

      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        }

        if (typeof orientation.lock === "function") {
          await orientation.lock("landscape");
        }
      } catch {
        // El navegador puede no permitir pantalla completa
        // u orientación horizontal.
      }
    } else {
      setFullscreen(false);

      try {
        orientation.unlock?.();
      } catch {
        // Orientación no compatible.
      }

      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // El navegador puede gestionar la salida.
        }
      }
    }
  }, [fullscreen]);

  useEffect(() => {
    if (!fullscreen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setFullscreen(false);

        try {
          (screen.orientation as OrientationWithLock).unlock?.();
        } catch {
          // Sin bloqueo de orientación.
        }

        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [fullscreen]);

  const chart = (
    <TradingChart
      candles={candles}
      positions={positions}
      currentPrice={price}
      timeframe={timeframe}
      fullscreen={fullscreen}
      onToggleFullscreen={toggleFullscreen}
      showEMA={showEMA}
      onToggleEMA={() => setShowEMA((value) => !value)}
    />
  );

  const canOpen =
    !opening &&
    !loading &&
    validMargin &&
    totalRequired <= balance &&
    price > 0;

  const leverageSelector = (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 5,
        flex: "0 0 auto",
        padding: "0 9px",
        borderRadius: 9,
        background: "#26364A",
        border: "1px solid #40516A",
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: 800,
      }}
    >
      <span>APAL.</span>
      <select
        value={leverage}
        onChange={(event) => {
          setLeverage(Number(event.target.value));
          setMargin("0");
        }}
        disabled={opening}
        aria-label="Seleccionar apalancamiento"
        style={{
          width: 58,
          padding: "9px 2px",
          border: "none",
          outline: "none",
          background: "transparent",
          color: "#FFFFFF",
          fontWeight: 900,
          fontSize: 13,
        }}
      >
        {LEVERAGES.map((item) => (
          <option
            key={item}
            value={item}
            style={{
              background: "#1B283A",
              color: "#FFFFFF",
            }}
          >
            {item}x
          </option>
        ))}
      </select>
      <span>⌄</span>
    </label>
  );

  const timeframeSelector = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 8px 12px",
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
            minWidth: 43,
            padding: "9px 10px",
            borderRadius: 9,
            border: "none",
            background:
              timeframe === item.value
                ? "#1268DC"
                : "#1B283A",
            color: "#FFFFFF",
            fontWeight: 800,
            fontSize: 11,
          }}
        >
          {item.label}
        </button>
      ))}

      {leverageSelector}
    </div>
  );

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
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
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
            <strong>BTC/USDT · TradingView</strong>

            <div style={{ textAlign: "right" }}>
              <div style={{ color: "#26C98B", fontSize: 11 }}>
                ● MERCADO
              </div>

              <div style={{ fontSize: 15, fontWeight: 800 }}>
                {price > 0
                  ? `$${money(price)}`
                  : "Cargando..."}
              </div>

              <div style={{ fontSize: 10, color: "#A9B8CC" }}>
                {source}
              </div>
            </div>
          </div>

          {timeframeSelector}

          {chart}
        </section>

        {fullscreen && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              background: "#0B111A",
              overflow: "auto",
              padding: "8px 5px 15px",
              color: "#FFFFFF",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "7px 10px",
              }}
            >
              <strong>BTC/USDT · PRO CHART</strong>

              <button
                type="button"
                onClick={toggleFullscreen}
                style={{
                  padding: "9px 13px",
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

            {timeframeSelector}

            {chart}
          </div>
        )}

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
            Abrir operación
          </h2>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginBottom: 12,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 800 }}>
              Margen de la operación
            </span>

            <strong
              style={{
                color: "#168AFF",
                fontSize: 14,
              }}
            >
              Apalancamiento {leverage}x
            </strong>
          </div>

          <div
            style={{
              padding: 17,
              borderRadius: 15,
              background: isDark ? "#142135" : "#F0F6FF",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
                marginBottom: 18,
              }}
            >
                <span style={{ color: muted, fontSize: 12 }}>
                  Cantidad seleccionada
                </span>

                <strong
                  style={{
                    fontSize: 22,
                    color: "#168AFF",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {shortMoney(marginNumber || 0)} SC
                </strong>
            </div>

            <input
              type="range"
              min="0"
              max={maxMargin > 0 ? maxMargin : 1}
              step="any"
              value={Math.min(
                Math.max(0, marginNumber || 0),
                maxMargin
              )}
              onChange={(event) =>
                setMargin(event.target.value)
              }
              disabled={balance <= 0 || opening}
              style={{
                width: "100%",
                accentColor: "#168AFF",
                cursor: "pointer",
                height: 14,
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 12,
                color: muted,
                fontSize: 11,
              }}
            >
              <span>0 SC</span>
              <span>
                Máximo: {shortMoney(maxMargin)} SC
              </span>
            </div>
          </div>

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
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Precio BTC/USDT</span>
              <strong>${money(price)}</strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Valor de posición</span>
              <strong>{shortMoney(positionValue)} SC</strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Comisión apertura (0.30%)</span>
              <strong>{shortMoney(openingFee)} SC</strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Total necesario</span>
              <strong>{shortMoney(totalRequired)} SC</strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <span>Liquidación estimada LONG</span>
              <strong>
                {estimatedLiquidation
                  ? `$${money(estimatedLiquidation)}`
                  : "—"}
              </strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <span>Liquidación estimada SHORT</span>
              <strong>
                {price
                  ? `$${money(estimatedShortLiquidation())}`
                  : "—"}
              </strong>
            </div>
          </div>

          <div
            style={{
              marginTop: 13,
              color: muted,
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Selecciona el margen con la barra y el apalancamiento
            junto a las temporalidades del gráfico. Después pulsa
            LONG o SHORT para abrir la operación.
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              marginTop: 20,
            }}
          >
            <button
              type="button"
              disabled={!canOpen}
              onClick={() => openPosition("long")}
              style={{
                padding: 17,
                borderRadius: 13,
                border: "2px solid #00D68F",
                background: "#087B53",
                color: "#FFFFFF",
                fontSize: 17,
                fontWeight: 900,
                opacity: canOpen ? 1 : 0.5,
              }}
            >
              {opening ? "ABRIENDO..." : "LONG ↑"}
            </button>

            <button
              type="button"
              disabled={!canOpen}
              onClick={() => openPosition("short")}
              style={{
                padding: 17,
                borderRadius: 13,
                border: "2px solid #FF7474",
                background: "#B83242",
                color: "#FFFFFF",
                fontSize: 17,
                fontWeight: 900,
                opacity: canOpen ? 1 : 0.5,
              }}
            >
              {opening ? "ABRIENDO..." : "SHORT ↓"}
            </button>
          </div>
        </section>

        {error && (
          <div
            role="alert"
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
            role="status"
            style={{
              position: "fixed",
              top: 20,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 10000,
              width: "calc(100% - 40px)",
              maxWidth: 380,
              boxSizing: "border-box",
              padding: 20,
              borderRadius: 16,
              background: "#123D30",
              border: "1px solid #00D68F",
              color: "#FFFFFF",
              textAlign: "center",
              boxShadow: "0 8px 30px rgba(0,0,0,0.4)",
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>
              ✅
            </div>

            <strong style={{ fontSize: 17 }}>
              {message}
            </strong>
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

                    <div
                      style={{
                        marginTop: 15,
                        fontSize: 13,
                        lineHeight: 2,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span style={{ color: muted }}>Margen</span>
                        <strong>
                          {shortMoney(Number(position.margin))} SC
                        </strong>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span style={{ color: muted }}>
                          Valor posición
                        </span>
                        <strong>
                          {shortMoney(
                            Number(position.position_value)
                          )} SC
                        </strong>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span style={{ color: muted }}>Entrada</span>
                        <strong>
                          ${money(Number(position.entry_price))}
                        </strong>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span style={{ color: muted }}>
                          Liquidación
                        </span>
                        <strong style={{ color: "#D6A928" }}>
                          ${money(Number(position.liquidation_price))}
                        </strong>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span style={{ color: muted }}>
                          Ganancia / Pérdida
                        </span>
                        <strong
                          style={{
                            color: positive
                              ? "#00B879"
                              : "#F05A67",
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
                        opacity:
                          closingId === position.id ? 0.5 : 1,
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

          <Link
            href="/investments/trading/history"
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              boxSizing: "border-box",
              marginTop: 18,
              padding: 16,
              borderRadius: 13,
              background: "#1268DC",
              color: "#FFFFFF",
              textDecoration: "none",
              fontWeight: 900,
              fontSize: 14,
              border: "1px solid #398BFA",
            }}
          >
            HISTORIAL DE POSICIONES →
          </Link>
        </section>
      </div>
    </main>
  );
}
