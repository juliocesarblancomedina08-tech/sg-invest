"use client";

// 🛡️ MARCO PARA EL AVATAR
export function AvatarFrame({ level, children }: { level: "basic" | "elite" | "diamond" | "legend" | "none" | null, children: React.ReactNode }) {
  if (!level || level === "none") return <>{children}</>;

  const styles = {
    basic: {
      border: "3px solid #A9B8CC",
      boxShadow: "0 0 10px rgba(169, 184, 204, 0.6), inset 0 0 8px rgba(169, 184, 204, 0.3)",
      background: "linear-gradient(135deg, #E2E8F0, #94A3B8)",
    },
    elite: {
      border: "3px solid #F59E0B",
      boxShadow: "0 0 15px rgba(245, 158, 11, 0.8), inset 0 0 10px rgba(245, 158, 11, 0.4)",
      background: "linear-gradient(135deg, #FDE68A, #F59E0B)",
    },
    diamond: {
      border: "3px solid #06B6D4",
      boxShadow: "0 0 20px rgba(6, 182, 212, 0.9), inset 0 0 12px rgba(6, 182, 212, 0.5)",
      background: "linear-gradient(135deg, #CFFAFE, #06B6D4)",
    },
    legend: {
      border: "3px solid #D946EF",
      boxShadow: "0 0 25px rgba(217, 70, 239, 0.9), inset 0 0 15px rgba(245, 158, 11, 0.6)",
      background: "linear-gradient(135deg, #FDE68A, #D946EF, #FDE68A)",
    },
  };

  return (
    <div style={{
      position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center",
      borderRadius: "50%", padding: "4px", ...styles[level],
      animation: level === "legend" ? "legendPulse 2.5s infinite alternate" : "none"
    }}>
      <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", background: "#000", display: "grid", placeItems: "center" }}>
        {children}
      </div>
      <style>{`
        @keyframes legendPulse {
          0% { box-shadow: 0 0 15px rgba(217, 70, 239, 0.7), inset 0 0 10px rgba(245, 158, 11, 0.3); }
          100% { box-shadow: 0 0 35px rgba(217, 70, 239, 1), inset 0 0 20px rgba(245, 158, 11, 0.8); }
        }
      `}</style>
    </div>
  );
}

// 👑 MARCO PARA EL NOMBRE
export function NameFrame({ level, children }: { level: "basic" | "elite" | "diamond" | "legend" | "none" | null, children: React.ReactNode }) {
  if (!level || level === "none") return <>{children}</>;

  const styles = {
    basic: { background: "#1E293B", border: "1.5px solid #A9B8CC", color: "#E2E8F0", boxShadow: "0 0 8px rgba(169, 184, 204, 0.4)" },
    elite: { background: "#451A03", border: "1.5px solid #F59E0B", color: "#FDE68A", boxShadow: "0 0 12px rgba(245, 158, 11, 0.6)" },
    diamond: { background: "#083344", border: "1.5px solid #06B6D4", color: "#CFFAFE", boxShadow: "0 0 15px rgba(6, 182, 212, 0.7)" },
    legend: { background: "#2E1065", border: "1.5px solid #D946EF", color: "#FDF4FF", boxShadow: "0 0 20px rgba(217, 70, 239, 0.8)", textShadow: "0 0 4px #F59E0B" },
  };

  return (
    <div style={{
      position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center",
      padding: level === "legend" ? "4px 18px" : "2px 14px",
      borderRadius: level === "basic" ? "6px" : level === "elite" ? "12px" : level === "diamond" ? "8px" : "20px",
      ...styles[level], fontWeight: 900, fontSize: 13, letterSpacing: 0.5, textTransform: "uppercase" as const,
    }}>
      {level === "elite" && <span style={{ position: "absolute", top: -12, fontSize: 14 }}>👑</span>}
      {level === "diamond" && (
        <>
          <span style={{ position: "absolute", left: -8, fontSize: 10 }}>💎</span>
          <span style={{ position: "absolute", right: -8, fontSize: 10 }}>💎</span>
        </>
      )}
      {level === "legend" && <span style={{ position: "absolute", top: -12, fontSize: 14, filter: "drop-shadow(0 0 4px #D946EF)" }}>🔥</span>}
      {children}
    </div>
  );
    }
