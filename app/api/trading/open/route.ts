
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "../../../../lib/supabase-auth";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export const dynamic = "force-dynamic";

async function getTrustedPrice(): Promise<number> {
  try {
    const url = new URL(
      "https://api.binance.com/api/v3/ticker/price"
    );
    url.searchParams.set("symbol", "BTCUSDT");

    const response = await fetch(url.toString(), {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error("Binance no disponible");
    }

    const data = await response.json();
    const price = Number(data.price);

    if (
      data.symbol !== "BTCUSDT" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      throw new Error("Precio de Binance inválido");
    }

    return price;
  } catch (error) {
    console.error("Binance falló:", error);
  }

  try {
    const response = await fetch(
      "https://api.exchange.coinbase.com/products/BTC-USDT/ticker",
      {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      throw new Error("Coinbase no disponible");
    }

    const data = await response.json();
    const price = Number(data.price);

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error("Precio de Coinbase inválido");
    }

    return price;
  } catch (error) {
    console.error("Coinbase falló:", error);
    throw new Error(
      "No hay una fuente de precio BTC/USDT disponible."
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { success: false, error: "No autorizado." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const side = body.side;
    const leverage = Number(body.leverage);
    const rawMargin = Number(body.margin);

    if (side !== "long" && side !== "short") {
      return NextResponse.json(
        { success: false, error: "Tipo de operación inválido." },
        { status: 400 }
      );
    }

    if (![1, 2, 5, 10, 20, 50, 100].includes(leverage)) {
      return NextResponse.json(
        { success: false, error: "Apalancamiento inválido." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(rawMargin) || rawMargin <= 0) {
      return NextResponse.json(
        { success: false, error: "Margen inválido." },
        { status: 400 }
      );
    }

    // Limitar el margen a un máximo de 9 decimales.
    const margin = Number(rawMargin.toFixed(9));

    if (!Number.isFinite(margin) || margin <= 0) {
      return NextResponse.json(
        { success: false, error: "Margen inválido." },
        { status: 400 }
      );
    }

    const price = await getTrustedPrice();

    const { data, error } = await supabaseAdmin.rpc(
      "sg_futures_open_position",
      {
        p_user_id: user.id,
        p_side: side,
        p_leverage: leverage,
        p_margin: margin,
        p_price: price,
      }
    );

    if (error) {
      console.error("RPC sg_futures_open_position:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      return NextResponse.json(
        {
          success: false,
          error: `Error de Supabase: ${error.message}`,
          code: error.code,
          details: error.details,
        },
        { status: 400 }
      );
    }

    if (!data || data.success !== true) {
      return NextResponse.json(
        {
          success: false,
          error:
            data?.error ||
            "La función SQL no pudo completar la operación.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Posición simulada abierta correctamente.",
      position: data,
      entryPrice: price,
      symbol: "BTC/USDT",
      leverage,
      side,
      margin,
    });
  } catch (error) {
    console.error("Error en apertura de futuros:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Error interno al abrir la operación.",
      },
      { status: 500 }
    );
  }
}
