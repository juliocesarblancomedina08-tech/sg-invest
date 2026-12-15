import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const INTERVALS = [
  "1m",
  "5m",
  "15m",
  "30m",
  "1h",
  "4h",
] as const;

type Interval = (typeof INTERVALS)[number];

type BitunixCandle = {
  time: number;
  open: string;
  high: string;
  low: string;
  close: string;
  baseVol?: string;
};

type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export async function GET(request: NextRequest) {
  const requestedInterval =
    request.nextUrl.searchParams.get("interval") || "1m";

  if (!INTERVALS.includes(requestedInterval as Interval)) {
    return NextResponse.json(
      {
        success: false,
        error: "Intervalo no válido.",
      },
      { status: 400 }
    );
  }

  const interval = requestedInterval as Interval;

  try {
    const url = new URL(
      "https://fapi.bitunix.com/api/v1/futures/market/kline"
    );

    url.searchParams.set("symbol", "BTCUSDT");
    url.searchParams.set("interval", interval);
    url.searchParams.set("limit", "200");
    url.searchParams.set("type", "MARK_PRICE");

    const response = await fetch(url.toString(), {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`Bitunix HTTP ${response.status}`);
    }

    const result = await response.json();

    if (result.code !== 0 || !Array.isArray(result.data)) {
      throw new Error(
        result.msg || "Respuesta inválida de Bitunix."
      );
    }

    const candles: Candle[] = result.data
      .map((candle: BitunixCandle) => ({
        time: Number(candle.time),
        open: Number(candle.open),
        high: Number(candle.high),
        low: Number(candle.low),
        close: Number(candle.close),
        volume: Number(candle.baseVol ?? 0),
      }))
      .filter(
        (candle: Candle) =>
          Number.isFinite(candle.time) &&
          Number.isFinite(candle.open) &&
          Number.isFinite(candle.high) &&
          Number.isFinite(candle.low) &&
          Number.isFinite(candle.close) &&
          Number.isFinite(candle.volume) &&
          candle.time > 0 &&
          candle.open > 0 &&
          candle.high > 0 &&
          candle.low > 0 &&
          candle.close > 0
      )
      .sort((a: Candle, b: Candle) => a.time - b.time);

    if (candles.length === 0) {
      throw new Error("Bitunix no devolvió velas válidas.");
    }

    return NextResponse.json(
      {
        success: true,
        source: "Bitunix Futures MARK_PRICE",
        symbol: "BTCUSDT",
        interval,
        candles,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("Trading candles error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "No se pudieron obtener las velas de Bitunix.",
      },
      { status: 503 }
    );
  }
}
