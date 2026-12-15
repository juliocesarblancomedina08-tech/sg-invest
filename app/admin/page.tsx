"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

const ADMIN_EMAILS = [
  "haksdelfree156@gmail.com",
  "juliocesarblancomedina08@gmail.com"
];

export default function AdminPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [countError, setCountError] = useState("");

  useEffect(() => {
    async function checkAdmin() {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (
        !user ||
        !user.email ||
        !ADMIN_EMAILS.includes(user.email.toLowerCase())
      ) {
        router.replace("/dashboard");
        return;
      }

      setIsAdmin(true);

      const { data: countData, error: countErr } =
        await supabase.rpc("admin_get_user_count");

      if (countErr) {
        setCountError("No se pudo obtener el total de usuarios.");
      } else if (typeof countData === "number") {
        setUserCount(countData);
      }

      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  if (loading) return <SkeletonLoader />;
  if (!isAdmin) return null;

  const displayCount =
    countError
      ? "—"
      : userCount === null
        ? "..."
        : userCount.toLocaleString("es-ES");

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "25px 18px 40px",
        background: isDark
          ? "radial-gradient(ellipse at 80% 0%, rgba(200,50,50,0.15), transparent 40%), linear-gradient(145deg, #101722, #151F2D)"
          : "radial-gradient(ellipse at 80% 0%, rgba(255,150,150,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)",
        color: isDark ? "#E8EEF8" : "#102d5c",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <div style={{ maxWidth: 800, margin: "0 auto" }}>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 30
          }}
        >
          <Link
            href="/dashboard"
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
              textDecoration: "none",
              fontWeight: 700,
              fontSize: 13
            }}
          >
            <span style={{ fontSize: 18 }}>←</span>
            Volver al Home
          </Link>

          <div
            style={{
              background: "linear-gradient(135deg, #EF4444, #991B1B)",
              color: "#fff",
              padding: "6px 14px",
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1
            }}
          >
            MODO ADMINISTRADOR
          </div>
        </div>

        <header style={{ marginBottom: 35 }}>
          <h1
            style={{
              margin: 0,
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: -1
            }}
          >
            Panel de Control
          </h1>

          <p
            style={{
              color: isDark ? "#A9B8CC" : "#526d94",
              fontSize: 14,
              marginTop: 8
            }}
          >
            Administra usuarios, saldos y el sistema global.
          </p>
        </header>

        <div style={{ display: "grid", gap: 20 }}>

          {/* TARJETA DE USUARIOS */}
          <div
            style={{
              background: isDark ? "#192333" : "#ffffff",
              padding: 25,
              borderRadius: 25,
              border: isDark
                ? "1px solid #303D50"
                : "1px solid #E2E8F0",
              boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 900,
                color: isDark ? "#A9B8CC" : "#64748b",
                letterSpacing: 1
              }}
            >
              USUARIOS TOTALES
            </span>

            <div
              style={{
                fontSize: 40,
                fontWeight: 900,
                marginTop: 10,
                color: countError ? "#DC2626" : "#3B82F6"
              }}
            >
              {displayCount}
            </div>

            <p
              style={{
                margin: "5px 0 0 0",
                fontSize: 12,
                color: countError
                  ? "#DC2626"
                  : isDark
                    ? "#A9B8CC"
                    : "#64748b"
              }}
            >
              {countError || "Cuentas registradas en SG INVEST."}
            </p>
          </div>

          {/* GESTIÓN DE USUARIOS */}
          <Link
            href="/admin/users"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "linear-gradient(135deg, #1E1B4B, #4C1D95)",
              padding: 25,
              borderRadius: 25,
              textDecoration: "none",
              color: "#fff",
              border: "1px solid #A78BFA",
              boxShadow: "0 15px 35px rgba(124,58,237,0.3)"
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 900,
                  letterSpacing: 2,
                  color: "#C4B5FD"
                }}
              >
                GESTIÓN
              </span>

              <h2
                style={{
                  fontSize: 22,
                  fontWeight: 900,
                  margin: "5px 0 0 0"
                }}
              >
                Ver Todos los Usuarios
              </h2>

              <p
                style={{
                  margin: "5px 0 0 0",
                  fontSize: 13,
                  color: "#DDD6FE"
                }}
              >
                Añade crédito, revisa movimientos o suspende cuentas.
              </p>
            </div>

            <div style={{ fontSize: 40 }}>👥</div>
          </Link>

          {/* CONTABILIDAD */}
          <Link
            href="/admin/accounting"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "linear-gradient(135deg, #064E3B, #065F46)",
              padding: 25,
              borderRadius: 25,
              textDecoration: "none",
              color: "#fff",
              border: "1px solid #34D399",
              boxShadow: "0 15px 35px rgba(16,185,129,0.2)"
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 900,
                  letterSpacing: 2,
                  color: "#A7F3D0"
                }}
              >
                CONTROL FINANCIERO
              </span>

              <h2
                style={{
                  fontSize: 22,
                  fontWeight: 900,
                  margin: "5px 0 0 0"
                }}
              >
                Contabilidad
              </h2>

              <p
                style={{
                  margin: "5px 0 0 0",
                  fontSize: 13,
                  color: "#D1FAE5"
                }}
              >
                Consulta ingresos, retiros, trading e inversiones.
              </p>
            </div>

            <div style={{ fontSize: 40 }}>📊</div>
          </Link>

        </div>
      </div>
    </main>
  );
            }
