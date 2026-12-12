
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const response = await fetch(
      "https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT",
      {
        cache: "no-store",
        signal: AbortSignal.timeout(10000)
      }
    );

    if (!response.ok) {
      throw new Error("No se pudo consultar el precio de Binance.");
    }

    const data = await response.json();
    const price = Number(data.price);

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error("El precio recibido no es válido.");
    }

    return NextResponse.json(
      {
        success: true,
        symbol: "BTC/USDT",
        price,
        source: "Binance",
        timestamp: new Date().toISOString()
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate"
        }
      }
    );
  } catch (error) {
    console.error("Error consultando BTC/USDT:", error);

    return NextResponse.json(
      {
        success: false,
        error: "No se pudo obtener el precio de BTC/USDT."
      },
      { status: 503 }
    );
  }
}
