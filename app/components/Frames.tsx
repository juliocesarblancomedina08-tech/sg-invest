"use client";

// 🛡️ MARCO PARA EL AVATAR (FOTO DE PERFIL)
export function AvatarFrame({ level, children }: { level: "basic" | "elite" | "diamond" | "legend" | null, children: React.ReactNode }) {
  if (!level) return <>{children}</>;

  const styles = {
    basic: {
      border: "4px solid #B0C4DE",
      boxShadow: "0 0 15px rgba(176, 196, 222, 0.6), inset 0 0 10px rgba(176, 196, 222, 0.4)",
      background: "linear-gradient(135deg, #E6E6FA, #B0C4DE)",
    },
    elite: {
      border: "4px solid #FFD700",
      boxShadow: "0 0 20px rgba(255, 215, 0, 0.7), inset 0 0 15px rgba(255, 215, 0, 0.5)",
      background: "linear-gradient(135deg, #FFFACD, #FFD700)",
    },
    diamond: {
      border: "4px solid #00E5FF",
      boxShadow: "0 0 25px rgba(0, 229, 255, 0.8), inset 0 0 15px rgba(0, 229, 255, 0.5)",
      background: "linear-gradient(135deg, #E0FFFF, #00E5FF)",
    },
    legend: {
      border: "4px solid #A020F0",
      boxShadow: "0 0 30px rgba(160, 32, 240, 0.9), inset 0 0 20px rgba(255, 215, 0, 0.5)",
      background: "linear-gradient(135deg, #FFD700, #A020F0, #FFD700)",
    },
  };

  return (
    <div style={{
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "50%",
      padding: "4px",
      ...styles[level],
      animation: level === "legend" ? "legendPulse 3s infinite alternate" : "none"
    }}>
      <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", background: "#000" }}>
        {children}
      </div>
      <style>{`
        @keyframes legendPulse {
          0% { box-shadow: 0 0 20px rgba(160, 32, 240, 0.8), inset 0 0 10px rgba(255, 215, 0, 0.3); }
          100% { box-shadow: 0 0 40px rgba(160, 32, 240, 1), inset 0 0 20px rgba(255, 215, 0, 0.8); }
        }
      `}</style>
    </div>
  );
}

// 👑 MARCO PARA EL NOMBRE
export function NameFrame({ level, children }: { level: "basic" | "elite" | "diamond" | "legend" | null, children: React.ReactNode }) {
  if (!level) return <>{children}</>;

  const styles = {
    basic: {
      background: "linear-gradient(90deg, #2A3A4A, #4A5B6C, #2A3A4A)",
      border: "2px solid #B0C4DE",
      color: "#E6E6FA",
      boxShadow: "0 0 10px rgba(176, 196, 222, 0.3)",
    },
    elite: {
      background: "linear-gradient(90deg, #4A3B00, #8A6D00, #4A3B00)",
      border: "2px solid #FFD700",
      color: "#FFFACD",
      boxShadow: "0 0 15px rgba(255, 215, 0, 0.5)",
    },
    diamond: {
      background: "linear-gradient(90deg, #003A4A, #006B8A, #003A4A)",
      border: "2px solid #00E5FF",
      color: "#E0FFFF",
      boxShadow: "0 0 20px rgba(0, 229, 255, 0.6)",
    },
    legend: {
      background: "linear-gradient(90deg, #3A006B, #6B009C, #3A006B)",
      border: "2px solid #A020F0",
      color: "#FFFFFF",
      boxShadow: "0 0 25px rgba(160, 32, 240, 0.8)",
      textShadow: "0 0 5px #FFD700"
    },
  };

  return (
    <div style={{
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      padding: level === "legend" ? "6px 20px" : "4px 16px",
      borderRadius: level === "basic" ? "8px" : level === "elite" ? "20px" : level === "diamond" ? "12px" : "30px",
      ...styles[level],
      fontWeight: 900,
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase" as const,
    }}>
      {/* CORONA PARA ÉLITE Y LEYENDA */}
      {(level === "elite" || level === "legend") && (
        <span style={{ position: "absolute", top: -14, fontSize: 16 }}>
          {level === "elite" ? "👑" : "🔥"}
        </span>
      )}
      {/* DIAMANTE EN LOS LADOS PARA DIAMOND */}
      {level === "diamond" && (
        <>
          <span style={{ position: "absolute", left: -8, fontSize: 12 }}>💎</span>
          <span style={{ position: "absolute", right: -8, fontSize: 12 }}>💎</span>
        </>
      )}
      {children}
    </div>
  );
      }
