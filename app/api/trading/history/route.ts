
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "../../../../lib/supabase-auth";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { success: false, error: "No autorizado." },
        { status: 401 }
      );
    }

    // Consultar los movimientos del usuario.
    const { data: history, error: historyError } =
      await supabaseAdmin
        .from("sg_futures_history")
        .select(
          "id, position_id, event_type, description, amount, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(200);

    if (historyError) {
      console.error("Error consultando historial:", historyError);

      return NextResponse.json(
        {
          success: false,
          error: "No se pudo consultar el historial.",
        },
        { status: 500 }
      );
    }

    const records = history || [];

    // Obtener los identificadores únicos de las operaciones.
    const positionIds = Array.from(
      new Set(
        records
          .map((item) => item.position_id)
          .filter((id): id is string => Boolean(id))
      )
    );

    let positionsById = new Map<string, any>();

    // Consultar los datos financieros de cada operación.
    if (positionIds.length > 0) {
      const { data: positions, error: positionsError } =
        await supabaseAdmin
          .from("sg_futures_positions")
          .select(`
            id,
            side,
            leverage,
            margin,
            position_value,
            quantity,
            entry_price,
            exit_price,
            liquidation_price,
            opening_fee,
            closing_fee,
            realized_pnl,
            status,
            opened_at,
            closed_at
          `)
          .eq("user_id", user.id)
          .in("id", positionIds);

      if (positionsError) {
        console.error(
          "Error consultando operaciones:",
          positionsError
        );

        return NextResponse.json(
          {
            success: false,
            error: "No se pudieron consultar los datos de las operaciones.",
          },
          { status: 500 }
        );
      }

      positionsById = new Map(
        (positions || []).map((position) => [
          position.id,
          position,
        ])
      );
    }

    // Asociar cada movimiento con su operación correspondiente.
    const enrichedHistory = records.map((item) => {
      const position = item.position_id
        ? positionsById.get(item.position_id) || null
        : null;

      const openingFee = Number(position?.opening_fee || 0);
      const closingFee = Number(position?.closing_fee || 0);

      return {
        ...item,
        position: position
          ? {
              ...position,
              margin: Number(position.margin || 0),
              realized_pnl:
                position.realized_pnl === null
                  ? null
                  : Number(position.realized_pnl),
              opening_fee: openingFee,
              closing_fee: closingFee,
              total_fees: openingFee + closingFee,
              entry_price: Number(position.entry_price || 0),
              exit_price:
                position.exit_price === null
                  ? null
                  : Number(position.exit_price),
              leverage: Number(position.leverage || 1),
            }
          : null,
      };
    });

    return NextResponse.json({
      success: true,
      history: enrichedHistory,
    });
  } catch (error) {
    console.error("Error en historial Trading:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Error interno consultando historial.",
      },
      { status: 500 }
    );
  }
}
