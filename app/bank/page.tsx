
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function BankPage() {
  const router = useRouter();

  const [ready, setReady] = useState(false);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      setReady(true);
    }

    checkSession();
  }, [router]);

  const numericAmount = Number(amount);
  const validAmount =
    amount.trim() !== "" &&
    Number.isFinite(numericAmount) &&
    numericAmount >= 1 &&
    numericAmount <= 1000;

  function handleConfirm() {
    setError("");

    if (!validAmount) {
      setError("Introduce una cantidad entre 1 y 1000 USDT.");
      return;
    }

    router.push(
      `/bank/details?amount=${encodeURIComponent(
        numericAmount.toFixed(2)
      )}`
    );
  }

  if (!ready) {
    return (
      <main className="loading">
        <div className="loader" />
        <p>CARGANDO SG INVEST...</p>

        <style jsx>{`
          .loading {
            min-height: 100vh;
            background: #050b18;
            color: #55c7ff;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 18px;
            font-family: Arial, sans-serif;
            letter-spacing: 2px;
            font-size: 12px;
          }

          .loader {
            width: 38px;
            height: 38px;
            border: 3px solid #172b48;
            border-top-color: #16baff;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="background-glow glow-one" />
      <div className="background-glow glow-two" />

      <div className="container">
        <header className="header">
          <button
            className="back-button"
            onClick={() => router.push("/dashboard")}
          >
            <span>←</span>
            Regresar
          </button>

          <div className="brand">
            <div className="brand-icon">SG</div>
            <span>SG <strong>INVEST</strong></span>
          </div>
        </header>

        <section className="content">
          <div className="heading">
            <span className="eyebrow">CENTRO DE OPERACIONES</span>
            <h1>Agregar crédito</h1>
            <p>
              Selecciona el método y consulta el resumen de esta
              demostración.
            </p>
          </div>

          <div className="payment-card">
            <div className="section-title">
              <span className="number">01</span>
              <div>
                <h2>SELECCIONE MÉTODO DE PAGO</h2>
                <p>Método disponible en la demostración</p>
              </div>
            </div>

            <div className="method selected">
              <div className="method-icon">₮</div>

              <div className="method-info">
                <h3>USDT</h3>
                <p>Red BEP20 · Vista de demostración</p>
              </div>

              <div className="selected-check">✓</div>
            </div>

            <div className="divider" />

            <div className="section-title amount-title">
              <span className="number">02</span>
              <div>
                <h2>INDICA LA CANTIDAD</h2>
                <p>Introduce una cantidad para continuar</p>
              </div>
            </div>

            <label className="input-label">
              CANTIDAD ILUSTRATIVA
            </label>

            <div className="amount-input">
              <input
                type="number"
                min="1"
                max="1000"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError("");
                }}
              />
              <span>USDT</span>
            </div>

            <p className="input-hint">
              Cantidad de ejemplo: mínimo 1 y máximo 1000.
            </p>

            {amount.trim() !== "" && validAmount && (
              <div className="summary">
                <div className="summary-heading">
                  <span>RESUMEN ILUSTRATIVO</span>
                  <span className="demo-badge">DEMO</span>
                </div>

                <div className="summary-row">
                  <span>Cantidad indicada</span>
                  <strong>
                    {numericAmount.toFixed(2)} USDT
                  </strong>
                </div>

                <div className="summary-row">
                  <span>Equivalencia de ejemplo</span>
                  <strong className="sc-value">
                    {numericAmount.toFixed(2)} SC
                  </strong>
                </div>

                <div className="summary-note">
                  La equivalencia 1:1 es únicamente ilustrativa.
                  No representa un tipo de cambio ni acredita saldo.
                </div>
              </div>
            )}

            {error && <div className="error">{error}</div>}

            <button
              className="confirm-button"
              onClick={handleConfirm}
              disabled={!validAmount}
            >
              CONTINUAR
              <span>→</span>
            </button>

            <div className="security-note">
              <span>ⓘ</span>
              Esta pantalla es una demostración. No se realizan
              pagos ni se modifica el saldo de tu cuenta.
            </div>
          </div>

          <p className="footer">
            SG INVEST · SILVER COIN (SC)
          </p>
        </section>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(
              circle at 50% 0%,
              #102b50 0%,
              transparent 42%
            ),
            #050b18;
          color: #fff;
          font-family: Arial, sans-serif;
          padding: 22px 16px 40px;
        }

        .background-glow {
          position: absolute;
          width: 260px;
          height: 260px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.15;
          pointer-events: none;
        }

        .glow-one {
          background: #008cff;
          top: 180px;
          left: -150px;
        }

        .glow-two {
          background: #00d5ff;
          right: -160px;
          bottom: 80px;
        }

        .container {
          width: 100%;
          max-width: 650px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 48px;
        }

        .back-button {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 11px 15px;
          border: 1px solid #263c5d;
          border-radius: 11px;
          background: #0c192c;
          color: #d9eaff;
          font-size: 13px;
          cursor: pointer;
        }

        .back-button span {
          font-size: 20px;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 14px;
          letter-spacing: 1px;
          color: #d8eaff;
        }

        .brand strong {
          color: #35bfff;
        }

        .brand-icon {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: linear-gradient(135deg, #087cff, #00d5ff);
          font-weight: 900;
          color: white;
        }

        .heading {
          margin-bottom: 25px;
        }

        .eyebrow {
          color: #37baff;
          font-size: 10px;
          font-weight: bold;
          letter-spacing: 2px;
        }

        h1 {
          font-size: 29px;
          margin: 10px 0;
          letter-spacing: -1px;
        }

        .heading p {
          color: #8499b8;
          font-size: 13px;
          line-height: 1.6;
        }

        .payment-card {
          padding: 23px;
          border: 1px solid #203957;
          border-radius: 19px;
          background: linear-gradient(
            145deg,
            rgba(15, 31, 53, 0.98),
            rgba(7, 17, 32, 0.98)
          );
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 20px;
        }

        .number {
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #102d50;
          color: #43c2ff;
          font-size: 12px;
          font-weight: bold;
        }

        h2 {
          margin: 0 0 5px;
          font-size: 12px;
          letter-spacing: 0.6px;
        }

        .section-title p {
          margin: 0;
          color: #8195b2;
          font-size: 11px;
        }

        .method {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 16px;
          border: 1px solid #168bd8;
          border-radius: 13px;
          background: linear-gradient(
            100deg,
            rgba(0, 119, 255, 0.13),
            rgba(0, 205, 255, 0.06)
          );
        }

        .method-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #073d35;
          color: #42e3ad;
          font-size: 24px;
          font-weight: bold;
        }

        .method-info {
          flex: 1;
        }

        .method-info h3 {
          margin: 0 0 5px;
          font-size: 15px;
        }

        .method-info p {
          margin: 0;
          color: #8ba3c2;
          font-size: 11px;
        }

        .selected-check {
          color: #45d9ff;
          font-size: 20px;
          font-weight: bold;
        }

        .divider {
          height: 1px;
          background: #20334d;
          margin: 25px 0;
        }

        .amount-title {
          margin-bottom: 22px;
        }

        .input-label {
          display: block;
          color: #9db1ce;
          font-size: 10px;
          letter-spacing: 1px;
          font-weight: bold;
          margin-bottom: 10px;
        }

        .amount-input {
          display: flex;
          align-items: center;
          border: 1px solid #294565;
          border-radius: 12px;
          background: #071426;
          padding: 0 16px;
          transition: border 0.2s;
        }

        .amount-input:focus-within {
          border-color: #19aaff;
        }

        .amount-input input {
          width: 100%;
          min-width: 0;
          padding: 17px 0;
          border: none;
          outline: none;
          background: transparent;
          color: white;
          font-size: 23px;
          font-weight: bold;
        }

        .amount-input input::placeholder {
          color: #506580;
        }

        .amount-input input::-webkit-inner-spin-button,
        .amount-input input::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }

        .amount-input input[type="number"] {
          -moz-appearance: textfield;
        }

        .amount-input span {
          color: #42c4ff;
          font-size: 13px;
          font-weight: bold;
        }

        .input-hint {
          color: #7288a5;
          font-size: 10px;
          margin: 9px 0 0;
        }

        .summary {
          margin-top: 22px;
          padding: 17px;
          border: 1px solid #244766;
          border-radius: 13px;
          background: rgba(8, 28, 49, 0.8);
        }

        .summary-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 17px;
          color: #8ea9c8;
          font-size: 10px;
          letter-spacing: 1px;
          font-weight: bold;
        }

        .demo-badge {
          padding: 5px 8px;
          border-radius: 6px;
          background: #173b56;
          color: #54ceff;
          font-size: 9px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin: 13px 0;
          color: #a8bad1;
          font-size: 12px;
        }

        .summary-row strong {
          color: #fff;
          text-align: right;
        }

        .summary-row .sc-value {
          color: #45c8ff;
          font-size: 16px;
        }

        .summary-note {
          border-top: 1px solid #233d57;
          padding-top: 12px;
          margin-top: 14px;
          color: #8198b5;
          font-size: 10px;
          line-height: 1.6;
        }

        .error {
          margin-top: 15px;
          padding: 11px;
          border-radius: 9px;
          background: rgba(255, 70, 70, 0.1);
          border: 1px solid rgba(255, 90, 90, 0.3);
          color: #ff9292;
          font-size: 12px;
        }

        .confirm-button {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 23px;
          padding: 17px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(100deg, #087cff, #08bce9);
          color: white;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          box-shadow: 0 8px 25px rgba(0, 135, 255, 0.2);
        }

        .confirm-button:disabled {
          opacity: 0.35;
          cursor: not-allowed;
          box-shadow: none;
        }

        .confirm-button span {
          font-size: 19px;
        }

        .security-note {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-top: 18px;
          color: #8298b5;
          font-size: 10px;
          line-height: 1.6;
        }

        .security-note span {
          color: #39baff;
          font-size: 14px;
        }

        .footer {
          margin-top: 28px;
          text-align: center;
          color: #536985;
          font-size: 9px;
          letter-spacing: 2px;
        }

        @media (max-width: 430px) {
          .payment-card {
            padding: 18px;
          }

          .header {
            margin-bottom: 38px;
          }

          h1 {
            font-size: 26px;
          }
        }
      `}</style>
    </main>
  );
}
