
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function BankPage() {
  const router = useRouter();

  const [ready, setReady] = useState(false);
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<"selection" | "review" | "success">("selection");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const { data } = await supabase.auth.getSession();

      if (!active) return;

      if (!data.session?.user) {
        router.replace("/login");
        return;
      }

      setReady(true);
    }

    checkSession();

    return () => {
      active = false;
    };
  }, [router]);

  const value = Number(amount);
  const validAmount =
    amount.trim() !== "" &&
    Number.isFinite(value) &&
    value > 0 &&
    value <= 1000;

  function confirmAmount() {
    if (!validAmount) {
      setMessage("Introduce una cantidad válida entre 0.01 y 1,000.");
      return;
    }

    setMessage("");
    setStep("review");
  }

  function finishDemo() {
    setStep("success");
  }

  function resetPage() {
    setAmount("");
    setMessage("");
    setStep("selection");
  }

  if (!ready) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#07152d",
        color: "#62c7ff",
        fontWeight: 900
      }}>
        CARGANDO SG INVEST...
      </main>
    );
  }

  const panel = {
    background: "linear-gradient(145deg, #102747, #0c203c)",
    border: "1px solid rgba(93, 178, 255, 0.2)",
    borderRadius: 20,
    padding: 21,
    boxShadow: "0 12px 30px rgba(0,0,0,0.16)"
  } as const;

  const primaryButton = {
    width: "100%",
    padding: 16,
    border: 0,
    borderRadius: 13,
    background: "linear-gradient(100deg, #1475e5, #20b5ee)",
    color: "#ffffff",
    fontWeight: 900,
    fontSize: 14,
    cursor: "pointer"
  } as const;

  return (
    <main style={{
      minHeight: "100vh",
      paddingBottom: 100,
      background: "linear-gradient(145deg, #07152d, #0b2345 55%, #102f58)",
      color: "#ffffff",
      fontFamily: "Arial, Helvetica, sans-serif"
    }}>

      <header style={{
        padding: "22px 5% 25px",
        background: "rgba(5, 17, 38, 0.85)",
        borderBottom: "1px solid rgba(93, 178, 255, 0.18)"
      }}>
        <Link href="/dashboard" style={{
          display: "inline-block",
          padding: "10px 15px",
          border: "1px solid rgba(91, 181, 255, 0.4)",
          borderRadius: 12,
          color: "#76caff",
          fontWeight: 800,
          fontSize: 13,
          textDecoration: "none",
          background: "rgba(30, 115, 210, 0.12)"
        }}>
          ← Volver al inicio
        </Link>

        <h1 style={{
          fontSize: 29,
          fontWeight: 900,
          marginTop: 23
        }}>
          Banco <span style={{ color: "#45baff" }}>SC</span>
        </h1>

        <p style={{
          color: "#9bb5d3",
          fontSize: 13,
          marginTop: 7
        }}>
          Selecciona tu método de pago.
        </p>
      </header>

      <section style={{
        maxWidth: 650,
        margin: "auto",
        padding: "28px 5%"
      }}>

        {step === "selection" && (
          <>
            <div style={panel}>
              <p style={{
                fontSize: 12,
                color: "#63c5ff",
                fontWeight: 900,
                letterSpacing: 1.4,
                marginBottom: 17
              }}>
                SELECCIONE MÉTODO DE PAGO
              </p>

              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: 17,
                borderRadius: 15,
                background: "#153e65",
                border: "1px solid #35baff"
              }}>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 13
                }}>
                  <div style={{
                    width: 45,
                    height: 45,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 12,
                    background: "rgba(40,190,150,0.14)",
                    color: "#50e0b1",
                    fontSize: 23,
                    fontWeight: 900
                  }}>
                    ₮
                  </div>

                  <div>
                    <strong style={{ fontSize: 16 }}>
                      USDT (BEP20)
                    </strong>
                    <p style={{
                      color: "#9db9d7",
                      fontSize: 11,
                      marginTop: 5
                    }}>
                      Método seleccionado
                    </p>
                  </div>
                </div>

                <span style={{
                  color: "#50caff",
                  fontSize: 21
                }}>
                  ✓
                </span>
              </div>
            </div>

            <div style={{
              ...panel,
              marginTop: 20
            }}>
              <p style={{
                fontSize: 12,
                color: "#63c5ff",
                fontWeight: 900,
                letterSpacing: 1.2,
                marginBottom: 17
              }}>
                RESUMEN DE LA OPERACIÓN
              </p>

              <div style={{
                padding: 18,
                borderRadius: 15,
                background: "#081a31",
                border: "1px solid #28517b"
              }}>
                <h2 style={{
                  fontSize: 29,
                  fontWeight: 900,
                  color: "#ffffff"
                }}>
                  {validAmount ? value.toFixed(2) : "0.00"} USDT
                </h2>

                <p style={{
                  fontSize: 11,
                  color: "#9bb5d3",
                  marginTop: 5
                }}>
                  USDT BEP20 a enviar (demostración)
                </p>

                <div style={{
                  height: 1,
                  background: "#315477",
                  margin: "17px 0"
                }} />

                <p style={{
                  fontSize: 12,
                  color: "#9bb5d3"
                }}>
                  Recibes
                </p>

                <h2 style={{
                  fontSize: 29,
                  fontWeight: 900,
                  color: "#50d9b0",
                  marginTop: 6
                }}>
                  {validAmount ? value.toFixed(2) : "0.00"} SC
                </h2>
              </div>

              <label style={{
                display: "block",
                marginTop: 21,
                marginBottom: 9,
                fontSize: 13,
                fontWeight: 800
              }}>
                Cantidad que deseas enviar
              </label>

              <div style={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #31577e",
                borderRadius: 13,
                background: "#081a31",
                padding: "0 14px"
              }}>
                <input
                  type="number"
                  min="0.01"
                  max="1000"
                  step="0.01"
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value);
                    setMessage("");
                  }}
                  placeholder="Ejemplo: 10"
                  style={{
                    width: "100%",
                    padding: 16,
                    border: 0,
                    outline: "none",
                    background: "transparent",
                    color: "#ffffff",
                    fontSize: 17,
                    fontWeight: 700
                  }}
                />

                <strong style={{
                  color: "#62c7ff",
                  fontSize: 13
                }}>
                  USDT
                </strong>
              </div>

              <p style={{
                color: "#7896b8",
                fontSize: 10,
                marginTop: 9
              }}>
                Límite de demostración: 0.01 a 1,000 USDT.
              </p>

              {message && (
                <p style={{
                  color: "#ff9ba5",
                  fontSize: 12,
                  marginTop: 12,
                  fontWeight: 700
                }}>
                  {message}
                </p>
              )}

              <button
                onClick={confirmAmount}
                style={{
                  ...primaryButton,
                  marginTop: 21
                }}
              >
                CONFIRMAR
              </button>
            </div>
          </>
        )}

        {step === "review" && (
          <div style={panel}>
            <div style={{
              textAlign: "center",
              fontSize: 35,
              marginBottom: 12
            }}>
              <span style={{ color: "#50caff" }}>◎</span>
            </div>

            <h2 style={{
              textAlign: "center",
              fontSize: 21,
              fontWeight: 900
            }}>
              Revisar operación
            </h2>

            <p style={{
              textAlign: "center",
              color: "#9bb5d3",
              fontSize: 12,
              marginTop: 8
            }}>
              Comprueba los datos de tu demostración.
            </p>

            <div style={{
              marginTop: 24,
              padding: 17,
              borderRadius: 14,
              background: "#081a31"
            }}>
              <p style={{ color: "#9bb5d3", fontSize: 12 }}>
                Método seleccionado
              </p>
              <strong style={{
                display: "block",
                marginTop: 7,
                fontSize: 16
              }}>
                USDT (BEP20)
              </strong>

              <div style={{
                height: 1,
                background: "#315477",
                margin: "17px 0"
              }} />

              <p style={{ color: "#9bb5d3", fontSize: 12 }}>
                Cantidad ilustrativa
              </p>
              <h2 style={{
                color: "#ffffff",
                fontSize: 25,
                marginTop: 6
              }}>
                {value.toFixed(2)} USDT
              </h2>

              <div style={{
                height: 1,
                background: "#315477",
                margin: "17px 0"
              }} />

              <p style={{ color: "#9bb5d3", fontSize: 12 }}>
                Recibirías en la simulación
              </p>
              <h2 style={{
                color: "#50d9b0",
                fontSize: 25,
                marginTop: 6
              }}>
                {value.toFixed(2)} SC
              </h2>
            </div>

            <button
              onClick={finishDemo}
              style={{
                ...primaryButton,
                marginTop: 22
              }}
            >
              CONFIRMAR DEMOSTRACIÓN
            </button>

            <button
              onClick={() => setStep("selection")}
              style={{
                width: "100%",
                marginTop: 11,
                padding: 15,
                borderRadius: 13,
                border: "1px solid #31577e",
                background: "#122d4d",
                color: "#9bd5ff",
                fontWeight: 900,
                cursor: "pointer"
              }}
            >
              ← VOLVER Y EDITAR
            </button>
          </div>
        )}

        {step === "success" && (
          <div style={{
            ...panel,
            textAlign: "center"
          }}>
            <div style={{
              width: 65,
              height: 65,
              margin: "0 auto 17px",
              display: "grid",
              placeItems: "center",
              borderRadius: "50%",
              background: "rgba(80,217,176,0.13)",
              color: "#50d9b0",
              fontSize: 32
            }}>
              ✓
            </div>

            <h2 style={{
              fontSize: 22,
              fontWeight: 900
            }}>
              Demostración confirmada
            </h2>

            <p style={{
              color: "#9bb5d3",
              fontSize: 13,
              marginTop: 12,
              lineHeight: 1.7
            }}>
              Has confirmado la selección de USDT (BEP20)
              en modo demostración.
            </p>

            <div style={{
              marginTop: 22,
              padding: 18,
              borderRadius: 14,
              background: "#081a31"
            }}>
              <h2 style={{
                color: "#50d9b0",
                fontSize: 27
              }}>
                {value.toFixed(2)} SC
              </h2>
              <p style={{
                color: "#9bb5d3",
                fontSize: 11,
                marginTop: 6
              }}>
                Cantidad ilustrativa
              </p>
            </div>

            <button
              onClick={resetPage}
              style={{
                ...primaryButton,
                marginTop: 22
              }}
            >
              VOLVER AL BANCO
            </button>
          </div>
        )}

        <p style={{
          marginTop: 20,
          color: "#7896b8",
          fontSize: 11,
          lineHeight: 1.8,
          textAlign: "center"
        }}>
          SG INVEST utiliza Silver Coin (SC) ficticios.
          Esta pantalla es una simulación educativa:
          no recibe criptomonedas ni procesa pagos reales.
        </p>
      </section>

      <nav style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        display: "flex",
        justifyContent: "space-around",
        padding: "13px 5% calc(13px + env(safe-area-inset-bottom))",
        background: "rgba(5, 17, 38, 0.97)",
        borderTop: "1px solid rgba(93, 178, 255, 0.2)",
        backdropFilter: "blur(15px)"
      }}>
        {[
          { href: "/tasks", icon: "✓", label: "Tareas" },
          { href: "/bank", icon: "▤", label: "Banco" },
          { href: "/dashboard", icon: "⌂", label: "Home" },
          { href: "/profile", icon: "◎", label: "Perfil" },
          { href: "/friends", icon: "♧", label: "Amigos" }
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            style={{
              color: item.href === "/bank" ? "#50caff" : "#7896b8",
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 700
            }}
          >
            <span style={{ fontSize: 21 }}>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
