
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function PaymentDetailsPage() {
  const router = useRouter();

  const [ready, setReady] = useState(false);
  const [amount, setAmount] = useState("0.00");
  const [copied, setCopied] = useState(false);

  const demoAddress = "SG-DEMO-WALLET-NO-TRANSFERIR";

  useEffect(() => {
    async function initialize() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const requestedAmount = Number(params.get("amount"));

      if (
        !Number.isFinite(requestedAmount) ||
        requestedAmount < 1 ||
        requestedAmount > 1000
      ) {
        router.replace("/bank");
        return;
      }

      setAmount(requestedAmount.toFixed(2));
      setReady(true);
    }

    initialize();
  }, [router]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(demoAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (!ready) {
    return (
      <main className="loading">
        <div className="loader" />
        <p>CARGANDO SG INVEST...</p>

        <style jsx>{`
          .loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 18px;
            background: #050b18;
            color: #42c4ff;
            font: 12px Arial;
            letter-spacing: 2px;
          }

          .loader {
            width: 38px;
            height: 38px;
            border: 3px solid #20334d;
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
      <div className="container">
        <header className="header">
          <button
            className="back-button"
            onClick={() => router.push("/bank")}
          >
            ← Regresar
          </button>

          <div className="brand">
            <div className="logo">SG</div>
            <span>SG <strong>INVEST</strong></span>
          </div>
        </header>

        <div className="heading">
          <span className="eyebrow">SG INVEST · SILVER COIN</span>
          <h1>Detalles de pago</h1>
          <p>Resumen de la operación seleccionada.</p>
        </div>

        <section className="card">
          <div className="section-heading">
            <span className="number">01</span>
            <div>
              <h2>RESUMEN DE LA OPERACIÓN</h2>
              <p>Información de esta demostración</p>
            </div>
          </div>

          <div className="amount-box">
            <span>CANTIDAD INDICADA</span>
            <h3>{amount} USDT</h3>

            <div className="amount-divider" />

            <div className="equivalence">
              <span>Equivalencia ilustrativa</span>
              <strong>{amount} SC</strong>
            </div>
          </div>

          <div className="method">
            <div className="usdt-icon">₮</div>
            <div>
              <strong>USDT (BEP20)</strong>
              <p>Red seleccionada · Demostración</p>
            </div>
            <span className="check">✓</span>
          </div>

          <div className="divider" />

          <div className="section-heading">
            <span className="number">02</span>
            <div>
              <h2>DIRECCIÓN DE LA BILLETERA</h2>
              <p>Dirección de ejemplo no funcional</p>
            </div>
          </div>

          <div className="address-box">
            <span>{demoAddress}</span>

            <button onClick={copyAddress} className="copy-button">
              {copied ? "COPIADO ✓" : "COPIAR"}
            </button>
          </div>

          <div className="qr-section">
            <h3>CÓDIGO QR</h3>

            <div className="qr-placeholder">
              <div className="qr-decoration">
                <div className="qr-center">
                  <span>SG</span>
                  <strong>DEMO</strong>
                </div>
              </div>
            </div>

            <span className="qr-caption">
              QR ILUSTRATIVO · NO FUNCIONAL
            </span>
          </div>

          <div className="status-box">
            <div className="status-icon">!</div>
            <div>
              <strong>OPERACIÓN DE DEMOSTRACIÓN</strong>
              <p>No se ha realizado ningún pago ni se ha acreditado saldo.</p>
            </div>
          </div>

          <button
            className="back-main"
            onClick={() => router.push("/bank")}
          >
            VOLVER AL RESUMEN
          </button>

          <p className="disclaimer">
            SG INVEST · SILVER COIN (SC)
            <br />
            Equivalencias y datos exclusivamente ilustrativos.
          </p>
        </section>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .page {
          min-height: 100vh;
          padding: 22px 16px 45px;
          background:
            radial-gradient(
              circle at 50% 0%,
              #102b50,
              transparent 43%
            ),
            #050b18;
          color: white;
          font-family: Arial, sans-serif;
        }

        .container {
          max-width: 650px;
          margin: auto;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 45px;
        }

        .back-button {
          padding: 11px 14px;
          border: 1px solid #29415f;
          border-radius: 10px;
          background: #0c192c;
          color: white;
          font-size: 12px;
          cursor: pointer;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 13px;
          letter-spacing: 1px;
        }

        .brand strong {
          color: #42c4ff;
        }

        .logo {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: linear-gradient(135deg, #087cff, #00d5ff);
          font-weight: 900;
        }

        .heading {
          margin-bottom: 24px;
        }

        .eyebrow {
          color: #42c4ff;
          font-size: 10px;
          letter-spacing: 2px;
          font-weight: bold;
        }

        h1 {
          margin: 10px 0;
          font-size: 29px;
        }

        .heading p {
          color: #8499b8;
          font-size: 13px;
        }

        .card {
          padding: 23px;
          border: 1px solid #203957;
          border-radius: 19px;
          background: linear-gradient(145deg, #0f1f35, #071120);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }

        .section-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 19px;
        }

        .number {
          width: 35px;
          height: 35px;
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
          letter-spacing: 0.5px;
        }

        .section-heading p {
          margin: 0;
          color: #8195b2;
          font-size: 11px;
        }

        .amount-box {
          padding: 19px;
          border: 1px solid #245078;
          border-radius: 13px;
          background: #0a1b30;
        }

        .amount-box > span {
          color: #8fa9c8;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .amount-box h3 {
          margin: 10px 0;
          font-size: 30px;
          color: white;
        }

        .amount-divider {
          height: 1px;
          background: #29415d;
          margin: 15px 0;
        }

        .equivalence {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 12px;
          color: #9cb1cb;
        }

        .equivalence strong {
          color: #43c4ff;
          font-size: 16px;
        }

        .method {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px;
          margin-top: 17px;
          border: 1px solid #245078;
          border-radius: 12px;
          background: #0b2037;
        }

        .usdt-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: #073d35;
          color: #42e3ad;
          font-size: 23px;
        }

        .method div:nth-child(2) {
          flex: 1;
        }

        .method strong {
          font-size: 13px;
        }

        .method p {
          margin: 5px 0 0;
          color: #8ba3c2;
          font-size: 10px;
        }

        .check {
          color: #42c4ff;
          font-size: 19px;
        }

        .divider {
          height: 1px;
          background: #20334d;
          margin: 25px 0;
        }

        .address-box {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px;
          border: 1px solid #294565;
          border-radius: 12px;
          background: #071426;
        }

        .address-box span {
          flex: 1;
          min-width: 0;
          overflow-wrap: anywhere;
          color: #dceaff;
          font-size: 11px;
          line-height: 1.6;
        }

        .copy-button {
          flex-shrink: 0;
          padding: 10px 12px;
          border: none;
          border-radius: 8px;
          background: #087cff;
          color: white;
          font-size: 10px;
          font-weight: bold;
          cursor: pointer;
        }

        .qr-section {
          margin-top: 27px;
          text-align: center;
        }

        .qr-section h3 {
          margin: 0 0 17px;
          font-size: 12px;
          letter-spacing: 1px;
        }

        .qr-placeholder {
          width: 210px;
          height: 210px;
          margin: auto;
          display: grid;
          place-items: center;
          border: 9px solid white;
          border-radius: 5px;
          background: #eaf4ff;
        }

        .qr-decoration {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          background:
            repeating-linear-gradient(
              45deg,
              #a7bad0 0px,
              #a7bad0 5px,
              #eaf4ff 5px,
              #eaf4ff 10px
            );
        }

        .qr-center {
          width: 95px;
          height: 95px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          border: 2px solid #168bd8;
          border-radius: 12px;
          background: #071b31;
          color: white;
        }

        .qr-center span {
          font-size: 26px;
          font-weight: 900;
          color: #42c4ff;
        }

        .qr-center strong {
          font-size: 12px;
          letter-spacing: 2px;
        }

        .qr-caption {
          display: block;
          margin-top: 12px;
          color: #8fa9c8;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .status-box {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          margin-top: 25px;
          padding: 15px;
          border: 1px solid #66512a;
          border-radius: 12px;
          background: rgba(120, 83, 18, 0.12);
        }

        .status-icon {
          width: 28px;
          height: 28px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #73521d;
          color: white;
          font-weight: bold;
        }

        .status-box strong {
          color: #ffd27b;
          font-size: 10px;
        }

        .status-box p {
          margin: 6px 0 0;
          color: #a9a9a9;
          font-size: 10px;
          line-height: 1.6;
        }

        .back-main {
          width: 100%;
          margin-top: 23px;
          padding: 16px;
          border: none;
          border-radius: 11px;
          background: linear-gradient(100deg, #087cff, #08bce9);
          color: white;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
        }

        .disclaimer {
          margin-top: 20px;
          color: #647c99;
          text-align: center;
          font-size: 9px;
          line-height: 1.8;
          letter-spacing: 1px;
        }

        @media (max-width: 430px) {
          .card {
            padding: 17px;
          }

          .header {
            margin-bottom: 35px;
          }
        }
      `}</style>
    </main>
  );
}
