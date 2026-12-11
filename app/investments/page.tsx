"use client";

import Link from "next/link";
import { useTheme } from "../theme-provider";

export default function InvestmentsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "25px 18px 40px",
        background: isDark
          ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(60,100,180,0.10), transparent 40%), linear-gradient(145deg, #101722, #151F2D 48%, #101722)"
          : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.4), transparent 40%), radial-gradient(ellipse at 10% 60%, rgba(119,190,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
        color: isDark ? "#E8EEF8" : "#102d5c",
        fontFamily: "Arial, Helvetica, sans-serif",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          maxWidth: 650,
          margin: "0 auto",
        }}
      >
        {/* BOTÓN VOLVER AL INICIO */}
        <Link
          href="/dashboard"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 11,
            padding: "12px 22px",
            borderRadius: 30,
            background: "linear-gradient(135deg, #168aff, #0751d8 65%, #063caa)",
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: 900,
            fontSize: 15,
            border: "2px solid rgba(255,255,255,0.8)",
            boxShadow: "0 9px 22px rgba(16,91,220,0.4), inset 0 2px 4px rgba(255,255,255,0.5)",
          }}
        >
          <span style={{ fontSize: 22 }}>←</span>
          Volver al inicio
        </Link>

        {/* ENCABEZADO */}
        <header
          style={{
            marginTop: 30,
            marginBottom: 28,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 68,
                height: 68,
                minWidth: 68,
                borderRadius: 21,
                display: "grid",
                placeItems: "center",
                background: isDark 
                  ? "linear-gradient(145deg, #202D40, #172233)" 
                  : "linear-gradient(145deg, #ffffff, #d6eaff)",
                border: isDark ? "1px solid #34445B" : "1px solid #ffffff",
                boxShadow: isDark 
                  ? "0 10px 24px rgba(0,0,0,0.2)" 
                  : "0 10px 24px rgba(39,112,211,0.20), inset 0 2px 4px #ffffff",
              }}
            >
              <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M5 39L17 26L25 32L42 10" stroke="#0874ed" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M29 10H42V23" stroke="#0874ed" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="7" y="33" width="7" height="10" rx="2" fill="#7dbbff" />
                <rect x="20" y="29" width="7" height="14" rx="2" fill="#3989ed" />
                <rect x="33" y="22" width="7" height="21" rx="2" fill="#0751d8" />
              </svg>
            </div>

            <div>
              <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#092b68", letterSpacing: -1 }}>
                Inversiones
              </h1>
              <p style={{ color: isDark ? "#A9B8CC" : "#526d94", lineHeight: 1.5, fontSize: 14, margin: "6px 0 0", fontWeight: 500 }}>
                Explora las opciones disponibles en SG-INVEST.
              </p>
            </div>
          </div>
        </header>

        {/* TARJETAS DE OPCIONES */}
        <div style={{ display: "grid", gap: 23 }}>

          {/* INVERSIÓN AUTOMÁTICA */}
          <Link
            href="/investments/automatic"
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: 240,
              padding: "27px 23px",
              borderRadius: 27,
              overflow: "hidden",
              isolation: "isolate",
              color: "#ffffff",
              textDecoration: "none",
              background: "linear-gradient(125deg, #05226b 0%, #0641b5 50%, #087ef2 100%)",
              border: isDark ? "2px solid #34445B" : "2px solid rgba(105,205,255,0.9)",
              boxShadow: isDark 
                ? "0 17px 35px rgba(0,0,0,0.3)" 
                : "0 17px 35px rgba(12,76,174,0.35), inset 0 2px 4px rgba(255,255,255,0.35)",
            }}
          >
            <div style={{
              position: "absolute", width: 300, height: 300, borderRadius: "50%",
              right: -100, top: -100, background: "radial-gradient(circle, rgba(86,195,255,0.3), transparent 70%)",
              filter: "blur(10px)", zIndex: -1
            }} />

            <div style={{ position: "absolute", right: -15, top: 0, width: 220, height: 220, zIndex: -1 }}>
              <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="walletBody" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2DA0FF" />
                    <stop offset="50%" stopColor="#0551D9" />
                    <stop offset="100%" stopColor="#021C5C" />
                  </linearGradient>
                  <linearGradient id="coinGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="50%" stopColor="#B0C4DE" />
                    <stop offset="100%" stopColor="#778899" />
                  </linearGradient>
                  <linearGradient id="ringGlow" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#00E5FF" stopOpacity="0" />
                    <stop offset="50%" stopColor="#00E5FF" stopOpacity="1" />
                    <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M60 100 L110 50 L140 70 L190 10" stroke="#00D2FF" strokeWidth="8" strokeLinecap="round" opacity="0.3" />
                <path d="M165 10 L190 10 L190 35" stroke="#00D2FF" strokeWidth="8" strokeLinecap="round" opacity="0.3" />
                
                <rect x="50" y="80" width="100" height="80" rx="18" fill="url(#walletBody)" stroke="#6AE1FF" strokeWidth="2"/>
                <path d="M50 95 H120" stroke="#00A3FF" strokeWidth="2" opacity="0.5"/>
                <path d="M150 80 L150 160" stroke="#00A3FF" strokeWidth="2" opacity="0.5"/>
                <rect x="130" y="105" width="35" height="30" rx="8" fill="#022166" stroke="#4FB6FF" strokeWidth="2"/>
                <circle cx="145" cy="120" r="5" fill="#6AE1FF"/>
                <path d="M60 80 L60 65 Q60 55 70 55 L140 55 Q150 55 150 65 L150 80" fill="url(#walletBody)" stroke="#6AE1FF" strokeWidth="2"/>
                
                <circle cx="100" cy="55" r="25" fill="url(#coinGrad)" stroke="#FFFFFF" strokeWidth="3"/>
                <path d="M100 45 L103 52 L110 53 L105 58 L106 65 L100 61 L94 65 L95 58 L90 53 L97 52 Z" fill="#FFD700" />

                <ellipse cx="100" cy="120" rx="90" ry="35" transform="rotate(-15 100 120)" stroke="url(#ringGlow)" strokeWidth="4" fill="none" />
                <ellipse cx="100" cy="120" rx="90" ry="35" transform="rotate(-15 100 120)" stroke="#FFFFFF" strokeWidth="1" opacity="0.6" fill="none" />
              </svg>
            </div>

            <div style={{ position: "relative", zIndex: 1, maxWidth: "65%" }}>
              <h2 style={{ fontSize: 26, lineHeight: 1.1, fontWeight: 900, margin: 0, textShadow: "0 3px 8px rgba(0,0,0,0.3)", letterSpacing: -0.5 }}>
                INVERSIÓN<br />AUTOMÁTICA
              </h2>
              <p style={{ fontSize: 14, lineHeight: 1.5, marginTop: 14, color: "#D6E8FF", fontWeight: 500 }}>
                Invierte tu dinero de forma automática con SG-INVEST.
              </p>
            </div>

            <div style={{ position: "relative", zIndex: 1, marginTop: 22 }}>
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 9, padding: "12px 22px", borderRadius: 30,
                background: "linear-gradient(180deg, #FFFFFF, #DCEFFF)", color: "#0641b5", fontSize: 14, fontWeight: 900,
                boxShadow: "0 6px 15px rgba(0,20,90,0.3), inset 0 2px 3px #FFFFFF", border: "1px solid rgba(255,255,255,0.8)"
              }}>
                Explorar opción <span style={{ fontSize: 20, marginBottom: 2 }}>→</span>
              </span>
            </div>
          </Link>

          {/* TRADING */}
          <Link
            href="/investments/trading"
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: 240,
              padding: "27px 23px",
              borderRadius: 27,
              overflow: "hidden",
              isolation: "isolate",
              color: "#ffffff",
              textDecoration: "none",
              background: "linear-gradient(125deg, #051859 0%, #0B2E8C 50%, #1562D9 100%)",
              border: isDark ? "2px solid #34445B" : "2px solid rgba(115,185,255,0.9)",
              boxShadow: isDark 
                ? "0 17px 35px rgba(0,0,0,0.3)" 
                : "0 17px 35px rgba(10,48,125,0.35), inset 0 2px 4px rgba(255,255,255,0.3)",
            }}
          >
            <div style={{
              position: "absolute", width: 300, height: 300, borderRadius: "50%",
              right: -80, top: -80, background: "radial-gradient(circle, rgba(71,167,255,0.3), transparent 70%)",
              filter: "blur(10px)", zIndex: -1
            }} />

            <div style={{ position: "absolute", right: -15, top: 10, width: 220, height: 220, zIndex: -1 }}>
              <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="tabletGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#0A236B" />
                    <stop offset="100%" stopColor="#02134A" />
                  </linearGradient>
                  <linearGradient id="goldCoin" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFF176" />
                    <stop offset="50%" stopColor="#FFCA28" />
                    <stop offset="100%" stopColor="#F57F17" />
                  </linearGradient>
                  <linearGradient id="ringGlow2" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#00E5FF" stopOpacity="0" />
                    <stop offset="50%" stopColor="#00E5FF" stopOpacity="1" />
                    <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <path d="M100 140 L160 60" stroke="#00D2FF" strokeWidth="12" strokeLinecap="round" opacity="0.2" />
                <path d="M130 60 L160 60 L160 90" stroke="#00D2FF" strokeWidth="12" strokeLinecap="round" opacity="0.2" />

                <rect x="40" y="50" width="110" height="80" rx="8" fill="url(#tabletGrad)" stroke="#6AE1FF" strokeWidth="2" transform="rotate(-10 95 90)"/>
                <g transform="rotate(-10 95 90)" opacity="0.4">
                  <path d="M40 70 H150 M40 90 H150 M40 110 H150" stroke="#6AE1FF" strokeWidth="0.5" strokeDasharray="2 2"/>
                </g>
                
                <g transform="rotate(-10 95 90)">
                  <rect x="60" y="75" width="8" height="20" rx="1" fill="#FF1744" />
                  <path d="M64 65 V100" stroke="#FF1744" strokeWidth="2" />
                  <rect x="75" y="60" width="8" height="25" rx="1" fill="#00E676" />
                  <path d="M79 50 V95" stroke="#00E676" strokeWidth="2" />
                  <rect x="90" y="70" width="8" height="15" rx="1" fill="#FF1744" />
                  <path d="M94 60 V95" stroke="#FF1744" strokeWidth="2" />
                  <rect x="105" y="55" width="8" height="30" rx="1" fill="#00E676" />
                  <path d="M109 45 V95" stroke="#00E676" strokeWidth="2" />
                  <rect x="120" y="65" width="8" height="20" rx="1" fill="#00E676" />
                  <path d="M124 55 V95" stroke="#00E676" strokeWidth="2" />
                </g>

                <ellipse cx="110" cy="145" rx="35" ry="12" fill="#D84315" />
                <ellipse cx="110" cy="140" rx="35" ry="12" fill="url(#goldCoin)" stroke="#FFD54F" strokeWidth="1"/>
                <ellipse cx="110" cy="132" rx="35" ry="12" fill="#D84315" />
                <ellipse cx="110" cy="127" rx="35" ry="12" fill="url(#goldCoin)" stroke="#FFD54F" strokeWidth="1"/>
                <ellipse cx="110" cy="119" rx="35" ry="12" fill="#D84315" />
                <ellipse cx="110" cy="114" rx="35" ry="12" fill="url(#goldCoin)" stroke="#FFD54F" strokeWidth="1"/>
                
                <path d="M110 105 L113 110 L119 111 L115 115 L116 121 L110 118 L104 121 L105 115 L101 111 L107 110 Z" fill="#FFF59D" />

                <ellipse cx="100" cy="125" rx="85" ry="30" transform="rotate(10 100 125)" stroke="url(#ringGlow2)" strokeWidth="4" fill="none" />
                <ellipse cx="100" cy="125" rx="85" ry="30" transform="rotate(10 100 125)" stroke="#FFFFFF" strokeWidth="1" opacity="0.6" fill="none" />
              </svg>
            </div>

            <div style={{ position: "relative", zIndex: 1, maxWidth: "65%" }}>
              <h2 style={{ fontSize: 28, lineHeight: 1.1, fontWeight: 900, margin: 0, textShadow: "0 3px 8px rgba(0,0,0,0.3)", letterSpacing: -0.5 }}>
                TRADING
              </h2>
              <p style={{ fontSize: 14, lineHeight: 1.5, marginTop: 14, color: "#D6E8FF", fontWeight: 500 }}>
                Interactúa con el mercado en vivo y recibe grandes recompensas
              </p>
            </div>

            <div style={{ position: "relative", zIndex: 1, marginTop: 22 }}>
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 9, padding: "12px 22px", borderRadius: 30,
                background: "linear-gradient(180deg, #FFFFFF, #DCEFFF)", color: "#0641b5", fontSize: 14, fontWeight: 900,
                boxShadow: "0 6px 15px rgba(0,20,90,0.3), inset 0 2px 3px #FFFFFF", border: "1px solid rgba(255,255,255,0.8)"
              }}>
                Explorar opción <span style={{ fontSize: 20, marginBottom: 2 }}>→</span>
              </span>
            </div>
          </Link>
        </div>

        {/* AVISO INFORMATIVO */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginTop: 27,
            padding: "18px 20px",
            borderRadius: 22,
            background: isDark 
              ? "linear-gradient(135deg, rgba(30,45,65,0.9), rgba(20,30,45,0.95))" 
              : "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(210,231,255,0.95))",
            border: isDark ? "1px solid #354B68" : "1px solid rgba(99,160,255,0.6)",
            boxShadow: isDark 
              ? "0 8px 20px rgba(0,0,0,0.18)" 
              : "0 8px 20px rgba(42,104,185,0.12), inset 0 1px 2px #ffffff",
          }}
        >
          <div
            style={{
              minWidth: 40,
              height: 40,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(135deg, #168aff, #0751d8)",
              color: "#ffffff",
              fontSize: 24,
              fontWeight: 900,
              boxShadow: "0 5px 12px rgba(0,80,200,0.3)",
              fontFamily: "serif"
            }}
          >
            i
          </div>

          <p
            style={{
              margin: 0,
              color: isDark ? "#C3D2E8" : "#173d78",
              fontSize: 13,
              lineHeight: 1.6,
              fontWeight: 600,
            }}
          >
            Las funciones de SG-INVEST son simulaciones educativas. No se realizan inversiones ni operaciones financieras reales.
          </p>
        </div>
      </div>
    </main>
  );
        }
