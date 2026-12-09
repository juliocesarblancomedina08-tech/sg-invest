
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

const INITIAL_STATE: DemoState = {
  deposit: 0,
  pending: 0,
  bonusMonthly: 0,
  lastTime: Date.now(),
  taskDone: false,
  partnerTaskDone: false,
  adsCount: 0
};

const formatSC = (value: number) =>
  `${value.toFixed(4)} SC`;

export default function DashboardPage() {
  const router = useRouter();

  const [userEmail, setUserEmail] = useState("");
  const [state, setState] = useState<DemoState>(INITIAL_STATE);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    let interval: ReturnType<typeof setInterval> | undefined;
    let storageKey = "";

    async function initialize() {
      const { data } = await supabase.auth.getSession();

      if (!active) return;

      const user = data.session?.user;

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserEmail(user.email || "");
      storageKey = `sg_invest_demo_v1_${user.id}`;

      let savedState = INITIAL_STATE;

      try {
        const saved = localStorage.getItem(storageKey);

        if (saved) {
          const parsed = JSON.parse(saved);

          savedState = {
            ...INITIAL_STATE,
            ...parsed,
            deposit: Math.max(0, Number(parsed.deposit) || 0),
            pending: Math.max(0, Number(parsed.pending) || 0),
            bonusMonthly: Math.max(0, Number(parsed.bonusMonthly) || 0),
            lastTime: Number(parsed.lastTime) || Date.now()
          };
        }
      } catch {
        savedState = { ...INITIAL_STATE, lastTime: Date.now() };
      }

      if (!active) return;

      setState(savedState);
      setReady(true);

      interval = setInterval(() => {
        setState((previous) => {
          const now = Date.now();
          const elapsed = Math.min(
            Math.max(0, now - previous.lastTime),
            24 * 60 * 60 * 1000
          );

          const monthlyGeneration =
            previous.deposit * 1.5 + previous.bonusMonthly;

          const dailyGeneration = monthlyGeneration / 30;

          const newPending =
            previous.pending +
            dailyGeneration * (elapsed / (24 * 60 * 60 * 1000));

          const updated: DemoState = {
            ...previous,
            pending: newPending,
            lastTime: now
          };

          localStorage.setItem(storageKey, JSON.stringify(updated));

          return updated;
        });
      }, 1000);
    }

    initialize();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && active) {
        router.replace("/login");
      }
    });

    return () => {
      active = false;
      if (interval) clearInterval(interval);
      subscription.unsubscribe();
    };
  }, [router]);

  async function transferPending() {
    if (state.pending < 0.001) {
      setMessage("Necesitas al menos 0.001 SC de saldo pendiente.");
      return;
    }

    const updated = {
      ...state,
      deposit: state.deposit + state.pending,
      pending: 0,
      lastTime: Date.now()
    };

    setState(updated);

    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user?.id;

    if (userId) {
      localStorage.setItem(
        `sg_invest_demo_v1_${userId}`,
        JSON.stringify(updated)
      );
    }

    setMessage("Transferencia de prueba completada.");
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const monthlyGeneration =
    state.deposit * 1.5 + state.bonusMonthly;

  const dailyGeneration = monthlyGeneration / 30;
  const hourlyGeneration = dailyGeneration / 24;

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e4edfa",
    borderRadius: 20,
    padding: 20,
    boxShadow: "0 8px 25px rgba(30, 90, 160, 0.06)"
  } as const;

  const navStyle = {
    color: "#64748b",
    textDecoration: "none",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    gap: 5,
    fontSize: 11,
    fontWeight: 700
  };

  if (!ready) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#f4f8ff",
        color: "#1762d5",
        fontWeight: 800
      }}>
        CARGANDO SG INVEST...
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
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#ffffff",
        borderBottom: "1px solid #e5eefb"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <div style={{
            width: 43,
            height: 43,
            borderRadius: 14,
            background: "linear-gradient(135deg, #1762d5, #55a5ff)",
            color: "#ffffff",
            display: "grid",
            placeItems: "center",
            fontWeight: 900,
            fontSize: 22
          }}>
            S
          </div>

          <div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>
              SG INVEST
            </div>
            <div style={{ color: "#1762d5", fontSize: 10, fontWeight: 800 }}>
              SILVER COIN · SC
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          style={{
            border: "1px solid #dce8f8",
            background: "#f5f9ff",
            color: "#1762d5",
            borderRadius: 10,
            padding: "10px 13px",
            fontWeight: 700
          }}
        >
          Salir
        </button>
      </header>

      <section style={{
        maxWidth: 850,
        margin: "auto",
        padding: "28px 5% 20px"
      }}>
        <p style={{
          color: "#1762d5",
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: 1.5
        }}>
          PANEL PRINCIPAL
        </p>

        <h1 style={{
          fontSize: 27,
          fontWeight: 900,
          marginTop: 8
        }}>
          ¡Bienvenido!
        </h1>

        <p style={{
          color: "#718096",
          fontSize: 13,
          marginTop: 6,
          overflowWrap: "anywhere"
        }}>
          {userEmail}
        </p>

        <div style={{
          marginTop: 24,
          padding: 25,
          borderRadius: 24,
          color: "#ffffff",
          background: "linear-gradient(125deg, #1454bd, #3989ed, #65b4ff)",
          boxShadow: "0 15px 35px rgba(23, 98, 213, 0.22)"
        }}>
          <p style={{ fontSize: 13, opacity: 0.9 }}>
            SALDO DE PRUEBA · SILVER COIN
          </p>

          <h2 style={{
            fontSize: 35,
            fontWeight: 900,
            marginTop: 12
          }}>
            {formatSC(state.deposit)}
          </h2>

          <div style={{
            marginTop: 22,
            paddingTop: 17,
            borderTop: "1px solid rgba(255,255,255,0.25)",
            display: "flex",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap"
          }}>
            <div>
              <p style={{ fontSize: 11, opacity: 0.85 }}>
                Generación pendiente
              </p>
              <strong>{formatSC(state.pending)}</strong>
            </div>

            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: 11, opacity: 0.85 }}>
                Bonificaciones mensuales
              </p>
              <strong>{formatSC(state.bonusMonthly)}</strong>
            </div>
          </div>
        </div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 30,
          marginBottom: 14
        }}>
          <h2 style={{ fontSize: 18, fontWeight: 900 }}>
            Estadísticas
          </h2>
          <span style={{
            color: "#1762d5",
            fontSize: 11,
            fontWeight: 800
          }}>
            SIMULACIÓN
          </span>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 12
        }}>
          {[
            { label: "Por hora", value: hourlyGeneration },
            { label: "Por día", value: dailyGeneration },
            { label: "Por mes", value: monthlyGeneration },
            { label: "Depósito de prueba", value: state.deposit }
          ].map((item) => (
            <div key={item.label} style={cardStyle}>
              <p style={{ color: "#718096", fontSize: 12 }}>
                {item.label}
              </p>
              <p style={{
                color: "#1762d5",
                fontSize: 19,
                fontWeight: 900,
                marginTop: 10,
                overflowWrap: "anywhere"
              }}>
                {formatSC(item.value)}
              </p>
            </div>
          ))}
        </div>

        <section style={{
          ...cardStyle,
          marginTop: 22
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10
          }}>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 900 }}>
                Transferir generación
              </h2>
              <p style={{
                color: "#718096",
                fontSize: 12,
                marginTop: 6
              }}>
                Mueve el saldo pendiente al depósito simulado.
              </p>
            </div>

            <div style={{ fontSize: 25 }}>↗</div>
          </div>

          <button
            onClick={transferPending}
            style={{
              width: "100%",
              marginTop: 18,
              padding: 15,
              border: 0,
              borderRadius: 13,
              background: "#1762d5",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: 14
            }}
          >
            Transferir saldo de prueba
          </button>

          {message && (
            <p style={{
              color: "#1762d5",
              fontSize: 12,
              marginTop: 12,
              textAlign: "center"
            }}>
              {message}
            </p>
          )}
        </section>

        <div style={{
          marginTop: 22,
          padding: 15,
          borderRadius: 15,
          background: "#e5f1ff",
          color: "#315b8e",
          fontSize: 11,
          lineHeight: 1.7
        }}>
          <strong>Modo de demostración:</strong> todos los saldos,
          cálculos y transferencias de SC son simulados y se guardan
          localmente en este navegador. No representan dinero real,
          inversiones ni rendimientos garantizados.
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
        <Link href="/tasks" style={navStyle}>
          <span style={{ fontSize: 21 }}>✓</span>
          Tareas
        </Link>

        <Link href="/bank" style={navStyle}>
          <span style={{ fontSize: 21 }}>▤</span>
          Banco
        </Link>

        <Link href="/dashboard" style={{
          ...navStyle,
          color: "#1762d5"
        }}>
          <span style={{ fontSize: 21 }}>⌂</span>
          Home
        </Link>

        <Link href="/profile" style={navStyle}>
          <span style={{ fontSize: 21 }}>◎</span>
          Perfil
        </Link>

        <Link href="/friends" style={navStyle}>
          <span style={{ fontSize: 21 }}>♧</span>
          Amigos
        </Link>
      </nav>
    </main>
  );
}
