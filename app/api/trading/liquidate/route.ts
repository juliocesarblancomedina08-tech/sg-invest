
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function getBitcoinPrice(): Promise<number> {
  // Fuente principal: Binance BTC/USDT
  try {
    const response = await fetch(
      "https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT",
      { cache: "no-store" }
    );

    if (response.ok) {
      const data = await response.json();
      const price = Number(data.price);

      if (Number.isFinite(price) && price > 0) {
        return price;
      }
    }
  } catch {
    // Continúa con Coinbase.
  }

  // Alternativa: Coinbase BTC-USDT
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

  return price;
}

export async function GET(request: NextRequest) {
  const secret = process.env.TRADING_CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json(
      { success: false, message: "No autorizado" },
      { status: 401 }
    );
  }

  try {
    const price = await getBitcoinPrice();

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
        continue;
      }

      checked++;

      if (data?.liquidated === true) {
        liquidated++;
      }
    }

    return NextResponse.json({
      success: errors.length === 0,
      price,
      checked,
      liquidated,
      errors,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error en motor de liquidación:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Error ejecutando el motor de liquidación",
      },
      { status: 500 }
    );
  }
}
