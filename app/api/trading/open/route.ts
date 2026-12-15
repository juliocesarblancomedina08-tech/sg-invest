
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "../../../../lib/supabase-auth";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export const dynamic = "force-dynamic";

async function getTrustedPrice(): Promise<number> {
  const response = await fetch(
    "https://fapi.bitunix.com/api/v1/futures/market/tickers?symbols=BTCUSDT",
    {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      "No se pudo consultar el precio actual de Bitunix."
    );
  }

  const result = await response.json();

  if (result.code !== 0 || !Array.isArray(result.data)) {
    throw new Error(
      "Bitunix devolvió una respuesta de precio inválida."
    );
  }

  const ticker = result.data.find(
    (item: any) => item.symbol === "BTCUSDT"
  );

  const markPrice = Number(ticker?.markPrice);

  if (
    !Number.isFinite(markPrice) ||
    markPrice <= 0
  ) {
    throw new Error(
      "El Mark Price de BTCUSDT no es válido."
    );
  }

  return markPrice;
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const side = body.side;
    const leverage = Number(body.leverage);
    const rawMargin = Number(body.margin);

    if (side !== "long" && side !== "short") {
      return NextResponse.json(
        {
          success: false,
          error: "Tipo de operación inválido.",
        },
        { status: 400 }
      );
    }

    if (![1, 2, 5, 10, 20, 50, 100].includes(leverage)) {
      return NextResponse.json(
        {
          success: false,
          error: "Apalancamiento inválido.",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(rawMargin) ||
      rawMargin <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Margen inválido.",
        },
        { status: 400 }
      );
    }

    const margin = Number(rawMargin.toFixed(9));

    if (!Number.isFinite(margin) || margin <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Margen inválido.",
        },
        { status: 400 }
      );
    }

    // Obtener el Mark Price actualizado de Bitunix
    // inmediatamente antes de abrir la operación.
    const price = await getTrustedPrice();

    // Registrar la operación usando exactamente
    // el precio obtenido de Bitunix.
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
      markPrice: price,
      priceSource: "Bitunix Mark Price",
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
