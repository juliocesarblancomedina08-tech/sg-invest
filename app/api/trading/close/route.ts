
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
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) throw new Error("Binance no disponible");

    const data = await response.json();
    const price = Number(data.price);

    if (
      data.symbol !== "BTCUSDT" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      throw new Error("Precio inválido");
    }

    return price;
  } catch (error) {
    console.error("Binance:", error);
  }

  const response = await fetch(
    "https://api.exchange.coinbase.com/products/BTC-USDT/ticker",
    {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000)
    }
  );

  if (!response.ok) {
    throw new Error("No hay precio disponible");
  }

  const data = await response.json();
  const price = Number(data.price);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Precio de respaldo inválido");
  }

  return price;
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const positionId = body.position_id;

    if (
      typeof positionId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(positionId)
    ) {
      return NextResponse.json(
        { success: false, error: "ID de posición inválido" },
        { status: 400 }
      );
    }

    const price = await getTrustedPrice();

    const { data, error } = await supabaseAdmin.rpc(
      "sg_futures_close_position",
      {
        p_user_id: user.id,
        p_position_id: positionId,
        p_exit_price: price
      }
    );

    if (error) {
      console.error("Error cerrando posición:", error);

      return NextResponse.json(
        { success: false, error: "No se pudo cerrar la posición." },
        { status: 400 }
      );
    }

    if (!data || data.success !== true) {
      return NextResponse.json(
        { success: false, error: data?.error || "Cierre fallido." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Posición simulada cerrada.",
      position: data,
      exitPrice: price,
      symbol: "BTC/USDT"
    });
  } catch (error) {
    console.error("Error en cierre de futuros:", error);

    return NextResponse.json(
      { success: false, error: "Error interno al cerrar la posición." },
      { status: 500 }
    );
  }
}
