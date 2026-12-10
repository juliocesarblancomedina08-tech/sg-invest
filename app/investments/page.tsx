"use client";

import Link from "next/link";

export default function InvestmentsPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "24px 18px 35px", // <-- CORREGIDO: eliminado el espacio de 110px para el nav
        background:
          "radial-gradient(circle at top right, #dbeafe 0%, transparent 35%), linear-gradient(160deg, #f8fbff, #eef4ff)",
        color: "#14213d",
      }}
    >
      <div style={{ maxWidth: 650, margin: "0 auto" }}>
        <Link
          href="/dashboard"
          style={{
            color: "#2563eb",
            textDecoration: "none",
            fontWeight: 700,
          }}
        >
          ← Volver al inicio
        </Link>

        <header style={{ marginTop: 28, marginBottom: 25 }}>
          <div style={{ fontSize: 38 }}>📈</div>
          <h1 style={{ fontSize: 30, margin: "8px 0" }}>
            Inversiones
          </h1>
          <p style={{ color: "#64748b", lineHeight: 1.6 }}>
            Explora las opciones disponibles en SG-INVEST.
          </p>
        </header>

        <div style={{ display: "grid", gap: 20 }}>
          <Link
            href="/investments/automatic"
            style={{
              display: "block",
              padding: 24,
              borderRadius: 23,
              background: "linear-gradient(135deg, #123b75, #2563eb)",
              color: "white",
              textDecoration: "none",
              boxShadow: "0 12px 30px rgba(37, 99, 235, 0.20)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <strong style={{ fontSize: 19 }}>
                INVERSIÓN AUTOMÁTICA
              </strong>
              <span style={{ fontSize: 35 }}>⚙️</span>
            </div>

            <p style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 0 }}>
              Invierte tu dinero de forma automática con SG-INVEST
            </p>

            <div style={{ marginTop: 18, fontSize: 13, opacity: 0.85 }}>
              Explorar opción →
            </div>
          </Link>

          <Link
            href="/investments/trading"
            style={{
              display: "block",
              padding: 24,
              borderRadius: 23,
              background: "linear-gradient(135deg, #172554, #334b85)",
              color: "white",
              textDecoration: "none",
              boxShadow: "0 12px 30px rgba(23, 37, 84, 0.16)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <strong style={{ fontSize: 19 }}>TRADING</strong>
              <span style={{ fontSize: 35 }}>📈</span>
            </div>

            <p style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 0 }}>
              Interactúa con el mercado en vivo y recibe grandes recompensas
            </p>

            <div style={{ marginTop: 18, fontSize: 13, opacity: 0.85 }}>
              Explorar opción →
            </div>
          </Link>
        </div>

        <p
          style={{
            marginTop: 25,
            color: "#64748b",
            fontSize: 12,
            lineHeight: 1.6,
            textAlign: "center",
          }}
        >
          Las funciones de SG-INVEST son simulaciones educativas.
          No se realizan inversiones ni operaciones financieras reales.
        </p>
      </div>
    </main>
  );
            }
