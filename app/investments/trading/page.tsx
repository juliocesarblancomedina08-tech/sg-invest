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
