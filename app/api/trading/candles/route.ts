
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const response = await fetch(
      "https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1m&limit=100",
      {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      throw new Error("Binance no disponible");
    }

    const candles = await response.json();

    return NextResponse.json({
      success: true,
      source: "Binance",
      candles: candles.map((c: unknown[]) => ({
        time: Number(c[0]),
        open: Number(c[1]),
        high: Number(c[2]),
        low: Number(c[3]),
        close: Number(c[4]),
        volume: Number(c[5]),
      })),
    });
  } catch {
    try {
      const response = await fetch(
        "https://api.exchange.coinbase.com/products/BTC-USDT/candles?granularity=60",
        {
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        }
      );

      if (!response.ok) {
        throw new Error("Coinbase no disponible");
      }

      const candles = await response.json();

      return NextResponse.json({
        success: true,
        source: "Coinbase",
        candles: candles.reverse().map((c: number[]) => ({
          time: c[0] * 1000,
          low: c[1],
          high: c[2],
          open: c[3],
          close: c[4],
          volume: c[5],
        })),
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
