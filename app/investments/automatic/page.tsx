
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type Investment = {
  id: string;
  principal: number;
  rate: number;
  started_at: string;
  status: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const PERIOD_DAYS = 30;

function formatSC(value: number) {
  return Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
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

function getProgress(startedAt: string) {
  const elapsed = Date.now() - new Date(startedAt).getTime();
  return Math.min(Math.max(elapsed / (PERIOD_DAYS * DAY_MS), 0), 1);
}

function getProfit(investment: Investment) {
  const progress = getProgress(investment.started_at);
  return investment.principal * investment.rate * progress;
}

export default function AutomaticInvestmentPage() {
  const router = useRouter();

  const [balance, setBalance] = useState(0);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [showInvestForm, setShowInvestForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const [walletResult, investmentResult] = await Promise.all([
        supabase
          .from("sg_wallets")
          .select("balance")
          .eq("user_id", user.id)
          .eq("wallet_type", "automatic")
          .maybeSingle(),

        supabase
          .from("sg_automatic_investments")
          .select("id, principal, rate, started_at, status")
          .eq("user_id", user.id)
          .eq("status", "active")
          .order("started_at", { ascending: false }),
      ]);

      if (!active) return;

      if (walletResult.error) {
        setError("No se pudo cargar el saldo de la billetera automática.");
      } else {
        setBalance(Number(walletResult.data?.balance || 0));
      }

      if (investmentResult.error) {
        setError(
          "No se pudieron cargar las simulaciones. Comprueba que la tabla sg_automatic_investments esté creada."
        );
      } else {
        setInvestments((investmentResult.data || []) as Investment[]);
      }

      setLoading(false);
    }

    loadData();

    return () => {
      active = false;
    };
  }, [router]);

  const selectedAmount = Math.max(Number(amount) || 0, 0);
  const selectedRate = getRate(selectedAmount);
  const estimatedProfit = selectedAmount * selectedRate;
  const estimatedTotal = selectedAmount + estimatedProfit;

  const totalInvested = useMemo(
    () =>
      investments.reduce(
        (total, investment) => total + Number(investment.principal || 0),
        0
      ),
    [investments]
  );

  const totalEstimatedProfit = useMemo(
    () =>
      investments.reduce(
        (total, investment) => total + getProfit(investment),
        0
      ),
    [investments]
  );

  function handleInvest() {
    setMessage("");
    setError("");

    if (!selectedAmount || selectedAmount < 1) {
      setError("Introduce una cantidad válida de al menos 1 SC.");
      return;
    }

    if (selectedAmount > balance) {
      setError("No tienes suficiente saldo en tu billetera automática.");
      return;
    }

    setError(
      "La confirmación está desactivada mientras se configura el sistema seguro de simulaciones."
    );
  }

  function handleWithdraw() {
    setMessage("");
    setError(
      "Los retiros están desactivados mientras se configura el sistema seguro de simulaciones."
    );
  }

  return (
    <main className="page">
      <div className="container">
        <header className="topbar">
          <Link href="/investments" className="back-button">
            <span className="back-arrow">←</span>
            <span>REGRESAR</span>
          </Link>

          <div className="top-title">
            <span className="eyebrow">SG INVEST</span>
            <h1>INVERSIÓN AUTOMÁTICA</h1>
          </div>
        </header>

        <section className="hero">
          <div className="hero-content">
            <span className="hero-tag">SISTEMA AUTOMÁTICO</span>
            <h2>Haz crecer tu simulación</h2>
            <p>
              Consulta tus simulaciones y calcula resultados estimados con
              Silver Coin.
            </p>
          </div>
          <div className="hero-icon">↗</div>
        </section>

        <section className="stats">
          <article className="stat-card">
            <span>CAPITAL SIMULADO</span>
            <strong>{loading ? "..." : formatSC(totalInvested)} SC</strong>
            <small>En simulaciones activas</small>
          </article>

          <article className="stat-card wallet-stat">
            <span>BILLETERA AUTOMÁTICA</span>
            <strong>{loading ? "..." : formatSC(balance)} SC</strong>
            <small>Saldo disponible para simulación</small>
          </article>
        </section>

        <section className="actions">
          <button
            className="invest-button"
            onClick={() => {
              setShowInvestForm((current) => !current);
              setError("");
              setMessage("");
            }}
          >
            ＋ INVERTIR
          </button>

          <button className="withdraw-button" onClick={handleWithdraw}>
            ↓ RETIRAR
          </button>
        </section>

        {showInvestForm && (
          <section className="estimate-card" id="invest-form">
            <div className="section-heading">
              <div>
                <span className="card-label">NUEVA SIMULACIÓN</span>
                <h2>Calculadora de inversión</h2>
              </div>
              <button
                className="close-button"
                onClick={() => setShowInvestForm(false)}
                aria-label="Cerrar calculadora"
              >
                ×
              </button>
            </div>

            <label htmlFor="amount">Capital que deseas simular</label>

            <div className="input-wrap">
              <input
                id="amount"
                type="number"
                min="1"
                step="0.01"
                placeholder="Ejemplo: 10"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
              <span>SC</span>
            </div>

            <p className="available">
              Disponible: {formatSC(balance)} SC
            </p>

            <div className="calculation">
              <div>
                <span>Capital inicial</span>
                <strong>{formatSC(selectedAmount)} SC</strong>
              </div>

              <div>
                <span>Porcentaje estimado</span>
                <strong>{(selectedRate * 100).toFixed(0)}%</strong>
              </div>

              <div>
                <span>Ganancia estimada</span>
                <strong className="profit">
                  +{formatSC(estimatedProfit)} SC
                </strong>
              </div>

              <div className="total">
                <span>Total estimado al finalizar 30 días</span>
                <strong>{formatSC(estimatedTotal)} SC</strong>
              </div>
            </div>

            <button className="confirm-button" onClick={handleInvest}>
              CONFIRMAR SIMULACIÓN
            </button>

            <p className="simulation-note">
              Cálculo educativo ilustrativo. No representa ganancias reales ni
              garantiza resultados.
            </p>
          </section>
        )}

        {error && <div className="message error-message">{error}</div>}
        {message && <div className="message success-message">{message}</div>}

        <section className="active-section">
          <div className="section-heading">
            <div>
              <span className="card-label">TU ACTIVIDAD</span>
              <h2>Simulaciones activas</h2>
            </div>
            <span className="count">
              {investments.length} ACTIVAS
            </span>
          </div>

          {loading ? (
            <div className="empty-state">Cargando información...</div>
          ) : investments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◈</div>
              <h3>No tienes simulaciones activas</h3>
              <p>
                Pulsa el botón INVERTIR para abrir la calculadora y consultar
                los resultados estimados.
              </p>
            </div>
          ) : (
            <div className="investment-list">
              {investments.map((investment) => {
                const progress = getProgress(investment.started_at);
                const profit = getProfit(investment);
                const principal = Number(investment.principal);

                return (
                  <article className="investment-card" key={investment.id}>
                    <div className="investment-top">
                      <div>
                        <span className="card-label">CAPITAL SIMULADO</span>
                        <h3>{formatSC(principal)} SC</h3>
                      </div>
                      <span className="active-badge">ACTIVA</span>
                    </div>

                    <div className="investment-details">
                      <div>
                        <span>Porcentaje</span>
                        <strong>
                          {(Number(investment.rate) * 100).toFixed(0)}%
                        </strong>
                      </div>
                      <div>
                        <span>Ganancia estimada</span>
                        <strong className="profit">
                          +{formatSC(profit)} SC
                        </strong>
                      </div>
                      <div>
                        <span>Total estimado</span>
                        <strong>
                          {formatSC(principal + profit)} SC
                        </strong>
                      </div>
                    </div>

                    <div className="progress-info">
                      <span>Periodo de simulación</span>
                      <strong>{Math.round(progress * 100)}%</strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${progress * 100}%` }}
                      />
                    </div>

                    <small className="start-date">
                      Inicio:{" "}
                      {new Date(investment.started_at).toLocaleDateString()}
                    </small>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="rates-section">
          <div className="section-heading">
            <div>
              <span className="card-label">TABLA INFORMATIVA</span>
              <h2>Porcentajes de simulación</h2>
            </div>
          </div>

          <div className="rates-table">
            {[
              ["1 SC - 2.99 SC", "15%"],
              ["3 SC - 9.99 SC", "20%"],
              ["10 SC - 19.99 SC", "30%"],
              ["20 SC - 39.99 SC", "42%"],
              ["40 SC - 80 SC", "65%"],
              ["Más de 80 SC", "80%"],
            ].map(([range, rate]) => (
              <div className="rate-row" key={range}>
                <span>{range}</span>
                <strong>{rate}</strong>
              </div>
            ))}
          </div>
        </section>

        <footer className="disclaimer">
          <strong>IMPORTANTE</strong>
          <p>
            SG INVEST presenta una simulación educativa con unidades ficticias
            SC (Silver Coin). No se realizan inversiones ni operaciones
            financieras reales. Los porcentajes y resultados son ilustrativos
            y no representan rendimientos garantizados.
          </p>
        </footer>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .page {
          min-height: 100vh;
          padding: 24px 16px 50px;
          color: #f4f8ff;
          background:
            radial-gradient(circle at 85% 0%, #153d70 0%, transparent 30%),
            linear-gradient(145deg, #06101f, #0a192d 55%, #071323);
        }

        .container {
          width: 100%;
          max-width: 850px;
          margin: 0 auto;
        }

        .topbar {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-bottom: 28px;
        }

        .back-button {
          min-height: 46px;
          padding: 0 15px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          flex-shrink: 0;
          color: #e8f3ff;
          background: linear-gradient(145deg, #173b63, #102a49);
          border: 1px solid #3974ad;
          border-radius: 12px;
          text-decoration: none;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 0.7px;
          box-shadow: 0 5px 18px #0005;
        }

        .back-button:hover {
          background: #205080;
        }

        .back-arrow {
          font-size: 21px;
          line-height: 1;
        }

        .top-title {
          min-width: 0;
        }

        .eyebrow,
        .card-label {
          color: #68b5ff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.3px;
        }

        h1 {
          margin: 5px 0 0;
          font-size: clamp(15px, 3vw, 21px);
          font-weight: 900;
        }

        .hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 27px;
          margin-bottom: 18px;
          border: 1px solid #28517c;
          border-radius: 20px;
          background: linear-gradient(120deg, #12355c, #10243e 75%);
          box-shadow: 0 15px 35px #0003;
        }

        .hero-tag {
          color: #7ec5ff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.4px;
        }

        .hero h2 {
          margin: 10px 0 7px;
          font-size: clamp(22px, 4vw, 30px);
        }

        .hero p {
          max-width: 480px;
          margin: 0;
          color: #b5c9df;
          font-size: 13px;
          line-height: 1.6;
        }

        .hero-icon {
          width: 65px;
          height: 65px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 18px;
          background: #2563a5;
          color: #d7edff;
          font-size: 37px;
          font-weight: 900;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 18px;
        }

        .stat-card {
          padding: 20px;
          border: 1px solid #233f5d;
          border-radius: 16px;
          background: #0e2035;
        }

        .stat-card span {
          display: block;
          color: #91a9c3;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.7px;
        }

        .stat-card strong {
          display: block;
          margin: 12px 0 6px;
          font-size: clamp(19px, 4vw, 27px);
          overflow-wrap: anywhere;
        }

        .stat-card small {
          color: #829bb6;
          font-size: 11px;
        }

        .wallet-stat {
          border-color: #245c60;
          background: linear-gradient(140deg, #10343b, #102b38);
        }

        .actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
          margin-bottom: 20px;
        }

        .actions button,
        .confirm-button {
          min-height: 52px;
          border: 0;
          border-radius: 13px;
          color: white;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 0.7px;
          cursor: pointer;
        }

        .invest-button {
          background: linear-gradient(135deg, #16a36a, #087c50);
          box-shadow: 0 7px 18px #087c5033;
        }

        .withdraw-button {
          background: linear-gradient(135deg, #b84a54, #842b3c);
        }

        .estimate-card,
        .active-section,
        .rates-section {
          padding: 22px;
          margin-bottom: 20px;
          border: 1px solid #25415e;
          border-radius: 18px;
          background: #0d1e32;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .section-heading h2 {
          margin: 6px 0 0;
          font-size: 19px;
        }

        .close-button {
          width: 35px;
          height: 35px;
          border: 1px solid #35516d;
          border-radius: 10px;
          background: #172c43;
          color: #fff;
          font-size: 23px;
          cursor: pointer;
        }

        label {
          display: block;
          margin-bottom: 9px;
          color: #c5d6e8;
          font-size: 12px;
          font-weight: 700;
        }

        .input-wrap {
          display: flex;
          align-items: center;
          padding: 0 15px;
          border: 1px solid #315778;
          border-radius: 12px;
          background: #071729;
        }

        .input-wrap input {
          width: 100%;
          min-width: 0;
          height: 52px;
          border: 0;
          outline: 0;
          color: white;
          background: transparent;
          font-size: 17px;
        }

        .input-wrap span {
          color: #7fc1ff;
          font-weight: 900;
        }

        .available {
          margin: 9px 0 0;
          color: #91a9c3;
          font-size: 11px;
        }

        .calculation {
          margin: 18px 0;
          padding: 15px;
          border-radius: 14px;
          background: #091729;
        }

        .calculation > div {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 12px 0;
          color: #bdcde0;
          font-size: 12px;
          border-bottom: 1px solid #294563;
        }

        .calculation strong {
          text-align: right;
          overflow-wrap: anywhere;
        }

        .calculation .profit,
        .profit {
          color: #86efac;
        }

        .calculation .total {
          display: block;
          border: 0;
          padding-top: 18px;
        }

        .calculation .total strong {
          display: block;
          margin-top: 9px;
          color: #86efac;
          font-size: 25px;
        }

        .confirm-button {
          width: 100%;
          background: #245b91;
          cursor: pointer;
        }

        .simulation-note {
          margin: 12px 0 0;
          color: #91a9c3;
          font-size: 10px;
          line-height: 1.6;
          text-align: center;
        }

        .message {
          padding: 14px;
          margin-bottom: 18px;
          border-radius: 12px;
          font-size: 12px;
          line-height: 1.5;
        }

        .error-message {
          border: 1px solid #9a4652;
          background: #421e2a;
          color: #ffc5cd;
        }

        .success-message {
          border: 1px solid #267b59;
          background: #123c30;
          color: #a9f4c9;
        }

        .count,
        .active-badge {
          padding: 7px 10px;
          border: 1px solid #27744f;
          border-radius: 20px;
          background: #123b2d;
          color: #86efac;
          font-size: 9px;
          font-weight: 900;
          white-space: nowrap;
        }

        .empty-state {
          padding: 35px 15px;
          border: 1px dashed #34506c;
          border-radius: 14px;
          text-align: center;
          color: #9bb1c9;
        }

        .empty-icon {
          margin-bottom: 10px;
          color: #68b5ff;
          font-size: 34px;
        }

        .empty-state h3 {
          margin: 0 0 8px;
          color: #e8f3ff;
          font-size: 16px;
        }

        .empty-state p {
          max-width: 400px;
          margin: 0 auto;
          font-size: 12px;
          line-height: 1.6;
        }

        .investment-list {
          display: grid;
          gap: 13px;
        }

        .investment-card {
          padding: 17px;
          border: 1px solid #294866;
          border-radius: 14px;
          background: #10263d;
        }

        .investment-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .investment-top h3 {
          margin: 7px 0 0;
          font-size: 22px;
        }

        .investment-details {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin: 20px 0;
        }

        .investment-details span,
        .investment-details strong {
          display: block;
          font-size: 11px;
        }

        .investment-details span {
          margin-bottom: 7px;
          color: #91a9c3;
        }

        .investment-details strong {
          overflow-wrap: anywhere;
        }

        .progress-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          color: #a8bdd2;
          font-size: 11px;
        }

        .progress-track {
          height: 8px;
          overflow: hidden;
          border-radius: 10px;
          background: #071729;
        }

        .progress-fill {
          height: 100%;
          border-radius: 10px;
          background: linear-gradient(90deg, #2785d0, #53d5a2);
        }

        .start-date {
          display: block;
          margin-top: 12px;
          color: #819ab4;
          font-size: 10px;
        }

        .rates-table {
          overflow: hidden;
          border: 1px solid #294866;
          border-radius: 12px;
        }

        .rate-row {
          display: flex;
          justify-content: space-between;
          padding: 14px;
          border-bottom: 1px solid #294866;
          color: #c0d1e3;
          font-size: 12px;
        }

        .rate-row:last-child {
          border-bottom: 0;
        }

        .rate-row strong {
          color: #86efac;
        }

        .disclaimer {
          padding: 17px;
          border: 1px solid #66532e;
          border-radius: 13px;
          background: #302817;
        }

        .disclaimer strong {
          color: #f5cb76;
          font-size: 11px;
        }

        .disclaimer p {
          margin: 8px 0 0;
          color: #d8c9a8;
          font-size: 11px;
          line-height: 1.7;
        }

        @media (max-width: 520px) {
          .page {
            padding: 17px 12px 35px;
          }

          .topbar {
            gap: 10px;
          }

          .back-button {
            min-height: 43px;
            padding: 0 10px;
            gap: 6px;
            font-size: 9px;
          }

          .hero {
            padding: 20px;
          }

          .hero-icon {
            width: 48px;
            height: 48px;
            font-size: 28px;
          }

          .stat-card {
            padding: 15px;
          }

          .estimate-card,
          .active-section,
          .rates-section {
            padding: 17px;
          }

          .investment-details {
            gap: 7px;
          }

          .investment-details span,
          .investment-details strong {
            font-size: 10px;
          }
        }
      `}</style>
    </main>
  );
}
