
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

    saveMovement("Depósito de demostración", value, newBalance);
    setAmount("");
    setMessage("Depósito de prueba registrado correctamente.");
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

    saveMovement("Retiro de demostración", -value, newBalance);
    setAmount("");
    setMessage("Retiro de prueba registrado correctamente.");
  }

  if (!ready) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        color: "#1762d5",
        fontWeight: 800
      }}>
        CARGANDO BANCO...
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      paddingBottom: 100,
      background: "linear-gradient(145deg, #f8fbff, #edf5ff)",
      color: "#172b45",
      fontFamily: "Arial, Helvetica, sans-serif"
    }}>
      <header style={{
        padding: "20px 5%",
        background: "#ffffff",
        borderBottom: "1px solid #e5eefb"
      }}>
        <Link href="/dashboard" style={{
          color: "#1762d5",
          fontWeight: 800,
          textDecoration: "none"
        }}>
          ← Volver al inicio
        </Link>

        <h1 style={{
          fontSize: 27,
          fontWeight: 900,
          marginTop: 18
        }}>
          Banco SC
        </h1>

        <p style={{
          color: "#718096",
          fontSize: 13,
          marginTop: 7
        }}>
          Centro de operaciones de demostración.
        </p>
      </header>

      <section style={{
        maxWidth: 850,
        margin: "auto",
        padding: "24px 5%"
      }}>
        <div style={{
          padding: 25,
          borderRadius: 23,
          color: "#ffffff",
          background: "linear-gradient(125deg, #1454bd, #3989ed, #65b4ff)",
          boxShadow: "0 15px 35px rgba(23, 98, 213, 0.18)"
        }}>
          <p style={{ fontSize: 12, opacity: 0.9 }}>
            SALDO SIMULADO DISPONIBLE
          </p>

          <h2 style={{
            fontSize: 34,
            fontWeight: 900,
            marginTop: 12
          }}>
            {balance.toFixed(4)} SC
          </h2>

          <p style={{
            fontSize: 11,
            marginTop: 10,
            opacity: 0.85
          }}>
            Silver Coin · Cuenta de demostración
          </p>
        </div>

        <div style={{
          background: "#ffffff",
          border: "1px solid #e4edfa",
          borderRadius: 20,
          padding: 20,
          marginTop: 22,
          boxShadow: "0 8px 25px rgba(30, 90, 160, 0.06)"
        }}>
          <h2 style={{
            fontSize: 18,
            fontWeight: 900
          }}>
            Operaciones de prueba
          </h2>

          <p style={{
            color: "#718096",
            fontSize: 12,
            marginTop: 7,
            lineHeight: 1.6
          }}>
            Introduce una cantidad para comprobar cómo se reflejan
            los movimientos en el saldo local de demostración.
          </p>

          <label style={{
            display: "block",
            marginTop: 20,
            marginBottom: 8,
            fontSize: 13,
            fontWeight: 700
          }}>
            Cantidad en SC
          </label>

          <input
            type="number"
            min="0.0001"
            max="1000"
            step="0.0001"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Ejemplo: 10"
            style={{
              width: "100%",
              padding: 14,
              border: "1px solid #dce8f8",
              borderRadius: 12,
              outlineColor: "#1762d5",
              fontSize: 15
            }}
          />

          <button
            onClick={simulateDeposit}
            style={{
              width: "100%",
              marginTop: 16,
              padding: 15,
              border: 0,
              borderRadius: 12,
              background: "#1762d5",
              color: "#ffffff",
              fontWeight: 800
            }}
          >
            + Probar depósito
          </button>

          <button
            onClick={simulateWithdrawal}
            style={{
              width: "100%",
              marginTop: 10,
              padding: 15,
              border: "1px solid #dce8f8",
              borderRadius: 12,
              background: "#f5f9ff",
              color: "#1762d5",
              fontWeight: 800
            }}
          >
            − Probar retiro
          </button>

          {message && (
            <p style={{
              marginTop: 15,
              color: "#1762d5",
              fontSize: 12,
              fontWeight: 700
            }}>
              {message}
            </p>
          )}
        </div>

        <div style={{
          background: "#ffffff",
          border: "1px solid #e4edfa",
          borderRadius: 20,
          padding: 20,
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
              padding: "25px 10px",
              color: "#94a3b8"
            }}>
              <div style={{ fontSize: 30 }}>▤</div>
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
                  borderBottom: "1px solid #edf2fa"
                }}
              >
                <div>
                  <p style={{
                    fontSize: 13,
                    fontWeight: 800
                  }}>
                    {movement.description}
                  </p>

                  <p style={{
                    fontSize: 10,
                    color: "#94a3b8",
                    marginTop: 5
                  }}>
                    {new Date(movement.date).toLocaleString("es-ES")}
                  </p>
                </div>

                <strong style={{
                  color: movement.amount >= 0 ? "#16865b" : "#d34b58",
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

        <div style={{
          marginTop: 20,
          padding: 15,
          borderRadius: 14,
          background: "#fff8e6",
          color: "#805b12",
          fontSize: 11,
          lineHeight: 1.7
        }}>
          <strong>Advertencia:</strong> las operaciones son simulaciones
          locales. No existe conexión bancaria, dinero real, pagos
          ni retiros de fondos.
        </div>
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
        background: "rgba(255,255,255,0.97)",
        borderTop: "1px solid #e1eafa",
        backdropFilter: "blur(12px)"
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
              color: item.href === "/bank" ? "#1762d5" : "#64748b",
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
