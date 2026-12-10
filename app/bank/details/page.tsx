
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function PaymentDetailsPage() {
  const router = useRouter();

  const [ready, setReady] = useState(false);
  const [amount, setAmount] = useState("0");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [requestId, setRequestId] = useState("");

  const walletAddress =
    "0x67212308Dc647B93d8a15450f70cD8Ff28a02B20";

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!active) return;

        if (!session) {
          router.replace("/login");
          return;
        }

        const params = new URLSearchParams(
          window.location.search
        );

        const requestedAmount =
          params.get("amount") || "";

        const validFormat =
          /^\d+(\.\d{1,18})?$/.test(requestedAmount);

        const numericAmount = Number(requestedAmount);

        if (
          !validFormat ||
          !Number.isFinite(numericAmount) ||
          numericAmount < 1 ||
          numericAmount > 1000
        ) {
          router.replace("/bank");
          return;
        }

        setAmount(requestedAmount);

        // Crear o recuperar la reserva en Supabase.
        const { data, error: rpcError } =
          await supabase.rpc(
            "sg_create_deposit_request",
            {
              p_amount: requestedAmount,
            }
          );

        if (!active) return;

        if (rpcError) {
          setError(
            rpcError.message ||
              "No se pudo crear la reserva."
          );
          setReady(true);
          return;
        }

        if (!data || !data.success) {
          setError(
            data?.message ||
              "No se pudo reservar esta cantidad."
          );
          setReady(true);
          return;
        }

        if (
          !data.request_id ||
          !data.expires_at
        ) {
          setError(
            "La reserva no devolvió los datos necesarios. Contacta con soporte."
          );
          setReady(true);
          return;
        }

        const expiration =
          new Date(data.expires_at).getTime();

        if (
          !Number.isFinite(expiration) ||
          expiration <= Date.now()
        ) {
          setError(
            "La reserva ha vencido. Regresa e intenta nuevamente."
          );
          setReady(true);
          return;
        }

        setRequestId(data.request_id);
        setExpiresAt(data.expires_at);
        setSecondsLeft(
          Math.max(
            0,
            Math.floor(
              (expiration - Date.now()) / 1000
            )
          )
        );

        setReady(true);
      } catch {
        if (active) {
          setError(
            "Ocurrió un error al conectar con el sistema de reservas."
          );
          setReady(true);
        }
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router]);

  // Cuenta regresiva de la reserva.
  useEffect(() => {
    if (!expiresAt || error) return;

    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.ceil(
          (new Date(expiresAt).getTime() -
            Date.now()) /
            1000
        )
      );

      setSecondsLeft(remaining);
    };

    updateCountdown();

    const interval = window.setInterval(
      updateCountdown,
      1000
    );

    return () => window.clearInterval(interval);
  }, [expiresAt, error]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(
        walletAddress
      );
      setCopied(true);
      window.setTimeout(
        () => setCopied(false),
        2000
      );
    } catch {
      setCopied(false);
    }
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  const formattedTime =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}`;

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

  if (error || secondsLeft <= 0) {
    return (
      <main className="page">
        <div className="message-card">
          <div className="message-icon">
            {error ? "!" : "⌛"}
          </div>

          <h1>
            {error
              ? "No se pudo reservar"
              : "Reserva vencida"}
          </h1>

          <p>
            {error ||
              "Tu tiempo de reserva de 10 minutos ha terminado. La cantidad volverá a estar disponible cuando el sistema procese su vencimiento."}
          </p>

          <button
            onClick={() => router.push("/bank")}
          >
            VOLVER AL BANCO
          </button>
        </div>

        <style jsx>{`
          .page {
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 20px;
            background: #050b18;
            color: white;
            font-family: Arial, sans-serif;
          }

          .message-card {
            width: 100%;
            max-width: 430px;
            padding: 30px;
            text-align: center;
            border: 1px solid #29415f;
            border-radius: 18px;
            background: #0f1f35;
          }

          .message-icon {
            font-size: 42px;
            color: #42c4ff;
          }

          h1 {
            font-size: 23px;
          }

          p {
            color: #9cb1cb;
            font-size: 13px;
            line-height: 1.7;
          }

          button {
            width: 100%;
            margin-top: 20px;
            padding: 15px;
            border: none;
            border-radius: 10px;
            background: #087cff;
            color: white;
            font-weight: bold;
            cursor: pointer;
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
          <span className="eyebrow">
            SG INVEST · SILVER COIN
          </span>

          <h1>Detalles de pago</h1>
          <p>Resumen de la operación seleccionada.</p>
        </div>

        <section className="card">

          <div className="reservation">
            <div>
              <strong>RESERVA ACTIVA</strong>
              <p>Tiempo disponible para realizar el pago</p>
            </div>

            <span className="timer">
              {formattedTime}
            </span>
          </div>

          <div className="section-heading">
            <span className="number">01</span>

            <div>
              <h2>RESUMEN DE LA OPERACIÓN</h2>
              <p>Información de la operación</p>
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
              <p>Red seleccionada · BNB Smart Chain</p>
            </div>

            <span className="check">✓</span>
          </div>

          <div className="divider" />

          <div className="section-heading">
            <span className="number">02</span>

            <div>
              <h2>DIRECCIÓN DE LA BILLETERA</h2>
              <p>Dirección para recibir USDT (BEP20)</p>
            </div>
          </div>

          <div className="address-box">
            <span>{walletAddress}</span>

            <button
              onClick={copyAddress}
              className="copy-button"
            >
              {copied ? "COPIADO ✓" : "COPIAR"}
            </button>
          </div>

          <div className="qr-section">
            <h3>CÓDIGO QR DE PAGO</h3>

            <div className="qr-placeholder">
              <img
                src="/usdt-bep20-qr.png"
                alt="Código QR USDT BEP20"
                className="qr-image"
              />
            </div>

            <span className="qr-caption">
              ESCANEA EL CÓDIGO PARA REALIZAR EL PAGO
            </span>
          </div>

          <div className="status-box">
            <div className="status-icon">!</div>

            <div>
              <strong>INFORMACIÓN IMPORTANTE</strong>

              <p>
                Envía únicamente USDT por la red BNB Smart
                Chain (BEP20). No envíes otras monedas ni
                utilices otras redes. La reserva es
                temporal y vence al terminar la cuenta
                regresiva.
              </p>
            </div>
          </div>

          <div className="request-reference">
            Referencia de reserva:
            <span>{requestId}</span>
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
            Verifica la dirección y la red antes de realizar
            cualquier transferencia.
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

        .reservation {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 24px;
          padding: 15px;
          border: 1px solid #176a62;
          border-radius: 12px;
          background: rgba(13, 110, 90, 0.13);
        }

        .reservation strong {
          color: #42e3ad;
          font-size: 11px;
        }

        .reservation p {
          margin: 5px 0 0;
          color: #9cb1cb;
          font-size: 10px;
        }

        .timer {
          color: #42e3ad;
          font-size: 23px;
          font-weight: bold;
          font-variant-numeric: tabular-nums;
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
          overflow-wrap: anywhere;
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
          width: 280px;
          max-width: 100%;
          margin: auto;
          padding: 0;
          background: transparent;
          border: none;
          border-radius: 0;
          display: block;
        }

        .qr-image {
          display: block;
          width: 100%;
          height: auto;
          object-fit: contain;
          border: none;
          border-radius: 0;
          background: transparent;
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

        .request-reference {
          margin-top: 18px;
          color: #8195b2;
          font-size: 10px;
          line-height: 1.8;
        }

        .request-reference span {
          display: block;
          overflow-wrap: anywhere;
          color: #42c4ff;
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

          .address-box {
            align-items: flex-start;
          }

          .qr-placeholder {
            width: 260px;
          }

          .timer {
            font-size: 19px;
          }
        }
      `}</style>
    </main>
  );
}
