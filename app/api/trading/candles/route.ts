import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const INTERVALS = {
  "1m": { binance: "1m", coinbase: 60 },
  "5m": { binance: "5m", coinbase: 300 },
  "15m": { binance: "15m", coinbase: 900 },
  "30m": { binance: "30m", coinbase: 3600 },
  "1h": { binance: "1h", coinbase: 3600 },
  "4h": { binance: "4h", coinbase: 3600 },
} as const;

type Interval = keyof typeof INTERVALS;

type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

function aggregateFourHourCandles(candles: Candle[]): Candle[] {
  const groups = new Map<number, Candle[]>();

  for (const candle of candles) {
    const fourHourTime =
      Math.floor(candle.time / 14_400_000) * 14_400_000;

    const group = groups.get(fourHourTime) ?? [];
    group.push(candle);
    groups.set(fourHourTime, group);
  }

  return Array.from(groups.entries())
    .map(([time, group]) => {
      const ordered = group.sort((a, b) => a.time - b.time);

      return {
        time,
        open: ordered[0].open,
        high: Math.max(...ordered.map((c) => c.high)),
        low: Math.min(...ordered.map((c) => c.low)),
        close: ordered[ordered.length - 1].close,
        volume: ordered.reduce((sum, c) => sum + c.volume, 0),
      };
    })
    .sort((a, b) => a.time - b.time);
}

export async function GET(request: NextRequest) {
  const requestedInterval =
    request.nextUrl.searchParams.get("interval") || "1m";

  if (!(requestedInterval in INTERVALS)) {
    return NextResponse.json(
      { success: false, error: "Intervalo no válido." },
      { status: 400 }
    );
  }

  const interval = requestedInterval as Interval;
  const config = INTERVALS[interval];

  try {
    const response = await fetch(
      `https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=${config.binance}&limit=200`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      throw new Error("Binance no disponible");
    }

    const data = await response.json();

    const candles: Candle[] = data.map((c: unknown[]) => ({
      time: Number(c[0]),
      open: Number(c[1]),
      high: Number(c[2]),
      low: Number(c[3]),
      close: Number(c[4]),
      volume: Number(c[5]),
    }));

    return NextResponse.json({
      success: true,
      source: "Binance",
      interval,
      candles,
    });
  } catch {
    try {
      const response = await fetch(
        `https://api.exchange.coinbase.com/products/BTC-USDT/candles?granularity=${config.coinbase}`,
        {
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        }
      );

      if (!response.ok) {
        throw new Error("Coinbase no disponible");
      }

      const data = await response.json();

      let candles: Candle[] = data.reverse().map((c: number[]) => ({
        time: c[0] * 1000,
        low: c[1],
        high: c[2],
        open: c[3],
        close: c[4],
        volume: c[5],
      }));

      if (interval === "4h") {
        candles = aggregateFourHourCandles(candles);
      }

      return NextResponse.json({
        success: true,
        source: "Coinbase",
        interval,
        candles,
      });
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "No se pudieron obtener las velas del mercado.",
        },
        { status: 503 }
      );
    }
  }
}
