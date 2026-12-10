
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function BankPage() {
  const router = useRouter();

  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState(true);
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

  function confirmMethod() {
    if (!selected) {
      setMessage("Selecciona un método primero.");
      return;
    }

    setMessage("Método USDT (BEP20) seleccionado en modo demostración.");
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
        padding: "30px 5%"
      }}>

        <div style={{
          padding: 22,
          borderRadius: 20,
          background: "linear-gradient(145deg, #102747, #0c203c)",
          border: "1px solid rgba(93, 178, 255, 0.2)",
          boxShadow: "0 12px 30px rgba(0,0,0,0.16)"
        }}>

          <p style={{
            fontSize: 13,
            color: "#63c5ff",
            fontWeight: 900,
            letterSpacing: 1.3,
            marginBottom: 18
          }}>
            SELECCIONE MÉTODO DE PAGO
          </p>

          <button
            type="button"
            onClick={() => {
              setSelected(true);
              setMessage("");
            }}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: 19,
              borderRadius: 16,
              background: selected
                ? "linear-gradient(120deg, #123b63, #174b78)"
                : "#102747",
              border: selected
                ? "1px solid #35baff"
                : "1px solid #31577e",
              color: "#ffffff",
              cursor: "pointer",
              textAlign: "left"
            }}
          >
            <span style={{
              display: "flex",
              alignItems: "center",
              gap: 13
            }}>
              <span style={{
                width: 45,
                height: 45,
                display: "grid",
                placeItems: "center",
                borderRadius: 12,
                background: "rgba(40, 190, 150, 0.14)",
                color: "#50e0b1",
                fontSize: 23,
                fontWeight: 900
              }}>
                ₮
              </span>

              <span>
                <strong style={{
                  display: "block",
                  fontSize: 16
                }}>
                  USDT (BEP20)
                </strong>

                <small style={{
                  display: "block",
                  color: "#9db9d7",
                  marginTop: 5,
                  fontSize: 11
                }}>
                  Método seleccionado
                </small>
              </span>
            </span>

            <span style={{
              width: 22,
              height: 22,
              borderRadius: "50%",
              border: "2px solid #50caff",
              display: "grid",
              placeItems: "center"
            }}>
              {selected && (
                <span style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  background: "#50caff"
                }} />
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={confirmMethod}
            style={{
              width: "100%",
              marginTop: 22,
              padding: 16,
              border: 0,
              borderRadius: 13,
              background: "linear-gradient(100deg, #1475e5, #20b5ee)",
              color: "#ffffff",
              fontWeight: 900,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(20, 117, 229, 0.2)"
            }}
          >
            CONFIRMAR
          </button>

          {message && (
            <p style={{
              marginTop: 15,
              padding: 12,
              borderRadius: 10,
              background: "rgba(36, 157, 222, 0.12)",
              color: "#8ed6ff",
              fontSize: 12,
              fontWeight: 700,
              lineHeight: 1.6
            }}>
              {message}
            </p>
          )}
        </div>

        <p style={{
          marginTop: 18,
          color: "#7896b8",
          fontSize: 11,
          lineHeight: 1.7,
          textAlign: "center"
        }}>
          Pantalla de demostración. No se procesan pagos reales
          ni transferencias de criptomonedas. SC es una moneda ficticia.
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
