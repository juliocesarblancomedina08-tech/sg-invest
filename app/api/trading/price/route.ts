import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const url = new URL(
      "https://fapi.bitunix.com/api/v1/futures/market/tickers"
    );

    url.searchParams.set("symbols", "BTCUSDT");

    const response = await fetch(url.toString(), {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`Bitunix HTTP ${response.status}`);
    }

    const result = await response.json();

    if (result.code !== 0 || !Array.isArray(result.data)) {
      throw new Error("Respuesta inválida de Bitunix");
    }

    const ticker = result.data.find(
      (item: { symbol?: string }) => item.symbol === "BTCUSDT"
    );

    if (!ticker) {
      throw new Error("BTCUSDT no encontrado en Bitunix");
    }

    const price = Number(ticker.markPrice);
    const lastPrice = Number(ticker.lastPrice);

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isFinite(lastPrice) ||
      lastPrice <= 0
    ) {
      throw new Error("Precio de Bitunix no válido");
    }

    return NextResponse.json(
      {
        success: true,
        symbol: "BTC/USDT",
        price,
        markPrice: price,
        lastPrice,
        source: "Bitunix Futures",
        quoteCurrency: "USDT",
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("Error obteniendo precio Bitunix:", error);

    return NextResponse.json(
      {
        success: false,
        error: "No se pudo obtener el precio de BTC/USDT desde Bitunix",
      },
      { status: 503 }
    );
  }
}
