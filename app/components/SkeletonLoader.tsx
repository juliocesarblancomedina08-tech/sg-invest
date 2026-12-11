"use client";

import { useTheme } from "../theme-provider";

export default function SkeletonLoader() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Colores base para los esqueletos
  const bgBase = isDark ? "#1E293B" : "#E2E8F0";
  const bgShimmer = isDark ? "#334155" : "#F8FAFC";

  const skeletonStyle = {
    background: `linear-gradient(90deg, ${bgBase} 25%, ${bgShimmer} 50%, ${bgBase} 75%)`,
    backgroundSize: "200% 100%",
    animation: "shimmer 1.5s infinite linear",
    borderRadius: 12,
  };

  return (
    <main style={{
      minHeight: "100vh",
      padding: "25px 18px",
      background: isDark 
        ? "linear-gradient(145deg, #101722, #151F2D)"
        : "linear-gradient(145deg, #eaf5ff, #dcecff)",
      fontFamily: "Arial, Helvetica, sans-serif",
    }}>
      {/* INYECCIÓN DE LA ANIMACIÓN SHIMMER */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        
        {/* CABECERA SKELETON */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30, marginTop: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
            {/* Avatar */}
            <div style={{ ...skeletonStyle, width: 54, height: 54, borderRadius: "50%" }} />
            <div>
              {/* Nombre */}
              <div style={{ ...skeletonStyle, width: 120, height: 16, marginBottom: 8 }} />
              {/* Etiqueta */}
              <div style={{ ...skeletonStyle, width: 80, height: 12 }} />
            </div>
          </div>
          {/* Botón Icono */}
          <div style={{ ...skeletonStyle, width: 48, height: 48, borderRadius: 17 }} />
        </div>

        {/* TARJETA PRINCIPAL (WALLET / PERFIL) SKELETON */}
        <div style={{ 
          ...skeletonStyle, 
          width: "100%", 
          height: 220, 
          borderRadius: 30, 
          marginBottom: 30,
          opacity: 0.7
        }} />

        {/* TÍTULO SECCIÓN */}
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 20 }}>
          <div style={{ ...skeletonStyle, width: 6, height: 40, borderRadius: 10 }} />
          <div>
            <div style={{ ...skeletonStyle, width: 150, height: 20, marginBottom: 8 }} />
            <div style={{ ...skeletonStyle, width: 100, height: 12 }} />
          </div>
        </div>

        {/* TARJETAS SECUNDARIAS (GRID) */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15 }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} style={{ 
              ...skeletonStyle, 
              height: 145, 
              borderRadius: 25,
              opacity: 0.6
            }} />
          ))}
        </div>

      </div>
    </main>
  );
    }
