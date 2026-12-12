
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import SkeletonLoader from "../../components/SkeletonLoader";
import { useTheme } from "../../theme-provider";

export default function PaymentDetailsPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [ready, setReady] = useState(false);
  const [amount, setAmount] = useState("0");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [requestId, setRequestId] = useState("");
  const [paymentReceived, setPaymentReceived] = useState(false);

  const walletAddress =
    "0x67212308Dc647B93d8a15450f70cD8Ff28a02B20";

  // Crear la reserva de depósito.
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

        const params = new URLSearchParams(window.location.search);
        const requestedAmount = params.get("amount") || "";
        const validFormat = /^\d+(\.\d{1,18})?$/.test(requestedAmount);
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

        const { data, error: rpcError } = await supabase.rpc(
          "sg_create_deposit_request",
          { p_amount: requestedAmount }
        );

        if (!active) return;

        if (rpcError) {
          setError(rpcError.message || "No se pudo crear la reserva.");
          setReady(true);
          return;
        }

        if (!data || !data.success) {
          setError(data?.message || "No se pudo reservar esta cantidad.");
          setReady(true);
          return;
        }

        if (!data.request_id || !data.expires_at) {
          setError(
            "La reserva no devolvió los datos necesarios. Contacta con soporte."
          );
          setReady(true);
          return;
        }

        const expiration = new Date(data.expires_at).getTime();

        if (!Number.isFinite(expiration) || expiration <= Date.now()) {
          setError("La reserva ha vencido. Regresa e intenta nuevamente.");
          setReady(true);
          return;
        }

        setRequestId(data.request_id);
        setExpiresAt(data.expires_at);
        setSecondsLeft(
          Math.max(0, Math.floor((expiration - Date.now()) / 1000))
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

  // Actualizar la cuenta regresiva.
  useEffect(() => {
    if (!expiresAt || error) return;

    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.ceil(
          (new Date(expiresAt).getTime() - Date.now()) / 1000
        )
      );

      setSecondsLeft(remaining);
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, [expiresAt, error]);

  // Comprobar automáticamente si el depósito fue acreditado.
  useEffect(() => {
    if (!requestId || paymentReceived) return;

    let active = true;
    let checking = false;

    const checkPayment = async () => {
      if (checking) return;

      checking = true;

      try {
        const { data, error: paymentError } = await supabase
          .from("sg_deposit_payments")
          .select("id")
          .eq("request_id", requestId)
          .eq("status", "credited")
          .limit(1)
          .maybeSingle();

        if (!active || paymentError) return;

        if (data) {
          setPaymentReceived(true);
        }
      } finally {
        checking = false;
      }
    };

    checkPayment();

    const interval = window.setInterval(checkPayment, 5000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [requestId, paymentReceived]);

  // Copiar dirección.
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(
    seconds
  ).padStart(2, "0")}`;

  if (!ready) {
    return <SkeletonLoader />;
  }

  // PANTALLA DE PAGO RECIBIDO.
  if (paymentReceived) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 20,
          background: isDark
            ? "linear-gradient(145deg, #101722, #151F2D)"
            : "linear-gradient(145deg, #eaf5ff, #dcecff)",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 430,
            padding: 35,
            textAlign: "center",
            background: isDark ? "#192333" : "#ffffff",
            border: isDark ? "1px solid #303D50" : "1px solid #E0EDFF",
            borderRadius: 25,
            boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
          }}
        >
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: "50%",
              background: "#DCFCE7",
              color: "#16A34A",
              display: "grid",
              placeItems: "center",
              fontSize: 65,
              margin: "0 auto 25px",
            }}
          >
            ✅
          </div>

          <h1
            style={{
              color: "#16A34A",
              fontSize: 28,
              fontWeight: 900,
              margin: "0 0 12px",
            }}
          >
            ¡Pago recibido!
          </h1>

          <p
            style={{
              color: isDark ? "#A9B8CC" : "#526d94",
              fontSize: 15,
              lineHeight: 1.7,
              margin: 0,
            }}
          >
            Tu depósito ha sido confirmado y acreditado
            correctamente en tu billetera principal.
          </p>

          <div
            style={{
              margin: "25px 0",
              padding: 18,
              borderRadius: 15,
              background: isDark ? "#101722" : "#F0FDF4",
              border: "1px solid #86EFAC",
            }}
          >
            <strong
              style={{
                color: "#16A34A",
                fontSize: 13,
                letterSpacing: 1,
              }}
            >
              DEPÓSITO COMPLETADO
            </strong>

            <div
              style={{
                fontSize: 30,
                fontWeight: 900,
                color: isDark ? "#E8EEF8" : "#166534",
                marginTop: 10,
              }}
            >
              {amount} USDT
            </div>
          </div>

          <button
            onClick={() => router.replace("/home")}
            style={{
              width: "100%",
              padding: 17,
              border: "none",
              borderRadius: 14,
              background: "linear-gradient(135deg, #168aff, #0751d8)",
              color: "#ffffff",
              fontWeight: 900,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(22,138,255,0.3)",
            }}
          >
            REGRESAR AL MENÚ PRINCIPAL
          </button>
        </div>
      </main>
    );
  }

  // ERROR O RESERVA VENCIDA.
  if (error || secondsLeft <= 0) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 20,
          background: isDark
            ? "#101722"
            : "linear-gradient(145deg, #eaf5ff, #dcecff)",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 430,
            padding: 35,
            textAlign: "center",
            background: isDark ? "rgba(25,35,51,0.6)" : "#ffffff",
            border: isDark
              ? "1px solid #303D50"
              : "1px solid #E0EDFF",
            borderRadius: 25,
            boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
          }}
        >
          <div style={{ fontSize: 45, marginBottom: 15 }}>
            {error ? "⚠️" : "⏳"}
          </div>

          <h1
            style={{
              fontSize: 22,
              fontWeight: 900,
              color: isDark ? "#E8EEF8" : "#092b68",
              margin: "0 0 10px",
            }}
          >
            {error ? "No se pudo reservar" : "Reserva vencida"}
          </h1>

          <p
            style={{
              color: isDark ? "#A9B8CC" : "#526d94",
              fontSize: 13,
              lineHeight: 1.6,
              margin: "0 0 25px",
            }}
          >
            {error ||
              "Tu tiempo de reserva de 10 minutos ha terminado. La cantidad volverá a estar disponible cuando el sistema procese su vencimiento."}
          </p>

          <button
            onClick={() => router.push("/bank")}
            style={{
              width: "100%",
              padding: 16,
              border: "none",
              borderRadius: 14,
              background: "linear-gradient(135deg, #168aff, #0751d8)",
              color: "white",
              fontWeight: 900,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(22,138,255,0.3)",
            }}
          >
            VOLVER AL BANCO
          </button>
        </div>
      </main>
    );
  }

  // PANTALLA DE PAGO.
  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "25px 18px 40px",
        background: isDark
          ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(60,100,180,0.10), transparent 40%), linear-gradient(145deg, #101722, #151F2D 48%, #101722)"
          : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(119,190,255,0.2), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
        color: isDark ? "#E8EEF8" : "#102d5c",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <div style={{ maxWidth: 650, margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 30,
            paddingBottom: 20,
            borderBottom: isDark
              ? "1px solid #303D50"
              : "1px solid #E0EDFF",
          }}
        >
          <button
            onClick={() => router.push("/bank")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 18px",
              borderRadius: 20,
              background: isDark
                ? "rgba(32,45,64,0.8)"
                : "rgba(255,255,255,0.8)",
              border: isDark
                ? "1px solid #394A62"
                : "1px solid #9AC2FF",
              color: isDark ? "#E8EEF8" : "#0751d8",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
            }}
          >
            <span style={{ fontSize: 18, marginBottom: 2 }}>←</span>
            Regresar
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "linear-gradient(135deg, #168aff, #0751d8)",
                display: "grid",
                placeItems: "center",
                color: "#fff",
                fontWeight: 900,
                fontSize: 14,
                boxShadow: "0 4px 12px rgba(22,138,255,0.4)",
              }}
            >
              SG
            </div>

            <span
              style={{
                fontWeight: 900,
                letterSpacing: 0.5,
                color: isDark ? "#E8EEF8" : "#092b68",
                fontSize: 14,
              }}
            >
              SG <span style={{ color: "#168aff" }}>INVEST</span>
            </span>
          </div>
        </header>

        <div style={{ marginBottom: 25 }}>
          <p
            style={{
              color: isDark ? "#8BB8FF" : "#168aff",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 2,
              margin: "0 0 10px",
            }}
          >
            SG INVEST · SILVER COIN
          </p>

          <h1
            style={{
              fontSize: 34,
              fontWeight: 900,
              margin: 0,
              letterSpacing: -1,
            }}
          >
            Detalles de pago
          </h1>

          <p
            style={{
              color: isDark ? "#A9B8CC" : "#526d94",
              fontSize: 14,
              marginTop: 8,
            }}
          >
            Resumen de la operación seleccionada.
          </p>
        </div>

        <div
          style={{
            background: isDark
              ? "rgba(25,35,51,0.6)"
              : "rgba(255,255,255,0.7)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: isDark
              ? "1px solid rgba(87,149,245,0.3)"
              : "1px solid rgba(22,138,255,0.2)",
            borderRadius: 28,
            padding: "30px 25px",
            boxShadow: isDark
              ? "0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)"
              : "0 20px 40px rgba(30,85,160,0.08), inset 0 1px 0 rgba(255,255,255,1)",
          }}
        >
          {/* TIMER */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: isDark ? "rgba(15,30,45,0.8)" : "#ECFDF5",
              border: "1px solid #10B981",
              borderRadius: 18,
              padding: "18px 20px",
              marginBottom: 30,
              boxShadow: "0 0 20px rgba(16,185,129,0.1)",
            }}
          >
            <div>
              <strong
                style={{
                  color: "#10B981",
                  fontSize: 13,
                  display: "block",
                  letterSpacing: 0.5,
                }}
              >
                RESERVA ACTIVA
              </strong>

              <span
                style={{
                  color: isDark ? "#A9B8CC" : "#64748b",
                  fontSize: 12,
                }}
              >
                Tiempo disponible para realizar el pago
              </span>
            </div>

            <div
              style={{
                fontSize: 26,
                fontWeight: 900,
                color: "#10B981",
                fontFamily: "monospace",
                letterSpacing: 2,
              }}
            >
              {formattedTime}
            </div>
          </div>

          {/* PASO 01 */}
          <div
            style={{
              display: "flex",
              gap: 15,
              marginBottom: 20,
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: isDark
                  ? "rgba(22,138,255,0.15)"
                  : "#EAF3FF",
                display: "grid",
                placeItems: "center",
                color: isDark ? "#8BB8FF" : "#0751d8",
                fontWeight: 900,
                fontSize: 15,
                flexShrink: 0,
              }}
            >
              01
            </div>

            <div style={{ flex: 1 }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: 14,
                  fontWeight: 900,
                  textAlign: "right",
                  letterSpacing: 0.5,
                }}
              >
                RESUMEN DE LA OPERACIÓN
              </h3>

              <p
                style={{
                  margin: "4px 0 0",
                  color: isDark ? "#A9B8CC" : "#64748b",
                  fontSize: 12,
                  textAlign: "right",
                }}
              >
                Información de la operación
              </p>
            </div>
          </div>

          <div
            style={{
              border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1",
              borderRadius: 18,
              padding: 20,
              marginBottom: 15,
            }}
          >
            <span
              style={{
                color: isDark ? "#8291A8" : "#64748b",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1,
              }}
            >
              CANTIDAD INDICADA
            </span>

            <div style={{ fontSize: 32, fontWeight: 900, margin: "8px 0 15px" }}>
              {amount} USDT
            </div>

            <hr
              style={{
                border: "none",
                height: 1,
                background: isDark ? "#303D50" : "#E2E8F0",
                margin: "15px 0",
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  color: isDark ? "#A9B8CC" : "#64748b",
                  fontSize: 13,
                }}
              >
                Equivalencia ilustrativa
              </span>

              <span
                style={{
                  color: "#168aff",
                  fontWeight: 900,
                  fontSize: 16,
                }}
              >
                {amount} SC
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1",
              borderRadius: 18,
              padding: "15px 20px",
              marginBottom: 25,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #1A8F5F, #0E5C3B)",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="#ffffff"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.5 14.5h-3v-2h3v2zm0-4h-3v-3.5h-2.5v-2h8v2h-2.5v3.5z" />
                </svg>
              </div>

              <div>
                <strong style={{ fontSize: 14, display: "block" }}>
                  USDT (BEP20)
                </strong>

                <span
                  style={{
                    color: isDark ? "#A9B8CC" : "#64748b",
                    fontSize: 11,
                  }}
                >
                  Red seleccionada · BNB Smart Chain
                </span>
              </div>
            </div>

            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#168aff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>

          <hr
            style={{
              border: "none",
              height: 1,
              background: isDark ? "#303D50" : "#E2E8F0",
              margin: "25px 0",
            }}
          />

          {/* PASO 02 */}
          <div
            style={{
              display: "flex",
              gap: 15,
              marginBottom: 20,
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: isDark
                  ? "rgba(22,138,255,0.15)"
                  : "#EAF3FF",
                display: "grid",
                placeItems: "center",
                color: isDark ? "#8BB8FF" : "#0751d8",
                fontWeight: 900,
                fontSize: 15,
                flexShrink: 0,
              }}
            >
              02
            </div>

            <div style={{ flex: 1 }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: 14,
                  fontWeight: 900,
                  textAlign: "right",
                  letterSpacing: 0.5,
                }}
              >
                DIRECCIÓN DE LA BILLETERA
              </h3>

              <p
                style={{
                  margin: "4px 0 0",
                  color: isDark ? "#A9B8CC" : "#64748b",
                  fontSize: 12,
                  textAlign: "right",
                }}
              >
                Dirección para recibir USDT (BEP20)
              </p>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
              border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1",
              borderRadius: 18,
              padding: "10px 10px 10px 20px",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontFamily: "monospace",
                color: isDark ? "#E8EEF8" : "#102d5c",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                flex: 1,
              }}
            >
              {walletAddress}
            </span>

            <button
              onClick={copyAddress}
              style={{
                background: "linear-gradient(135deg, #168aff, #0751d8)",
                color: "#fff",
                border: "none",
                borderRadius: 12,
                padding: "12px 18px",
                fontWeight: 900,
                fontSize: 12,
                cursor: "pointer",
                boxShadow: "0 4px 10px rgba(22,138,255,0.3)",
                transition: "all 0.2s",
              }}
            >
              {copied ? "¡COPIADO!" : "COPIAR"}
            </button>
          </div>

          {/* QR */}
          <div
            style={{
              marginTop: 30,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <h3
              style={{
                margin: "0 0 15px",
                fontSize: 12,
                fontWeight: 900,
                letterSpacing: 1,
              }}
            >
              CÓDIGO QR DE PAGO
            </h3>

            <div
              style={{
                background: "#fff",
                padding: 15,
                borderRadius: 20,
                boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
              }}
            >
              <img
                src="/usdt-bep20-qr.png"
                alt="Código QR USDT BEP20"
                style={{
                  display: "block",
                  width: "100%",
                  maxWidth: 220,
                  height: "auto",
                  objectFit: "contain",
                }}
              />
            </div>

            <span
              style={{
                marginTop: 12,
                color: isDark ? "#8291A8" : "#64748b",
                fontSize: 10,
                letterSpacing: 1,
              }}
            >
              ESCANEA EL CÓDIGO PARA REALIZAR EL PAGO
            </span>
          </div>

          {/* INFORMACIÓN */}
          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-start",
              marginTop: 25,
              padding: 15,
              border: isDark ? "1px solid #66512A" : "1px solid #FDE68A",
              borderRadius: 14,
              background: isDark ? "rgba(120,83,18,0.12)" : "#FFFBEB",
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
                borderRadius: "50%",
                background: isDark ? "#73521D" : "#F59E0B",
                color: "white",
                fontWeight: 900,
                fontSize: 14,
              }}
            >
              !
            </div>

            <div>
              <strong
                style={{
                  color: isDark ? "#FFD27B" : "#B45309",
                  fontSize: 11,
                  letterSpacing: 0.5,
                }}
              >
                INFORMACIÓN IMPORTANTE
              </strong>

              <p
                style={{
                  margin: "6px 0 0",
                  color: isDark ? "#A9A9A9" : "#78350F",
                  fontSize: 11,
                  lineHeight: 1.6,
                }}
              >
                Envía únicamente USDT por la red BNB Smart Chain (BEP20).
                No envíes otras monedas ni utilices otras redes.
                La reserva es temporal y vence al terminar la cuenta regresiva.
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: 18,
              color: isDark ? "#8195B2" : "#64748b",
              fontSize: 11,
              lineHeight: 1.8,
            }}
          >
            Referencia de reserva:
            <br />

            <span
              style={{
                color: "#168aff",
                fontWeight: 700,
                overflowWrap: "anywhere",
              }}
            >
              {requestId}
            </span>
          </div>

          <button
            onClick={() => router.push("/bank")}
            style={{
              width: "100%",
              marginTop: 25,
              padding: 17,
              border: isDark
                ? "1px solid #394A62"
                : "1px solid #9AC2FF",
              borderRadius: 16,
              background: isDark ? "rgba(32,45,64,0.5)" : "#EAF3FF",
              color: isDark ? "#E8EEF8" : "#0751d8",
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: 1,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            VOLVER AL RESUMEN
          </button>

          <p
            style={{
              marginTop: 20,
              color: isDark ? "#647C99" : "#94a3b8",
              textAlign: "center",
              fontSize: 10,
              lineHeight: 1.8,
              letterSpacing: 1,
            }}
          >
            SG INVEST · SILVER COIN (SC)
            <br />
            Verifica la dirección y la red antes de realizar cualquier transferencia.
          </p>
        </div>
      </div>
    </main>
  );
}
