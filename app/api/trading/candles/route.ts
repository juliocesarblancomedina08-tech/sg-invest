
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const INTERVALS: Record<string, number> = {
  "1m": 60,
  "5m": 300,
  "15m": 900,
  "1h": 3600,
  "4h": 14400,
  "1d": 86400,
};

export async function GET(request: NextRequest) {
  const requestedInterval =
    request.nextUrl.searchParams.get("interval") || "1m";

  const interval = Object.prototype.hasOwnProperty.call(
    INTERVALS,
    requestedInterval
  )
    ? requestedInterval
    : "1m";

  const granularity = INTERVALS[interval];

  try {
    const response = await fetch(
      `https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=${interval}&limit=100`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      throw new Error("Binance no disponible");
    }

    const data = await response.json();

    const candles = data.map((c: unknown[]) => ({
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
        `https://api.exchange.coinbase.com/products/BTC-USDT/candles?granularity=${granularity}`,
        {
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        }
      );

      if (!response.ok) {
        throw new Error("Coinbase no disponible");
      }

      const data = await response.json();

      const candles = data
        .reverse()
        .slice(-100)
        .map((c: number[]) => ({
          time: Number(c[0]) * 1000,
          low: Number(c[1]),
          high: Number(c[2]),
          open: Number(c[3]),
          close: Number(c[4]),
          volume: Number(c[5]),
        }));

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
