
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type Wallet = {
  balance: number | string;
};

type Investment = {
  id: string;
  principal: number;
  rate: number;
  started_at: string;
  status: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const DURATION_DAYS = 30;

function formatSC(value: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 7,
    maximumFractionDigits: 7,
  }).format(value);
}

function getRate(amount: number) {
  if (amount >= 1 && amount < 3) return 0.15;
  if (amount >= 3 && amount < 10) return 0.20;
  if (amount >= 10 && amount < 20) return 0.30;
  if (amount >= 20 && amount < 40) return 0.42;
  if (amount >= 40 && amount <= 80) return 0.65;
  if (amount > 80) return 0.80;
  return 0;
}

function getProgress(investment: Investment, now: number) {
  const start = new Date(investment.started_at).getTime();
  const elapsed = Math.max(0, now - start);
  return Math.min(1, elapsed / (DURATION_DAYS * DAY_MS));
}

function getProfit(investment: Investment, now: number) {
  return investment.principal * investment.rate *
    getProgress(investment, now);
}

export default function AutomaticInvestmentPage() {
  const router = useRouter();

  const [balance, setBalance] = useState(0);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  const loadData = useCallback(async (id: string) => {
    const [walletResult, investmentResult] = await Promise.all([
      supabase
        .from("sg_wallets")
        .select("balance")
        .eq("user_id", id)
        .eq("wallet_type", "automatic")
        .maybeSingle(),

      supabase
        .from("sg_automatic_investments")
        .select("id, principal, rate, started_at, status")
        .eq("user_id", id)
        .eq("status", "active")
        .order("started_at", { ascending: false }),
    ]);

    if (walletResult.error || investmentResult.error) {
      setError(
        "No se pudieron cargar los datos. La tabla de inversiones debe configurarse primero."
      );
      return;
    }

    setBalance(Number((walletResult.data as Wallet | null)?.balance || 0));
    setInvestments((investmentResult.data || []) as Investment[]);
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data } = await supabase.auth.getSession();

      if (!active) return;

      if (!data.session?.user) {
        router.replace("/login");
        return;
      }

      const id = data.session.user.id;
      setUserId(id);

      await loadData(id);

      if (active) setLoading(false);
    }

    initialize();

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [router, loadData]);

  const capitalInvested = investments.reduce(
    (sum, investment) => sum + Number(investment.principal),
    0
  );

  const accumulatedProfit = investments.reduce(
    (sum, investment) => sum + getProfit(investment, now),
    0
  );

  const selectedAmount = Number(amount);
  const selectedRate = getRate(selectedAmount);
  const estimatedProfit =
    selectedAmount > 0 ? selectedAmount * selectedRate : 0;

  const handleInvest = () => {
    setError("");

    if (!Number.isFinite(selectedAmount) || selectedAmount < 1) {
      setError("La inversión mínima es de 1 SC.");
      return;
    }

    if (selectedAmount > balance) {
      setError("No tienes suficiente saldo disponible.");
      return;
    }

    setError(
      "La operación estará disponible cuando conectemos la función segura de inversión en Supabase."
    );
  };

  const handleWithdraw = () => {
    setError("");

    if (accumulatedProfit <= 0) {
      setError("Todavía no tienes ganancias acumuladas disponibles.");
      return;
    }

    setError(
      "El retiro estará disponible cuando conectemos la función segura de retiro en Supabase."
    );
  };

  if (loading) {
    return (
      <main className="loading">
        <div className="spinner" />
        <p>CARGANDO SG INVEST...</p>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="container">
        <Link href="/investments" className="back">
          ← Volver a inversiones
        </Link>

        <header className="header">
          <span className="eyebrow">SG INVEST</span>
          <h1>Inversión automática</h1>
          <p>Panel de administración de inversión automática.</p>
        </header>

        <section className="capital-card">
          <span className="card-label">CAPITAL INVERTIDO</span>
          <strong>{formatSC(capitalInvested)} SC</strong>
          <span className="card-note">
            Capital registrado en inversiones activas
          </span>
        </section>

        <section className="balance-card">
          <div>
            <span className="card-label">
              BILLETERA DE INVERSIÓN AUTOMÁTICA
            </span>
            <strong>{formatSC(balance)} SC</strong>
          </div>
          <span className="coin">SC</span>
        </section>

        <div className="actions">
          <button
            className="invest-button"
            onClick={() =>
              document.getElementById("invest-form")?.scrollIntoView({
                behavior: "smooth",
              })
            }
          >
            ＋ INVERTIR
          </button>

          <button className="withdraw-button" onClick={handleWithdraw}>
            ↓ RETIRAR
          </button>
        </div>

        <section className="estimate-card" id="invest-form">
          <span className="card-label">
            GANANCIA ESTIMADA EN 30 DÍAS
          </span>

          <strong>{formatSC(estimatedProfit)} SC</strong>

          <p>
            Rendimiento estimado: {(selectedRate * 100).toFixed(0)}%
          </p>

          <label htmlFor="amount">
            Cantidad que deseas invertir
          </label>

          <div className="input-wrap">
            <input
              id="amount"
              type="number"
              min="1"
              step="0.0000001"
              placeholder="Ejemplo: 5"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <span>SC</span>
          </div>

          <p className="available">
            Disponible: {formatSC(balance)} SC
          </p>

          <button className="confirm-button" onClick={handleInvest}>
            CONFIRMAR INVERSIÓN
          </button>
        </section>

        <section className="active-card">
          <div className="section-title">
            <h2>Mis inversiones</h2>
            <span>{investments.length} activas</span>
          </div>

          {investments.length === 0 ? (
            <div className="empty">
              <span>📊</span>
              <p>No hay inversiones registradas.</p>
            </div>
          ) : (
            investments.map((investment) => {
              const progress = getProgress(investment, now);
              const profit = getProfit(investment, now);

              const remaining = Math.max(
                0,
                DURATION_DAYS -
                  (now -
                    new Date(investment.started_at).getTime()) /
                    DAY_MS
              );

              return (
                <article className="investment-item" key={investment.id}>
                  <div className="item-top">
                    <strong>
                      {formatSC(Number(investment.principal))} SC
                    </strong>
                    <span>
                      {(investment.rate * 100).toFixed(0)}%
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${progress * 100}%` }}
                    />
                  </div>

                  <div className="item-bottom">
                    <span>
                      Ganancia acumulada: {formatSC(profit)} SC
                    </span>
                    <span>
                      {remaining <= 0
                        ? "Plazo completado"
                        : `${remaining.toFixed(1)} días restantes`}
                    </span>
                  </div>
                </article>
              );
            })
          )}
        </section>

        <section className="rates-card">
          <h2>Tabla de rendimientos</h2>

          {[
            ["1 a menos de 3 SC", "15%"],
            ["3 a menos de 10 SC", "20%"],
            ["10 a menos de 20 SC", "30%"],
            ["20 a menos de 40 SC", "42%"],
            ["40 a 80 SC", "65%"],
            ["Más de 80 SC", "80%"],
          ].map(([range, rate]) => (
            <div className="rate-row" key={range}>
              <span>{range}</span>
              <strong>{rate}</strong>
            </div>
          ))}
        </section>

        {error && <div className="notice">{error}</div>}

        <p className="disclaimer">
          Los SC y rendimientos de esta página son valores de demostración
          educativa. No representan dinero real ni ganancias garantizadas.
        </p>
      </div>

      <style jsx>{`
        .page {
          min-height: 100vh;
          padding: 28px 17px 60px;
          color: #f8fafc;
          background:
            radial-gradient(ellipse at 10% 0%, #174775 0%, transparent 42%),
            radial-gradient(ellipse at 100% 55%, #10365a 0%, transparent 38%),
            #07111f;
        }

        .container {
          max-width: 760px;
          margin: auto;
        }

        .back {
          display: inline-block;
          color: #93c5fd;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
          margin-bottom: 24px;
        }

        .eyebrow {
          color: #60a5fa;
          font-size: 11px;
          letter-spacing: 3px;
          font-weight: 900;
        }

        .header {
          margin-bottom: 24px;
        }

        .header h1 {
          font-size: clamp(27px, 6vw, 39px);
          margin: 8px 0;
          font-weight: 900;
        }

        .header p {
          margin: 0;
          color: #94a3b8;
          font-size: 13px;
        }

        .capital-card {
          padding: 25px;
          border: 1px solid #3976aa;
          border-radius: 23px;
          background: linear-gradient(115deg, #174d7d, #142c50);
          box-shadow: 0 20px 50px #0004;
        }

        .card-label {
          display: block;
          color: #badbfa;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .capital-card strong {
          display: block;
          margin: 12px 0;
          font-size: clamp(27px, 7vw, 39px);
          overflow-wrap: anywhere;
        }

        .card-note {
          color: #bdd5e9;
          font-size: 11px;
        }

        .balance-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 15px;
          padding: 21px;
          border: 1px solid #294765;
          border-radius: 19px;
          background: #13263b;
        }

        .balance-card strong {
          display: block;
          margin-top: 10px;
          font-size: 25px;
          overflow-wrap: anywhere;
        }

        .coin {
          display: grid;
          place-items: center;
          min-width: 47px;
          height: 47px;
          border-radius: 50%;
          background: #1e4772;
          color: #bfdbfe;
          font-weight: 900;
        }

        .actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin: 17px 0;
        }

        .actions button {
          min-height: 55px;
          border: 0;
          border-radius: 14px;
          color: white;
          font-weight: 900;
          font-size: 13px;
          cursor: pointer;
        }

        .invest-button {
          background: linear-gradient(110deg, #16a34a, #15803d);
        }

        .withdraw-button {
          background: linear-gradient(110deg, #dc3545, #991b1b);
        }

        .estimate-card,
        .active-card,
        .rates-card {
          padding: 22px;
          margin-top: 17px;
          border: 1px solid #294563;
          border-radius: 20px;
          background: linear-gradient(145deg, #142a43, #0d1b2d);
        }

        .estimate-card > strong {
          display: block;
          margin: 10px 0;
          color: #86efac;
          font-size: 31px;
          overflow-wrap: anywhere;
        }

        .estimate-card > p {
          color: #93c5fd;
          font-size: 12px;
        }

        .estimate-card label {
          display: block;
          margin: 22px 0 9px;
          font-size: 13px;
          font-weight: 800;
        }

        .input-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 14px;
          border: 1px solid #35516e;
          border-radius: 12px;
          background: #091729;
        }

        .input-wrap input {
          width: 100%;
          height: 52px;
          border: 0;
          outline: none;
          background: transparent;
          color: white;
          font-size: 17px;
        }

        .input-wrap span {
          color: #93c5fd;
          font-weight: 900;
        }

        .available {
          color: #94a3b8 !important;
          margin: 9px 0 17px;
        }

        .confirm-button {
          width: 100%;
          min-height: 51px;
          border: 0;
          border-radius: 12px;
          background: linear-gradient(100deg, #60a5fa, #38bdf8);
          color: #07111f;
          font-weight: 900;
          cursor: pointer;
        }

        .section-title,
        .item-top,
        .item-bottom,
        .rate-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .section-title h2,
        .rates-card h2 {
          margin: 0;
          font-size: 18px;
        }

        .section-title span {
          color: #93c5fd;
          font-size: 12px;
        }

        .empty {
          padding: 30px 10px;
          text-align: center;
          color: #94a3b8;
          font-size: 13px;
        }

        .empty span {
          font-size: 32px;
        }

        .investment-item {
          margin-top: 17px;
          padding: 16px;
          border-radius: 13px;
          background: #091729;
        }

        .item-top strong {
          font-size: 16px;
        }

        .item-top span {
          color: #86efac;
          font-weight: 900;
        }

        .progress-track {
          height: 7px;
          margin: 14px 0;
          overflow: hidden;
          border-radius: 20px;
          background: #253b51;
        }

        .progress-fill {
          height: 100%;
          border-radius: 20px;
          background: linear-gradient(90deg, #22c55e, #60a5fa);
        }

        .item-bottom {
          flex-wrap: wrap;
          color: #94a3b8;
          font-size: 10px;
        }

        .rate-row {
          padding: 13px 0;
          border-bottom: 1px solid #294563;
          color: #bdcde0;
          font-size: 12px;
        }

        .rate-row strong {
          color: #86efac;
        }

        .notice {
          margin-top: 18px;
          padding: 14px;
          border-radius: 12px;
          color: #fecaca;
          background: #7f1d1d55;
          font-size: 13px;
        }

        .disclaimer {
          margin-top: 22px;
          color: #8195aa;
          font-size: 11px;
          line-height: 1.7;
          text-align: center;
        }

        .loading {
          min-height: 100vh;
          display: grid;
          place-content: center;
          justify-items: center;
          gap: 12px;
          background: #07111f;
          color: #bfdbfe;
          font-size: 12px;
          font-weight: 900;
        }

        .spinner {
          width: 35px;
          height: 35px;
          border: 3px solid #294563;
          border-top-color: #60a5fa;
          border-radius: 50%;
          animation: spin .8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 480px) {
          .actions button {
            font-size: 11px;
          }

          .estimate-card,
          .active-card,
          .rates-card {
            padding: 17px;
          }
        }
      `}</style>
    </main>
  );
}
