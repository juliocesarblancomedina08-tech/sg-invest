
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getBinancePrice() {
  const url = new URL(
    "https://api.binance.com/api/v3/ticker/price"
  );

  url.searchParams.set("symbol", "BTCUSDT");

  const response = await fetch(url.toString(), {
    cache: "no-store",
    signal: AbortSignal.timeout(8000)
  });

  if (!response.ok) {
    throw new Error(`Binance HTTP ${response.status}`);
  }

  const data = await response.json();
  const price = Number(data.price);

  if (data.symbol !== "BTCUSDT" || !Number.isFinite(price) || price <= 0) {
    throw new Error("Respuesta de Binance no válida");
  }

  return {
    price,
    source: "Binance",
    quoteCurrency: "USDT"
  };
}

async function getCoinbasePrice() {
  // Primero intenta obtener BTC-USDT.
  const products = ["BTC-USDT", "BTC-USD"];

  for (const product of products) {
    try {
      const response = await fetch(
        `https://api.exchange.coinbase.com/products/${product}/ticker`,
        {
          cache: "no-store",
          headers: {
            Accept: "application/json"
          },
          signal: AbortSignal.timeout(8000)
        }
      );

      if (!response.ok) continue;

      const data = await response.json();
      const price = Number(data.price);

      if (Number.isFinite(price) && price > 0) {
        return {
          price,
          source: "Coinbase",
          quoteCurrency: product.endsWith("-USDT")
            ? "USDT"
            : "USD"
        };
      }
    } catch {
      // Intenta el siguiente mercado.
    }
  }

  throw new Error("Coinbase tampoco respondió con un precio válido");
}

export async function GET() {
  try {
    let result;

    try {
      result = await getBinancePrice();
    } catch (binanceError) {
      console.error("Binance no disponible:", binanceError);

      result = await getCoinbasePrice();
    }

    return NextResponse.json(
      {
        success: true,
        symbol: "BTC/USDT",
        price: result.price,
        source: result.source,
        quoteCurrency: result.quoteCurrency,
        timestamp: new Date().toISOString()
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate"
        }
      }
    );
  } catch (error) {
    console.error("Fallaron las fuentes de precio:", error);

    return NextResponse.json(
      {
        success: false,
        error: "No se pudo obtener el precio de BTC/USDT"
      },
      { status: 503 }
    );
  }
}
