
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "../../../../lib/supabase-auth";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("sg_futures_positions")
      .select(`
        id,
        side,
        leverage,
        margin,
        position_value,
        quantity,
        entry_price,
        liquidation_price,
        opening_fee,
        status,
        opened_at
      `)
      .eq("user_id", user.id)
      .eq("status", "open")
      .order("opened_at", { ascending: false });

    if (error) {
      console.error("Error consultando posiciones:", error);

      return NextResponse.json(
        { success: false, error: "No se pudieron consultar las posiciones." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      positions: data || [],
      total: data?.length || 0
    });
  } catch (error) {
    console.error("Error en posiciones:", error);

    return NextResponse.json(
      { success: false, error: "Error interno del servidor." },
      { status: 500 }
    );
  }
}
