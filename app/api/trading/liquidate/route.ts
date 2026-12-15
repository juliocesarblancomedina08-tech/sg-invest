
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function getBitcoinMarkPrice(): Promise<{
  price: number;
  source: string;
}> {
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
    throw new Error("Bitunix no está disponible para obtener Mark Price.");
  }

  const result = await response.json();

  if (result.code !== 0 || !Array.isArray(result.data)) {
    throw new Error("Respuesta inválida de Mark Price de Bitunix.");
  }

  const ticker = result.data.find(
    (item: { symbol?: string }) => item.symbol === "BTCUSDT"
  );

  if (!ticker) {
    throw new Error("Bitunix no devolvió BTCUSDT.");
  }

  const price = Number(ticker.markPrice);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Mark Price de Bitunix inválido.");
  }

  return {
    price,
    source: "Bitunix Mark Price",
  };
}

export async function GET(request: NextRequest) {
  const secret = process.env.TRADING_CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!secret || authorization !== `Bearer ${secret}`) {
    console.warn("[TRADING LIQUIDATION] Solicitud no autorizada");

    return NextResponse.json(
      { success: false, message: "No autorizado" },
      { status: 401 }
    );
  }

  try {
    const { price, source } = await getBitcoinMarkPrice();

    console.log("[TRADING LIQUIDATION] Inicio:", {
      markPrice: price,
      source,
      timestamp: new Date().toISOString(),
    });

    const { data: positions, error: positionsError } =
      await supabaseAdmin
        .from("sg_futures_positions")
        .select("id")
        .eq("status", "open");

    if (positionsError) {
      throw positionsError;
    }

    let liquidated = 0;
    let checked = 0;
    const errors: string[] = [];

    console.log(
      "[TRADING LIQUIDATION] Posiciones abiertas:",
      positions?.length ?? 0
    );

    for (const position of positions ?? []) {
      const { data, error } = await supabaseAdmin.rpc(
        "sg_futures_liquidate_position",
        {
          p_position_id: position.id,
          p_current_price: price,
        }
      );

      if (error) {
        errors.push(`${position.id}: ${error.message}`);

        console.error("[TRADING LIQUIDATION] Error:", {
          position_id: position.id,
          error: error.message,
        });

        continue;
      }

      checked++;

      if (data?.liquidated === true) {
        liquidated++;

        console.warn("[TRADING LIQUIDATION] POSICIÓN LIQUIDADA:", {
          position_id: position.id,
          markPrice: price,
          margin: data.liquidated_margin,
          liquidationPrice: data.liquidation_price,
        });
      }
    }

    const result = {
      success: errors.length === 0,
      price,
      markPrice: price,
      source,
      checked,
      liquidated,
      errors,
      timestamp: new Date().toISOString(),
    };

    console.log("[TRADING LIQUIDATION] Resultado final:", result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("[TRADING LIQUIDATION] ERROR GENERAL:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Error ejecutando el motor de liquidación",
      },
      { status: 500 }
    );
  }
}
