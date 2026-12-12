
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function getBitcoinPrice(): Promise<{
  price: number;
  source: string;
}> {
  try {
    const response = await fetch(
      "https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT",
      { cache: "no-store" }
    );

    if (response.ok) {
      const data = await response.json();
      const price = Number(data.price);

      if (Number.isFinite(price) && price > 0) {
        return { price, source: "Binance" };
      }
    }
  } catch (error) {
    console.error("[TRADING LIQUIDATION] Binance falló:", error);
  }

  const response = await fetch(
    "https://api.exchange.coinbase.com/products/BTC-USDT/ticker",
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("No se pudo obtener el precio BTC/USDT");
  }

  const data = await response.json();
  const price = Number(data.price);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Precio BTC/USDT inválido");
  }

  return { price, source: "Coinbase" };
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
    const { price, source } = await getBitcoinPrice();

    console.log("[TRADING LIQUIDATION] Inicio:", {
      price,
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
          price,
          margin: data.liquidated_margin,
        });
      }
    }

    const result = {
      success: errors.length === 0,
      price,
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
        message: "Error ejecutando el motor de liquidación",
      },
      { status: 500 }
    );
  }
}
