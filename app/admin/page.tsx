"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

const ADMIN_EMAILS = ["haksdelfree156@gmail.com", "juliocesarblancomedina08@gmail.com"];

export default function AdminPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user || !user.email || !ADMIN_EMAILS.includes(user.email.toLowerCase())) {
        router.replace("/dashboard"); // Expulsar si no es admin
        return;
      }

      setIsAdmin(true);
      setLoading(false);
    }
    checkAdmin();
  }, [router]);

  if (loading) return <SkeletonLoader />;
  if (!isAdmin) return null;

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(200,50,50,0.15), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(255,150,150,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
          <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20, background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", color: isDark ? "#E8EEF8" : "#0751d8", textDecoration: "none", fontWeight: 700, fontSize: 13 }}>
            <span style={{ fontSize: 18 }}>←</span> Volver al Home
          </Link>
          <div style={{ background: "linear-gradient(135deg, #EF4444, #991B1B)", color: "#fff", padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 900, letterSpacing: 1, boxShadow: "0 4px 15px rgba(239,68,68,0.4)" }}>
            MODO ADMINISTRADOR
          </div>
        </div>

        <header style={{ marginBottom: 35 }}>
          <h1 style={{ margin: 0, fontSize: 34, fontWeight: 900, letterSpacing: -1 }}>Panel de Control</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, marginTop: 8 }}>Administra usuarios, saldos y el sistema global.</p>
        </header>

        {/* TARJETAS DE ESTADÍSTICAS GLOBALES (Mock) */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 15, marginBottom: 30 }}>
          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 20, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
            <span style={{ fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>USUARIOS TOTALES</span>
            <div style={{ fontSize: 28, fontWeight: 900, marginTop: 10, color: "#3B82F6" }}>1,245</div>
          </div>
          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 20, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
            <span style={{ fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>SC EN CIRCULACIÓN</span>
            <div style={{ fontSize: 28, fontWeight: 900, marginTop: 10, color: "#10B981" }}>45,200</div>
          </div>
          <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 20, borderRadius: 20, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
            <span style={{ fontSize: 11, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", letterSpacing: 1 }}>TRADES HOY</span>
            <div style={{ fontSize: 28, fontWeight: 900, marginTop: 10, color: "#8B5CF6" }}>342</div>
          </div>
        </div>

        {/* HERRAMIENTAS DE ADMINISTRACIÓN */}
        <div style={{ background: isDark ? "#192333" : "#ffffff", padding: 25, borderRadius: 25, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
          <h2 style={{ fontSize: 20, fontWeight: 900, margin: "0 0 20px 0" }}>Acciones Rápidas</h2>
          
          <div style={{ display: "grid", gap: 15 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 8, color: isDark ? "#E8EEF8" : "#102d5c" }}>Buscar usuario por ID Público (Ej: SG-XXXXXX)</label>
              <div style={{ display: "flex", gap: 10 }}>
                <input type="text" placeholder="SG-XXXXXX" style={{ flex: 1, padding: 15, borderRadius: 12, border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1", background: isDark ? "#111B29" : "#F8FAFC", color: isDark ? "#fff" : "#102d5c", outline: "none", fontWeight: 700 }} />
                <button style={{ padding: "0 24px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", fontWeight: 900, cursor: "pointer" }}>BUSCAR</button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15, marginTop: 10 }}>
              <button style={{ padding: 15, borderRadius: 12, border: "none", background: "rgba(16, 185, 129, 0.1)", color: "#10B981", fontWeight: 900, cursor: "pointer", borderWidth: 1, borderColor: "rgba(16, 185, 129, 0.3)" }}>+ Añadir SC a Usuario</button>
              <button style={{ padding: 15, borderRadius: 12, border: "none", background: "rgba(239, 68, 68, 0.1)", color: "#EF4444", fontWeight: 900, cursor: "pointer", borderWidth: 1, borderColor: "rgba(239, 68, 68, 0.3)" }}>Suspender Cuenta</button>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
  }
