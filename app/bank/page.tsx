
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type DemoState = {
  deposit: number;
  pending: number;
  bonusMonthly: number;
  lastTime: number;
  taskDone: boolean;
  partnerTaskDone: boolean;
  adsCount: number;
};

type Movement = {
  id: string;
  description: string;
  amount: number;
  date: string;
};

const STORAGE_PREFIX = "sg_invest_demo_v1_";

export default function BankPage() {
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState("");
  const [movements, setMovements] = useState<Movement[]>([]);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBank() {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;

      if (!active) return;

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);

      const saved = localStorage.getItem(STORAGE_PREFIX + user.id);

      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setBalance(Math.max(0, Number(parsed.deposit) || 0));
        } catch {
          setBalance(0);
        }
      }

      const savedMovements = localStorage.getItem(
        `sg_invest_movements_${user.id}`
      );

      if (savedMovements) {
        try {
          setMovements(JSON.parse(savedMovements));
        } catch {
          setMovements([]);
        }
      }

      setReady(true);
    }

    loadBank();

    return () => {
      active = false;
    };
  }, [router]);

  function saveMovement(
    description: string,
    value: number,
    newBalance: number
  ) {
    const movement: Movement = {
      id: `${Date.now()}-${Math.random()}`,
      description,
      amount: value,
      date: new Date().toISOString()
    };

    const updatedMovements = [movement, ...movements].slice(0, 30);

    setMovements(updatedMovements);
    setBalance(newBalance);

    const saved = localStorage.getItem(STORAGE_PREFIX + userId);

    let state: DemoState = {
      deposit: 0,
      pending: 0,
      bonusMonthly: 0,
      lastTime: Date.now(),
      taskDone: false,
      partnerTaskDone: false,
      adsCount: 0
    };

    if (saved) {
      try {
        state = { ...state, ...JSON.parse(saved) };
      } catch {
        // Se conservan los valores iniciales.
      }
    }

    localStorage.setItem(
      STORAGE_PREFIX + userId,
      JSON.stringify({
        ...state,
        deposit: newBalance
      })
    );

    localStorage.setItem(
      `sg_invest_movements_${userId}`,
      JSON.stringify(updatedMovements)
    );
  }

  function simulateDeposit() {
    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setMessage("Introduce una cantidad válida.");
      return;
    }

    if (value > 1000) {
      setMessage("El límite de esta prueba es 1,000 SC.");
      return;
    }

    const newBalance = balance + value;

    saveMovement("Crédito de demostración", value, newBalance);
    setAmount("");
    setMessage("Crédito ficticio registrado correctamente.");
  }

  function simulateWithdrawal() {
    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setMessage("Introduce una cantidad válida.");
      return;
    }

    if (value > balance) {
      setMessage("El saldo simulado es insuficiente.");
      return;
    }

    const newBalance = balance - value;

    saveMovement("Débito de demostración", -value, newBalance);
    setAmount("");
    setMessage("Movimiento ficticio registrado correctamente.");
  }

  if (!ready) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#07152d",
        color: "#62c7ff",
        fontWeight: 900,
        letterSpacing: 2
      }}>
        CARGANDO SG INVEST...
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      paddingBottom: 105,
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
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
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
          marginTop: 23,
          letterSpacing: -0.8
        }}>
          Banco <span style={{ color: "#45baff" }}>SC</span>
        </h1>

        <p style={{
          color: "#9bb5d3",
          fontSize: 13,
          marginTop: 7
        }}>
          Centro de operaciones de SG INVEST.
        </p>
      </header>

      <section style={{
        maxWidth: 850,
        margin: "auto",
        padding: "25px 5%"
      }}>

        {/* SALDO */}
        <div style={{
          position: "relative",
          overflow: "hidden",
          padding: 25,
          borderRadius: 24,
          background: "linear-gradient(125deg, #1261ce, #168fe8, #35c3ed)",
          boxShadow: "0 18px 40px rgba(0, 139, 255, 0.2)"
        }}>
          <div style={{
            position: "absolute",
            width: 180,
            height: 180,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.08)",
            right: -65,
            top: -85
          }} />

          <p style={{
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 1.2,
            opacity: 0.9
          }}>
            SALDO SIMULADO DISPONIBLE
          </p>

          <h2 style={{
            fontSize: 36,
            fontWeight: 900,
            marginTop: 13,
            letterSpacing: -1
          }}>
            {balance.toFixed(4)} SC
          </h2>

          <p style={{
            fontSize: 11,
            marginTop: 10,
            opacity: 0.9
          }}>
            Silver Coin · Moneda ficticia de demostración
          </p>
        </div>

        {/* MÉTODO DE PAGO */}
        <div style={{
          marginTop: 25,
          marginBottom: 14
        }}>
          <p style={{
            fontSize: 12,
            color: "#63c5ff",
            fontWeight: 900,
            letterSpacing: 1.5,
            marginBottom: 12
          }}>
            SELECCIONE MÉTODO DE PAGO
          </p>

          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: 19,
            borderRadius: 17,
            background: "linear-gradient(120deg, #102e53, #153e6b)",
            border: "1px solid #258bd0",
            boxShadow: "0 8px 25px rgba(0,0,0,0.15)"
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 13
            }}>
              <div style={{
                width: 46,
                height: 46,
                display: "grid",
                placeItems: "center",
                borderRadius: 13,
                background: "rgba(40, 190, 150, 0.14)",
                color: "#50e0b1",
                fontSize: 23,
                fontWeight: 900
              }}>
                ₮
              </div>

              <div>
                <h2 style={{
                  fontSize: 16,
                  fontWeight: 900
                }}>
                  USDT (BEP20)
                </h2>

                <p style={{
                  fontSize: 11,
                  color: "#9db9d7",
                  marginTop: 5
                }}>
                  Opción de método · Modo demostración
                </p>
              </div>
            </div>

            <div style={{
              width: 23,
              height: 23,
              borderRadius: "50%",
              border: "2px solid #50caff",
              display: "grid",
              placeItems: "center"
            }}>
              <div style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                background: "#50caff"
              }} />
            </div>
          </div>
        </div>

        {/* OPERACIONES */}
        <div style={{
          background: "linear-gradient(145deg, #102747, #0c203c)",
          border: "1px solid rgba(93, 178, 255, 0.2)",
          borderRadius: 21,
          padding: 21,
          marginTop: 20,
          boxShadow: "0 12px 30px rgba(0,0,0,0.16)"
        }}>
          <h2 style={{
            fontSize: 18,
            fontWeight: 900
          }}>
            Operaciones de demostración
          </h2>

          <p style={{
            color: "#9bb5d3",
            fontSize: 12,
            marginTop: 8,
            lineHeight: 1.7
          }}>
            Introduce una cantidad ficticia para comprobar cómo se
            actualiza tu saldo de Silver Coin.
          </p>

          <label style={{
            display: "block",
            marginTop: 21,
            marginBottom: 9,
            fontSize: 13,
            fontWeight: 800,
            color: "#dcecff"
          }}>
            Cantidad en SC
          </label>

          <input
            type="number"
            min="0.0001"
            max="1000"
            step="0.0001"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setMessage("");
            }}
            placeholder="Ejemplo: 10"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: 15,
              border: "1px solid #28517b",
              borderRadius: 13,
              outline: "none",
              fontSize: 15,
              color: "#ffffff",
              background: "#081a31"
            }}
          />

          <button
            onClick={simulateDeposit}
            style={{
              width: "100%",
              marginTop: 17,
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
            + Añadir SC de prueba
          </button>

          <button
            onClick={simulateWithdrawal}
            style={{
              width: "100%",
              marginTop: 11,
              padding: 15,
              border: "1px solid #31577e",
              borderRadius: 13,
              background: "#122d4d",
              color: "#9bd5ff",
              fontWeight: 900,
              fontSize: 14,
              cursor: "pointer"
            }}
          >
            − Restar SC de prueba
          </button>

          {message && (
            <div style={{
              marginTop: 15,
              padding: 12,
              borderRadius: 11,
              background: "rgba(36, 157, 222, 0.12)",
              border: "1px solid rgba(65, 176, 240, 0.25)",
              color: "#8ed6ff",
              fontSize: 12,
              fontWeight: 700,
              lineHeight: 1.5
            }}>
              {message}
            </div>
          )}
        </div>

        {/* HISTORIAL */}
        <div style={{
          background: "linear-gradient(145deg, #102747, #0c203c)",
          border: "1px solid rgba(93, 178, 255, 0.2)",
          borderRadius: 21,
          padding: 21,
          marginTop: 22
        }}>
          <h2 style={{
            fontSize: 18,
            fontWeight: 900,
            marginBottom: 18
          }}>
            Historial de movimientos
          </h2>

          {movements.length === 0 ? (
            <div style={{
              textAlign: "center",
              padding: "28px 10px",
              color: "#7896b8"
            }}>
              <div style={{ fontSize: 32 }}>▤</div>
              <p style={{ fontSize: 13, marginTop: 10 }}>
                Todavía no tienes movimientos de prueba.
              </p>
            </div>
          ) : (
            movements.map((movement) => (
              <div
                key={movement.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  padding: "14px 0",
                  borderBottom: "1px solid rgba(130, 180, 225, 0.12)"
                }}
              >
                <div>
                  <p style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: "#e4f2ff"
                  }}>
                    {movement.description}
                  </p>

                  <p style={{
                    fontSize: 10,
                    color: "#7896b8",
                    marginTop: 5
                  }}>
                    {new Date(movement.date).toLocaleString("es-ES")}
                  </p>
                </div>

                <strong style={{
                  color: movement.amount >= 0 ? "#50d9a3" : "#ff8291",
                  fontSize: 13,
                  whiteSpace: "nowrap"
                }}>
                  {movement.amount >= 0 ? "+" : ""}
                  {movement.amount.toFixed(4)} SC
                </strong>
              </div>
            ))
          )}
        </div>

        {/* AVISO */}
        <div style={{
          marginTop: 21,
          padding: 16,
          borderRadius: 15,
          background: "rgba(255, 190, 70, 0.09)",
          border: "1px solid rgba(255, 190, 70, 0.25)",
          color: "#f5cd83",
          fontSize: 11,
          lineHeight: 1.8
        }}>
          <strong>IMPORTANTE:</strong> USDT (BEP20) aparece únicamente
          como referencia visual. Esta página no acepta criptomonedas,
          no genera direcciones de depósito y no procesa pagos reales.
          Los SC y todos los movimientos son ficticios y locales.
        </div>
      </section>

      {/* NAVEGACIÓN */}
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
