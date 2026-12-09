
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

export default function TasksPage() {
  const router = useRouter();

  const [state, setState] = useState<DemoState>(INITIAL_STATE);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    let storageKey = "";

    async function loadTasks() {
      const { data } = await supabase.auth.getSession();

      if (!active) return;

      const user = data.session?.user;

      if (!user) {
        router.replace("/login");
        return;
      }

      storageKey = `sg_invest_demo_v1_${user.id}`;

      try {
        const saved = localStorage.getItem(storageKey);

        if (saved) {
          const parsed = JSON.parse(saved);

          const loaded: DemoState = {
            ...INITIAL_STATE,
            ...parsed,
            deposit: Math.max(0, Number(parsed.deposit) || 0),
            pending: Math.max(0, Number(parsed.pending) || 0),
            bonusMonthly: Math.max(0, Number(parsed.bonusMonthly) || 0),
            lastTime: Number(parsed.lastTime) || Date.now(),
            taskDone: Boolean(parsed.taskDone),
            partnerTaskDone: Boolean(parsed.partnerTaskDone),
            adsCount: Math.min(5, Math.max(0, Number(parsed.adsCount) || 0))
          };

          if (active) setState(loaded);
        } else {
          localStorage.setItem(storageKey, JSON.stringify(INITIAL_STATE));
        }
      } catch {
        if (active) setState(INITIAL_STATE);
      }

      if (active) setReady(true);
    }

    loadTasks();

    return () => {
      active = false;
    };
  }, [router]);

  function saveState(updated: DemoState, text: string) {
    setState(updated);

    const userIdKey = Object.keys(localStorage).find((key) =>
      key.startsWith("sg_invest_demo_v1_")
    );

    if (userIdKey) {
      localStorage.setItem(userIdKey, JSON.stringify(updated));
    }

    setMessage(text);
  }

  function completeInviteTask() {
    if (state.taskDone) return;

    const updated = {
      ...state,
      taskDone: true,
      bonusMonthly: state.bonusMonthly + 1
    };

    saveState(updated, "Misión de demostración completada: +1.00 SC mensual simulado.");
  }

  function completePartnerTask() {
    if (state.partnerTaskDone) return;

    const updated = {
      ...state,
      partnerTaskDone: true,
      bonusMonthly: state.bonusMonthly + 0.2
    };

    saveState(updated, "Misión de demostración completada: +0.20 SC mensual simulado.");
  }

  function watchDemoAd() {
    if (state.adsCount >= 5) {
      setMessage("Has completado los 5 anuncios de prueba.");
      return;
    }

    const updated = {
      ...state,
      adsCount: state.adsCount + 1,
      bonusMonthly: state.bonusMonthly + 0.01
    };

    saveState(updated, "Anuncio de prueba completado: +0.01 SC mensual simulado.");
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
        CARGANDO TAREAS...
      </main>
    );
  }

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e4edfa",
    borderRadius: 20,
    padding: 20,
    boxShadow: "0 8px 25px rgba(30, 90, 160, 0.06)"
  } as const;

  const buttonStyle = {
    width: "100%",
    marginTop: 16,
    padding: 14,
    border: 0,
    borderRadius: 12,
    background: "#1762d5",
    color: "#ffffff",
    fontWeight: 800,
    fontSize: 13
  } as const;

  return (
    <main style={{
      minHeight: "100vh",
      paddingBottom: 100,
      background: "linear-gradient(145deg, #f8fbff, #edf5ff)",
      color: "#172b45",
      fontFamily: "Arial, Helvetica, sans-serif"
    }}>
      <header style={{
        background: "#ffffff",
        padding: "20px 5%",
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
          Centro de tareas
        </h1>

        <p style={{
          color: "#718096",
          fontSize: 13,
          marginTop: 7
        }}>
          Completa misiones de demostración y conoce el sistema de SC.
        </p>
      </header>

      <section style={{
        maxWidth: 850,
        margin: "auto",
        padding: "24px 5%"
      }}>
        <div style={{
          ...cardStyle,
          background: "linear-gradient(125deg, #1454bd, #3989ed)",
          color: "#ffffff"
        }}>
          <p style={{ fontSize: 12, opacity: 0.9 }}>
            BONIFICACIONES MENSUALES DE PRUEBA
          </p>

          <h2 style={{
            fontSize: 31,
            fontWeight: 900,
            marginTop: 10
          }}>
            {state.bonusMonthly.toFixed(4)} SC
          </h2>

          <p style={{
            fontSize: 11,
            marginTop: 8,
            opacity: 0.85
          }}>
            Cantidad simulada. No representa dinero ni ganancias reales.
          </p>
        </div>

        <h2 style={{
          fontSize: 18,
          fontWeight: 900,
          marginTop: 28,
          marginBottom: 14
        }}>
          Misiones disponibles
        </h2>

        <div style={{
          ...cardStyle,
          marginBottom: 14
        }}>
          <div style={{ fontSize: 27 }}>👥</div>

          <h3 style={{
            fontSize: 17,
            fontWeight: 900,
            marginTop: 12
          }}>
            Invitación de prueba
          </h3>

          <p style={{
            color: "#718096",
            fontSize: 13,
            marginTop: 7,
            lineHeight: 1.6
          }}>
            Prueba cómo funciona una misión de invitación.
            No envía invitaciones ni registra referidos reales.
          </p>

          <div style={{
            color: "#1762d5",
            fontWeight: 900,
            marginTop: 13
          }}>
            +1.00 SC / mes simulado
          </div>

          <button
            onClick={completeInviteTask}
            disabled={state.taskDone}
            style={{
              ...buttonStyle,
              opacity: state.taskDone ? 0.55 : 1,
              cursor: state.taskDone ? "not-allowed" : "pointer"
            }}
          >
            {state.taskDone ? "Misión completada" : "Probar misión"}
          </button>
        </div>

        <div style={{
          ...cardStyle,
          marginBottom: 14
        }}>
          <div style={{ fontSize: 27 }}>🤝</div>

          <h3 style={{
            fontSize: 17,
            fontWeight: 900,
            marginTop: 12
          }}>
            Comunidad aliada
          </h3>

          <p style={{
            color: "#718096",
            fontSize: 13,
            marginTop: 7,
            lineHeight: 1.6
          }}>
            Simula la finalización de una misión de comunidad.
            No se conecta a bots ni a servicios externos.
          </p>

          <div style={{
            color: "#1762d5",
            fontWeight: 900,
            marginTop: 13
          }}>
            +0.20 SC / mes simulado
          </div>

          <button
            onClick={completePartnerTask}
            disabled={state.partnerTaskDone}
            style={{
              ...buttonStyle,
              opacity: state.partnerTaskDone ? 0.55 : 1,
              cursor: state.partnerTaskDone ? "not-allowed" : "pointer"
            }}
          >
            {state.partnerTaskDone ? "Misión completada" : "Probar misión"}
          </button>
        </div>

        <div style={cardStyle}>
          <div style={{ fontSize: 27 }}>▶️</div>

          <h3 style={{
            fontSize: 17,
            fontWeight: 900,
            marginTop: 12
          }}>
            Anuncios de prueba
          </h3>

          <p style={{
            color: "#718096",
            fontSize: 13,
            marginTop: 7,
            lineHeight: 1.6
          }}>
            Simula la visualización de anuncios. No se muestran anuncios
            reales ni se generan ingresos.
          </p>

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 15,
            fontSize: 12,
            fontWeight: 800
          }}>
            <span style={{ color: "#1762d5" }}>
              +0.01 SC por prueba
            </span>

            <span style={{ color: "#64748b" }}>
              {state.adsCount}/5 completados
            </span>
          </div>

          <div style={{
            height: 8,
            background: "#e5eefb",
            borderRadius: 20,
            overflow: "hidden",
            marginTop: 10
          }}>
            <div style={{
              width: `${(state.adsCount / 5) * 100}%`,
              height: "100%",
              background: "#1762d5",
              borderRadius: 20
            }} />
          </div>

          <button
            onClick={watchDemoAd}
            disabled={state.adsCount >= 5}
            style={{
              ...buttonStyle,
              opacity: state.adsCount >= 5 ? 0.55 : 1,
              cursor: state.adsCount >= 5 ? "not-allowed" : "pointer"
            }}
          >
            {state.adsCount >= 5 ? "Pruebas completadas" : "Simular anuncio"}
          </button>
        </div>

        {message && (
          <div style={{
            marginTop: 18,
            padding: 14,
            borderRadius: 13,
            background: "#e5f1ff",
            color: "#1762d5",
            fontSize: 12,
            fontWeight: 700
          }}>
            {message}
          </div>
        )}

        <div style={{
          marginTop: 20,
          padding: 15,
          borderRadius: 14,
          background: "#fff8e6",
          color: "#805b12",
          fontSize: 11,
          lineHeight: 1.7
        }}>
          <strong>Nota:</strong> las misiones y sus cantidades son
          exclusivamente demostrativas. Se guardan en este navegador
          y no constituyen pagos, inversiones ni recompensas canjeables.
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
              color: item.href === "/tasks" ? "#1762d5" : "#64748b",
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
