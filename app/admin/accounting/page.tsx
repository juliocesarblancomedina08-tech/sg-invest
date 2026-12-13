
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
  icon,
  color,
  accent,
}: {
  title: string;
  value: string;
  description: string;
  icon: string;
  color: string;
  accent: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#1b2230] to-[#111722] p-4 shadow-lg transition duration-300 hover:-translate-y-1 hover:border-[#d6a443]/40 sm:p-5">
      <div
        className={`absolute left-0 top-0 h-full w-1 ${accent}`}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 sm:text-sm">
            {title}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-xl">
          {icon}
        </div>
      </div>

      <p className={`mt-5 break-words text-xl font-extrabold tracking-tight sm:text-2xl ${color}`}>
        {value}
      </p>

      <div className="mt-4 border-t border-white/[0.07] pt-3">
        <p className="text-xs leading-relaxed text-gray-500">
          {description}
        </p>
      </div>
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
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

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

  const netTrading = stats
    ? stats.trading_gains -
      stats.trading_losses -
      stats.trading_fees
    : 0;

  return (
    <main className="min-h-screen bg-[#090d14] px-4 py-6 text-white sm:px-6 sm:py-9 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* ENCABEZADO */}
        <header className="mb-8">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg text-sm text-gray-400 transition hover:text-[#e3b65c]"
          >
            <span>←</span>
            Volver al panel administrativo
          </Link>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-1 w-8 rounded-full bg-[#d6a443]" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d6a443]">
                  SG INVEST
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Contabilidad
              </h1>

              <p className="mt-2 max-w-xl text-sm text-gray-400">
                Centro de control financiero y estadísticas generales de la plataforma.
              </p>
            </div>

            <button
              onClick={loadAccounting}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6a443]/30 bg-[#d6a443]/10 px-5 py-3 text-sm font-bold text-[#e8bd6b] shadow-lg transition hover:bg-[#d6a443]/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={loading ? "animate-spin" : ""}>↻</span>
              {loading ? "Actualizando..." : "Actualizar datos"}
            </button>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-5">
            <p className="font-bold text-red-400">
              Error al cargar la contabilidad
            </p>
            <p className="mt-2 break-words text-sm text-red-300">
              {error}
            </p>
            <p className="mt-3 text-xs text-gray-400">
              Comprueba que has iniciado sesión con una cuenta autorizada como administrador.
            </p>
          </div>
        )}

        {/* CARGANDO */}
        {loading && !stats && (
          <div className="rounded-2xl border border-white/10 bg-[#151c28] p-12 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-[#d6a443]" />
            <p className="text-sm text-gray-300">
              Cargando información financiera...
            </p>
          </div>
        )}

        {/* CONTENIDO */}
        {stats && (
          <>
            {/* RESUMEN */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold sm:text-xl">
                  Resumen financiero
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Indicadores generales de SG INVEST
                </p>
              </div>

              <span className="rounded-full border border-[#d6a443]/20 bg-[#d6a443]/10 px-4 py-2 text-xs font-bold tracking-wider text-[#e8bd6b]">
                ● USDT
              </span>
            </div>

            {/* TARJETAS */}
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">

              <StatCard
                title="Dinero ingresado"
                value={formatUSDT(stats.deposits)}
                description="Depósitos externos confirmados y acreditados."
                icon="↓"
                color="text-emerald-400"
                accent="bg-emerald-500"
              />

              <StatCard
                title="Dinero retirado"
                value={
                  stats.withdrawals_available
                    ? formatUSDT(stats.withdrawals)
                    : "No disponible"
                }
                description="Retiros externos con registro verificable."
                icon="↑"
                color="text-orange-400"
                accent="bg-orange-500"
              />

              <StatCard
                title="Gasto en trading"
                value={formatUSDT(stats.trading_spent)}
                description="Comisiones más pérdidas de posiciones."
                icon="↗"
                color="text-red-400"
                accent="bg-red-500"
              />

              <StatCard
                title="Comisiones"
                value={formatUSDT(stats.trading_fees)}
                description="Comisiones registradas en aperturas y cierres."
                icon="⌁"
                color="text-orange-300"
                accent="bg-orange-400"
              />

              <StatCard
                title="Pérdidas en trading"
                value={formatUSDT(stats.trading_losses)}
                description="Pérdidas brutas de posiciones cerradas."
                icon="↘"
                color="text-red-400"
                accent="bg-red-500"
              />

              <StatCard
                title="Ganancias en trading"
                value={formatUSDT(stats.trading_gains)}
                description="Ganancias brutas antes de descontar comisiones."
                icon="↗"
                color="text-emerald-400"
                accent="bg-emerald-500"
              />

              <StatCard
                title="Inversión automática"
                value={formatUSDT(stats.automatic_profit)}
                description="Ganancias acumuladas generadas por las inversiones."
                icon="◈"
                color="text-emerald-400"
                accent="bg-emerald-500"
              />

              <StatCard
                title="Capital congelado"
                value={formatUSDT(stats.frozen_capital)}
                description="Capital principal en inversiones automáticas activas."
                icon="❄"
                color="text-blue-400"
                accent="bg-blue-500"
              />
            </div>

            {/* RESULTADO NETO */}
            <section className="relative mt-7 overflow-hidden rounded-2xl border border-[#d6a443]/20 bg-gradient-to-br from-[#20202a] via-[#171c28] to-[#111722] p-5 shadow-xl sm:p-7">
              <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#d6a443]/[0.07] blur-3xl" />

              <div className="relative">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d6a443]">
                      Balance de trading
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold sm:text-2xl">
                      Resultado neto
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Ganancias menos pérdidas y comisiones.
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d6a443]/20 bg-[#d6a443]/10 text-2xl text-[#e8bd6b]">
                    $
                  </div>
                </div>

                <p
                  className={`mt-6 break-words text-3xl font-black tracking-tight sm:text-4xl ${
                    netTrading >= 0
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {formatUSDT(netTrading)}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  Resultado calculado con las posiciones cerradas registradas.
                </p>
              </div>
            </section>

            {/* INFORMACIÓN */}
            <section className="mt-7 rounded-2xl border border-white/[0.08] bg-[#131a25] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d6a443]/10 text-lg text-[#e8bd6b]">
                  ℹ
                </div>

                <div>
                  <h3 className="font-bold">
                    Información contable
                  </h3>
                  <p className="text-xs text-gray-500">
                    Criterios utilizados para calcular los indicadores.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  "Solo se contabilizan depósitos externos confirmados y acreditados.",
                  "Las transferencias entre billeteras internas no cuentan como retiros externos.",
                  "Las comisiones no se suman dos veces.",
                  "La ganancia automática incluye beneficios ya retirados y acumulados.",
                  "El capital congelado solo incluye inversiones activas.",
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                  >
                    <span className="text-[#d6a443]">✓</span>
                    <p className="text-xs leading-relaxed text-gray-400">
                      {item}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-white/[0.07] pt-4">
                <p className="text-xs text-gray-500">
                  Última actualización
                </p>
                <p className="mt-1 text-sm font-medium text-gray-300">
                  {lastUpdate || "Pendiente"}
                </p>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
