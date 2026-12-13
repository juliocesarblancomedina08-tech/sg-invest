
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type AccountingStats = {
  currency: string;
  deposits: number;
  withdrawals: number | null;
  withdrawals_available: boolean;
  trading_fees: number;
  trading_losses: number;
  trading_spent: number;
  trading_gains: number;
  automatic_profit: number;
  frozen_capital: number;
  updated_at: string;
};

function formatUSDT(value: number | null | undefined) {
  if (value === null || value === undefined) return "No disponible";

  return (
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 9,
    }).format(Number(value)) + " USDT"
  );
}

function StatCard({
  title,
  value,
  description,
  color = "text-white",
}: {
  title: string;
  value: string;
  description: string;
  color?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#151923] p-5 shadow-lg">
      <p className="text-sm font-medium text-gray-400">{title}</p>

      <p className={`mt-3 break-words text-2xl font-bold ${color}`}>
        {value}
      </p>

      <p className="mt-2 text-xs leading-relaxed text-gray-500">
        {description}
      </p>
    </div>
  );
}

export default function AccountingPage() {
  const router = useRouter();

  const [stats, setStats] = useState<AccountingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdate, setLastUpdate] = useState("");

  const loadAccounting = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // Comprobar que existe una sesión autenticada.
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      // Consultar las estadísticas protegidas por sg_is_admin().
      const { data, error: rpcError } = await supabase.rpc(
        "admin_get_accounting_stats"
      );

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      if (!data) {
        throw new Error("Supabase no devolvió estadísticas.");
      }

      setStats(data as AccountingStats);

      setLastUpdate(
        data.updated_at
          ? new Date(data.updated_at).toLocaleString()
          : new Date().toLocaleString()
      );
    } catch (err) {
      console.error("Error cargando contabilidad:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar las estadísticas."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAccounting();
  }, [loadAccounting]);

  return (
    <main className="min-h-screen bg-[#0b0e14] px-4 py-6 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* ENCABEZADO */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="mb-3 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white"
            >
              ← Volver al panel administrativo
            </Link>

            <h1 className="text-3xl font-bold tracking-tight">
              Contabilidad
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Resumen financiero general de SG INVEST.
            </p>
          </div>

          <button
            onClick={loadAccounting}
            disabled={loading}
            className="rounded-xl border border-white/10 bg-[#1b2230] px-5 py-3 text-sm font-semibold transition hover:bg-[#252e3e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Actualizando..." : "↻ Actualizar datos"}
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
            <p className="font-semibold text-red-400">
              Error al cargar la contabilidad
            </p>

            <p className="mt-2 break-words text-sm text-red-300">
              {error}
            </p>

            <p className="mt-3 text-xs text-gray-400">
              Comprueba que has iniciado sesión con una cuenta autorizada
              como administrador.
            </p>
          </div>
        )}

        {/* CARGANDO */}
        {loading && !stats && (
          <div className="rounded-2xl border border-white/10 bg-[#151923] p-10 text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-white" />

            <p className="text-gray-300">
              Cargando estadísticas financieras...
            </p>
          </div>
        )}

        {/* ESTADÍSTICAS */}
        {stats && (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">
                Resumen financiero
              </h2>

              <span className="rounded-full border border-white/10 bg-[#151923] px-3 py-1 text-xs text-gray-400">
                Moneda: USDT
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

              <StatCard
                title="Dinero ingresado"
                value={formatUSDT(stats.deposits)}
                description="Depósitos externos confirmados y acreditados."
                color="text-emerald-400"
              />

              <StatCard
                title="Dinero retirado"
                value={
                  stats.withdrawals_available
                    ? formatUSDT(stats.withdrawals)
                    : "No disponible"
                }
                description="Retiros externos. Se mostrará cuando exista un registro verificable."
                color="text-orange-400"
              />

              <StatCard
                title="Dinero gastado en trading"
                value={formatUSDT(stats.trading_spent)}
                description="Comisiones de trading más pérdidas de posiciones."
                color="text-red-400"
              />

              <StatCard
                title="Comisiones de trading"
                value={formatUSDT(stats.trading_fees)}
                description="Total de comisiones cobradas por apertura y cierre."
                color="text-orange-300"
              />

              <StatCard
                title="Pérdidas en trading"
                value={formatUSDT(stats.trading_losses)}
                description="Pérdidas brutas registradas en posiciones cerradas."
                color="text-red-400"
              />

              <StatCard
                title="Ganancias en trading"
                value={formatUSDT(stats.trading_gains)}
                description="Ganancias brutas de posiciones cerradas, antes de comisiones."
                color="text-emerald-400"
              />

              <StatCard
                title="Ganancia de inversión automática"
                value={formatUSDT(stats.automatic_profit)}
                description="Ganancia acumulada generada por las inversiones automáticas."
                color="text-emerald-400"
              />

              <StatCard
                title="Dinero congelado"
                value={formatUSDT(stats.frozen_capital)}
                description="Capital principal que permanece bloqueado en inversiones activas."
                color="text-blue-400"
              />

            </div>

            {/* RESULTADO NETO DE TRADING */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#151923] p-5">
              <h2 className="text-lg font-bold">
                Resultado neto del trading
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Ganancias menos pérdidas y comisiones.
              </p>

              <p
                className={`mt-4 text-3xl font-bold ${
                  stats.trading_gains -
                    stats.trading_losses -
                    stats.trading_fees >=
                  0
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {formatUSDT(
                  stats.trading_gains -
                    stats.trading_losses -
                    stats.trading_fees
                )}
              </p>
            </div>

            {/* INFORMACIÓN */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#111722] p-5">
              <h3 className="font-semibold">
                Información contable
              </h3>

              <ul className="mt-3 space-y-2 text-sm text-gray-400">
                <li>
                  • Los depósitos contabilizados son únicamente los acreditados.
                </li>

                <li>
                  • Las transferencias entre billeteras internas no cuentan como retiros externos.
                </li>

                <li>
                  • Las comisiones no se suman dos veces.
                </li>

                <li>
                  • La ganancia automática incluye beneficios ya retirados y acumulados.
                </li>

                <li>
                  • El capital congelado solo incluye inversiones activas.
                </li>
              </ul>

              <p className="mt-5 border-t border-white/10 pt-4 text-xs text-gray-500">
                Última actualización: {lastUpdate || "Pendiente"}
              </p>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
