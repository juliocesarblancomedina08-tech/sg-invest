
"use client";

import type { ReactNode } from "react";

type FrameLevel = "basic" | "elite" | "diamond" | "legend" | "none" | null;

interface FrameProps {
  level: FrameLevel;
  children: ReactNode;
}

// =============================================
// MARCO PARA EL AVATAR
// =============================================

export function AvatarFrame({ level, children }: FrameProps) {
  if (!level || level === "none") {
    return <>{children}</>;
  }

  return (
    <>
      <div className={`sg-avatar-frame sg-avatar-frame--${level}`}>
        <div className="sg-avatar-frame__inner">
          {children}
        </div>

        <span className="sg-avatar-frame__side sg-avatar-frame__side--left" />
        <span className="sg-avatar-frame__side sg-avatar-frame__side--right" />

        {level === "basic" && (
          <>
            <span className="sg-avatar-frame__star" />
            <span className="sg-avatar-frame__detail sg-avatar-frame__detail--top" />
          </>
        )}

        {level === "elite" && (
          <>
            <span className="sg-avatar-frame__crown" />
            <span className="sg-avatar-frame__gem sg-avatar-frame__gem--bottom" />
          </>
        )}

        {level === "diamond" && (
          <>
            <span className="sg-avatar-frame__gem sg-avatar-frame__gem--top" />
            <span className="sg-avatar-frame__gem sg-avatar-frame__gem--bottom" />
            <span className="sg-avatar-frame__wing sg-avatar-frame__wing--left" />
            <span className="sg-avatar-frame__wing sg-avatar-frame__wing--right" />
          </>
        )}

        {level === "legend" && (
          <>
            <span className="sg-avatar-frame__crown" />
            <span className="sg-avatar-frame__gem sg-avatar-frame__gem--top" />
            <span className="sg-avatar-frame__gem sg-avatar-frame__gem--bottom" />
            <span className="sg-avatar-frame__wing sg-avatar-frame__wing--left" />
            <span className="sg-avatar-frame__wing sg-avatar-frame__wing--right" />
          </>
        )}
      </div>

      <FrameStyles />
    </>
  );
}

// =============================================
// MARCO PARA EL NOMBRE
// =============================================

export function NameFrame({ level, children }: FrameProps) {
  if (!level || level === "none") {
    return <>{children}</>;
  }

  return (
    <>
      <div className={`sg-name-frame sg-name-frame--${level}`}>
        <span className="sg-name-frame__decoration sg-name-frame__decoration--left" />

        {level === "basic" && (
          <span className="sg-name-frame__emblem sg-name-frame__emblem--star" />
        )}

        {level === "elite" && (
          <span className="sg-name-frame__emblem sg-name-frame__emblem--crown" />
        )}

        {level === "diamond" && (
          <span className="sg-name-frame__emblem sg-name-frame__emblem--diamond" />
        )}

        {level === "legend" && (
          <span className="sg-name-frame__emblem sg-name-frame__emblem--legend" />
        )}

        <span className="sg-name-frame__content">
          {children}
        </span>

        <span className="sg-name-frame__decoration sg-name-frame__decoration--right" />
      </div>

      <FrameStyles />
    </>
  );
}

// =============================================
// ESTILOS DE TODOS LOS MARCOS
// =============================================

