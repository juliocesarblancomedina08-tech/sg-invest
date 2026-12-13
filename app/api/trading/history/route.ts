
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

    const { data, error } = await supabaseAdmin
      .from("sg_futures_history")
      .select(
        "id, position_id, event_type, description, amount, created_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      console.error("Error consultando historial:", error);

      return NextResponse.json(
        {
          success: false,
          error: "No se pudo consultar el historial.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      history: data || [],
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