function FrameStyles() {
  return (
    <style>{`

      /* =====================================
         AVATAR - ESTRUCTURA GENERAL
      ===================================== */

      .sg-avatar-frame {
        --frame-main: #a9b8cc;
        --frame-light: #eaf6ff;
        --frame-dark: #304b72;
        --frame-glow: rgba(40, 140, 255, .65);

        position: relative;
        display: inline-grid;
        place-items: center;
        padding: 8px;
        border-radius: 50%;
        isolation: isolate;
        box-sizing: border-box;

        background:
          conic-gradient(
            from 0deg,
            var(--frame-dark),
            var(--frame-light),
            var(--frame-main),
            var(--frame-dark),
            var(--frame-light),
            var(--frame-main),
            var(--frame-dark)
          );

        box-shadow:
          0 0 9px var(--frame-glow),
          0 0 20px var(--frame-glow),
          inset 0 0 9px rgba(255,255,255,.8);
      }

      .sg-avatar-frame::before {
        content: "";
        position: absolute;
        inset: 3px;
        border: 2px solid var(--frame-light);
        border-radius: 50%;
        pointer-events: none;
        z-index: 3;
        box-shadow:
          inset 0 0 7px var(--frame-glow),
          0 0 7px var(--frame-glow);
      }

      .sg-avatar-frame::after {
        content: "";
        position: absolute;
        inset: -5px;
        border: 2px solid var(--frame-main);
        border-radius: 50%;
        opacity: .65;
        pointer-events: none;
        z-index: -1;
      }

      .sg-avatar-frame__inner {
        position: relative;
        z-index: 2;
        display: grid;
        place-items: center;
        overflow: hidden;
        border-radius: 50%;
        background: #071326;
      }

      .sg-avatar-frame__inner > * {
        display: block;
        max-width: 100%;
        max-height: 100%;
        border-radius: 50%;
        object-fit: cover;
      }

      .sg-avatar-frame__side {
        position: absolute;
        z-index: 4;
        top: 27%;
        width: 13px;
        height: 46%;
        background: linear-gradient(
          90deg,
          var(--frame-dark),
          var(--frame-light),
          var(--frame-main)
        );
        border: 1px solid var(--frame-light);
        filter: drop-shadow(0 0 5px var(--frame-glow));
      }

      .sg-avatar-frame__side--left {
        left: -3px;
        clip-path: polygon(100% 0, 100% 100%, 0 75%, 25% 50%, 0 25%);
      }

      .sg-avatar-frame__side--right {
        right: -3px;
        clip-path: polygon(0 0, 100% 25%, 75% 50%, 100% 75%, 0 100%);
      }

      /* =====================================
         BÁSICO - PLATA Y AZUL
      ===================================== */

      .sg-avatar-frame--basic {
        --frame-main: #9eafc7;
        --frame-light: #f0f7ff;
        --frame-dark: #315c9a;
        --frame-glow: rgba(0, 115, 255, .75);
      }

      .sg-avatar-frame--basic .sg-avatar-frame__star {
        position: absolute;
        z-index: 5;
        bottom: -7px;
        left: 50%;
        width: 25px;
        height: 25px;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #fff, #9dbce4, #496b9e);
        clip-path: polygon(
          50% 0, 62% 35%, 100% 38%, 70% 60%,
          80% 100%, 50% 77%, 20% 100%, 30% 60%,
          0 38%, 38% 35%
        );
        filter: drop-shadow(0 0 5px #4eaaff);
      }

      .sg-avatar-frame--basic .sg-avatar-frame__detail {
        position: absolute;
        top: -4px;
        left: 50%;
        width: 30px;
        height: 8px;
        transform: translateX(-50%);
        background: linear-gradient(90deg, transparent, #fff, #27aaff, transparent);
        border-radius: 50%;
        box-shadow: 0 0 9px #168dff;
      }

      /* =====================================
         ÉLITE - ORO Y CORONA
      ===================================== */

      .sg-avatar-frame--elite {
        --frame-main: #f6a800;
        --frame-light: #fff2a8;
        --frame-dark: #784000;
        --frame-glow: rgba(255, 166, 0, .8);

        background:
          conic-gradient(
            #693600,
            #fff0a0,
            #ffae00,
            #fff7c2,
            #9b5000,
            #ffca35,
            #693600
          );
      }

      .sg-avatar-frame--elite .sg-avatar-frame__crown,
      .sg-avatar-frame--legend .sg-avatar-frame__crown {
        position: absolute;
        z-index: 6;
        top: -17px;
        left: 50%;
        width: 43px;
        height: 29px;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #fff5a3, #ffb000, #9b5100);
        clip-path: polygon(
          0 30%, 22% 48%, 25% 0, 50% 35%,
          75% 0, 78% 48%, 100% 30%,
          88% 100%, 12% 100%
        );
        filter: drop-shadow(0 0 7px var(--frame-glow));
      }

      .sg-avatar-frame--elite .sg-avatar-frame__gem--bottom {
        position: absolute;
        z-index: 6;
        bottom: -9px;
        left: 50%;
        width: 27px;
        height: 27px;
        transform: translateX(-50%) rotate(45deg);
        background: linear-gradient(135deg, #fff8bd, #ffbd17, #a85b00);
        border: 2px solid #fff0a1;
        box-shadow: 0 0 10px #ffb000;
      }

      /* =====================================
         DIAMANTE - CRISTALES CIAN
      ===================================== */

      .sg-avatar-frame--diamond {
        --frame-main: #00c8ff;
        --frame-light: #d7fbff;
        --frame-dark: #0754b7;
        --frame-glow: rgba(0, 195, 255, .9);

        background:
          conic-gradient(
            #063a9b,
            #e0ffff,
            #00c8ff,
            #1451c2,
            #b7f8ff,
            #0878e8,
            #063a9b
          );
      }

      .sg-avatar-frame__gem {
        position: absolute;
        z-index: 6;
        width: 28px;
        height: 28px;
        transform: translateX(-50%) rotate(45deg);
        background: linear-gradient(
          135deg,
          #ffffff,
          #5be8ff,
          #0879df,
          #c5ffff
        );
        border: 2px solid #d9ffff;
        box-shadow: 0 0 12px #00cfff;
        clip-path: polygon(50% 0, 100% 35%, 80% 100%, 20% 100%, 0 35%);
      }

      .sg-avatar-frame__gem--top {
        top: -10px;
        left: 50%;
      }

      .sg-avatar-frame__gem--bottom {
        bottom: -10px;
        left: 50%;
      }

      .sg-avatar-frame__wing {
        position: absolute;
        z-index: 5;
        bottom: 4px;
        width: 37px;
        height: 22px;
        background: linear-gradient(135deg, #e8ffff, #00aaff, #0751b5);
        border: 1px solid #b8f8ff;
        filter: drop-shadow(0 0 5px #00cfff);
      }

      .sg-avatar-frame__wing--left {
        left: -13px;
        transform: rotate(25deg);
        clip-path: polygon(0 0, 100% 20%, 80% 100%, 40% 60%);
      }

      .sg-avatar-frame__wing--right {
        right: -13px;
        transform: scaleX(-1) rotate(25deg);
        clip-path: polygon(0 0, 100% 20%, 80% 100%, 40% 60%);
      }

      /* =====================================
         LEYENDA - ORO Y ENERGÍA VIOLETA
      ===================================== */

      .sg-avatar-frame--legend {
        --frame-main: #d9a52e;
        --frame-light: #fff0a8;
        --frame-dark: #6122a5;
        --frame-glow: rgba(184, 35, 255, .95);

        background:
          conic-gradient(
            #6b249d,
            #ffdc66,
            #f49b00,
            #8c24c7,
            #ffe58a,
            #bd36ff,
            #6b249d
          );

        animation: sgLegendPulse 2.5s ease-in-out infinite alternate;
      }

      .sg-avatar-frame--legend::before {
        border-color: #ffdf83;
        box-shadow:
          inset 0 0 12px #9f28ff,
          0 0 12px #db38ff;
      }

      .sg-avatar-frame--legend::after {
        border-color: #c24bff;
        border-style: dashed;
        opacity: .8;
      }

      .sg-avatar-frame--legend .sg-avatar-frame__gem {
        background: linear-gradient(135deg, #fff3a0, #a523ff, #ffca39);
        border-color: #ffe49a;
        box-shadow: 0 0 15px #c52cff;
      }

      .sg-avatar-frame--legend .sg-avatar-frame__wing {
        background: linear-gradient(135deg, #fff1a3, #d62cff, #6c168f);
        border-color: #ffd76b;
        filter: drop-shadow(0 0 7px #c72cff);
      }

      @keyframes sgLegendPulse {
        from {
          filter: drop-shadow(0 0 5px rgba(190, 35, 255, .5));
        }
        to {
          filter: drop-shadow(0 0 15px rgba(190, 35, 255, 1));
        }
      }

      /* =====================================
         NOMBRE - ESTRUCTURA GENERAL
      ===================================== */

      .sg-name-frame {
        --name-main: #a9b8cc;
        --name-light: #f0f7ff;
        --name-dark: #315c9a;
        --name-glow: rgba(0, 115, 255, .6);

        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 32px;
        padding: 5px 22px;
        box-sizing: border-box;
        isolation: isolate;

        color: var(--name-light);
        font-size: 13px;
        font-weight: 900;
        letter-spacing: .6px;
        text-transform: uppercase;
        white-space: nowrap;

        background: linear-gradient(
          180deg,
          #182d4c,
          #07152c 55%,
          #102c50
        );

        border: 2px solid var(--name-main);
        clip-path: polygon(
          7% 0, 93% 0, 100% 50%,
          93% 100%, 7% 100%, 0 50%
        );

        box-shadow: 0 0 12px var(--name-glow);
        filter: drop-shadow(0 0 5px var(--name-glow));
      }

      .sg-name-frame__content {
        position: relative;
        z-index: 3;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 1px 3px #000;
      }

      .sg-name-frame__decoration {
        position: absolute;
        z-index: 2;
        top: 50%;
        width: 13px;
        height: 70%;
        transform: translateY(-50%);
        background: linear-gradient(
          90deg,
          var(--name-dark),
          var(--name-light),
          var(--name-main)
        );
        opacity: .9;
      }

      .sg-name-frame__decoration--left {
        left: 2px;
        clip-path: polygon(0 0, 100% 50%, 0 100%, 30% 50%);
      }

      .sg-name-frame__decoration--right {
        right: 2px;
        transform: translateY(-50%) scaleX(-1);
        clip-path: polygon(0 0, 100% 50%, 0 100%, 30% 50%);
      }

      .sg-name-frame__emblem {
        position: absolute;
        z-index: 4;
        left: -2px;
        top: 50%;
        transform: translateY(-50%);
        width: 25px;
        height: 25px;
        filter: drop-shadow(0 0 5px var(--name-glow));
      }

      /* =====================================
         EMBLEMAS DE NOMBRE
      ===================================== */

      .sg-name-frame__emblem--star {
        background: linear-gradient(135deg, #fff, #b4c9e9, #45699e);
        clip-path: polygon(
          50% 0, 62% 35%, 100% 38%, 70% 60%,
          80% 100%, 50% 77%, 20% 100%, 30% 60%,
          0 38%, 38% 35%
        );
      }

      .sg-name-frame__emblem--crown {
        width: 29px;
        height: 24px;
        background: linear-gradient(135deg, #fff5a3, #ffb000, #9b5100);
        clip-path: polygon(
          0 20%, 25% 45%, 30% 0, 50% 35%,
          70% 0, 75% 45%, 100% 20%,
          90% 100%, 10% 100%
        );
      }

      .sg-name-frame__emblem--diamond {
        width: 23px;
        height: 27px;
        background: linear-gradient(135deg, #fff, #00dfff, #0751b5);
        clip-path: polygon(50% 0, 100% 35%, 80% 100%, 20% 100%, 0 35%);
      }

      .sg-name-frame__emblem--legend {
        width: 30px;
        height: 28px;
        background: linear-gradient(135deg, #fff0a0, #a522ff, #ffb900);
        clip-path: polygon(
          0 20%, 25% 45%, 30% 0, 50% 35%,
          70% 0, 75% 45%, 100% 20%,
          90% 100%, 10% 100%
        );
      }

      /* =====================================
         NOMBRE BÁSICO
      ===================================== */

      .sg-name-frame--basic {
        --name-main: #a9c5e8;
        --name-light: #f1f7ff;
        --name-dark: #315c9a;
        --name-glow: rgba(0, 125, 255, .8);
      }

      /* =====================================
         NOMBRE ÉLITE
      ===================================== */

      .sg-name-frame--elite {
        --name-main: #ffbd26;
        --name-light: #fff2a6;
        --name-dark: #884600;
        --name-glow: rgba(255, 166, 0, .8);

        background: linear-gradient(180deg, #56300a, #211000, #704000);
      }

      /* =====================================
         NOMBRE DIAMANTE
      ===================================== */

      .sg-name-frame--diamond {
        --name-main: #00d9ff;
        --name-light: #d7ffff;
        --name-dark: #0754b7;
        --name-glow: rgba(0, 200, 255, .9);

        background: linear-gradient(180deg, #075078, #04182f, #075078);
      }

      /* =====================================
         NOMBRE LEYENDA
      ===================================== */

      .sg-name-frame--legend {
        --name-main: #d8a5ff;
        --name-light: #fff1c1;
        --name-dark: #6819a5;
        --name-glow: rgba(192, 35, 255, .95);

        background: linear-gradient(
          180deg,
          #67138e,
          #210d42,
          #9a239e
        );

        border-color: #ffc84a;
        animation: sgNameLegendPulse 2.5s ease-in-out infinite alternate;
      }

      .sg-name-frame--legend .sg-name-frame__content {
        color: #fff2c4;
        text-shadow:
          0 0 5px #d62cff,
          0 0 10px #a322ff,
          0 2px 3px #000;
      }

      @keyframes sgNameLegendPulse {
        from {
          filter: drop-shadow(0 0 4px rgba(190, 35, 255, .5));
        }
        to {
          filter: drop-shadow(0 0 12px rgba(190, 35, 255, 1));
        }
      }

      /* =====================================
         AJUSTES PARA PANTALLAS PEQUEÑAS
      ===================================== */

      @media (max-width: 480px) {
        .sg-name-frame {
          font-size: 11px;
          min-height: 29px;
          padding: 4px 19px;
        }

        .sg-name-frame__emblem {
          transform: translateY(-50%) scale(.85);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .sg-avatar-frame--legend,
        .sg-name-frame--legend {
          animation: none;
        }
      }

    `}</style>
  );
}
