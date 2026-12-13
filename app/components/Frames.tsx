"use client";

import { useId, type ReactNode } from "react";

type FrameLevel = "basic" | "elite" | "diamond" | "legend" | "none" | null;

type FrameProps = {
  level: FrameLevel;
  children: ReactNode;
};

// =============================================
// AVATAR FRAME
// =============================================

export function AvatarFrame({ level, children }: FrameProps) {
  if (!level || level === "none") return <>{children}</>;

  return (
    <>
      <div className={`sg-frame-avatar sg-frame-avatar--${level}`}>
        <div className="sg-frame-avatar__photo">
          {children}
        </div>

        <AvatarArtwork level={level} />
      </div>

      <FrameStyles />
    </>
  );
}

// =============================================
// SVG ARTWORK FOR AVATARS
// =============================================

function AvatarArtwork({ level }: { level: Exclude<FrameLevel, "none" | null> }) {
  const id = useId().replace(/:/g, "");
  const gold = `gold-${id}`;
  const silver = `silver-${id}`;
  const purple = `purple-${id}`;
  const crystal = `crystal-${id}`;
  const glow = `glow-${id}`;

  return (
    <svg
      viewBox="0 0 200 200"
      className="sg-frame-avatar__art"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7B8" />
          <stop offset="25%" stopColor="#D88B16" />
          <stop offset="50%" stopColor="#FFF0A0" />
          <stop offset="75%" stopColor="#A65A0C" />
          <stop offset="100%" stopColor="#FFE18A" />
        </linearGradient>

        <linearGradient id={silver} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#91BCEB" />
          <stop offset="55%" stopColor="#F4FBFF" />
          <stop offset="80%" stopColor="#547BAF" />
          <stop offset="100%" stopColor="#EAF8FF" />
        </linearGradient>

        <linearGradient id={purple} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE8A0" />
          <stop offset="35%" stopColor="#B34BEB" />
          <stop offset="65%" stopColor="#64219E" />
          <stop offset="100%" stopColor="#F5B5FF" />
        </linearGradient>

        <radialGradient id={crystal}>
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#9AF5FF" />
          <stop offset="75%" stopColor="#159DEB" />
          <stop offset="100%" stopColor="#073D99" />
        </radialGradient>

        <filter id={glow} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* BASE COMÚN: AROS METÁLICOS */}
      <circle
        cx="100"
        cy="100"
        r="76"
        fill="none"
        stroke={
          level === "elite" ? `url(#${gold})`
          : level === "legend" ? `url(#${purple})`
          : `url(#${silver})`
        }
        strokeWidth="7"
        filter={`url(#${glow})`}
      />

      <circle
        cx="100"
        cy="100"
        r="69"
        fill="none"
        stroke={
          level === "elite" ? "#FFD56B"
          : level === "legend" ? "#C35AFF"
          : level === "diamond" ? "#37DFFF"
          : "#DCEEFF"
        }
        strokeWidth="2"
      />

      {/* DETALLES METÁLICOS LATERALES */}
      <path
        d="M27 72 L13 57 L24 91 L34 83 Z"
        fill={level === "elite" ? `url(#${gold})` : level === "legend" ? `url(#${purple})` : `url(#${silver})`}
        stroke="#FFFFFF"
        strokeOpacity=".65"
        strokeWidth="1"
      />

      <path
        d="M173 72 L187 57 L176 91 L166 83 Z"
        fill={level === "elite" ? `url(#${gold})` : level === "legend" ? `url(#${purple})` : `url(#${silver})`}
        stroke="#FFFFFF"
        strokeOpacity=".65"
        strokeWidth="1"
      />

      {/* BÁSICO: ESTRELLA Y PLACAS DE PLATA */}
      {level === "basic" && (
        <g filter={`url(#${glow})`}>
          <path
            d="M100 160 L108 177 L127 179 L113 192 L117 210 L100 201 L83 210 L87 192 L73 179 L92 177 Z"
            fill={`url(#${silver})`}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <path
            d="M45 36 L61 43 L48 57 L37 48 Z"
            fill={`url(#${silver})`}
            stroke="#FFFFFF"
          />
          <path
            d="M155 36 L139 43 L152 57 L163 48 Z"
            fill={`url(#${silver})`}
            stroke="#FFFFFF"
          />
          <path
            d="M100 17 L104 25 L113 28 L104 31 L100 40 L96 31 L87 28 L96 25 Z"
            fill="#DDF5FF"
          />
        </g>
      )}

      {/* ÉLITE: CORONA DORADA Y LAURELES */}
      {level === "elite" && (
        <g filter={`url(#${glow})`}>
          <path
            d="M65 39 L57 12 L82 29 L100 4 L118 29 L143 12 L135 39 Z"
            fill={`url(#${gold})`}
            stroke="#FFF0A0"
            strokeWidth="2"
          />
          <path
            d="M65 39 Q100 49 135 39 L130 49 Q100 57 70 49 Z"
            fill="#A65A0C"
            stroke="#FFE18A"
            strokeWidth="2"
          />
          <path
            d="M100 17 L110 30 L100 42 L90 30 Z"
            fill={`url(#${crystal})`}
            stroke="#FFF0A0"
            strokeWidth="2"
          />

          <g fill={`url(#${gold})`} stroke="#FFE6A0" strokeWidth="1">
            <path d="M35 108 Q13 83 27 65 Q47 79 35 108Z" />
            <path d="M39 130 Q13 117 18 98 Q40 103 39 130Z" />
            <path d="M48 148 Q24 150 20 130 Q42 126 48 148Z" />
            <path d="M165 108 Q187 83 173 65 Q153 79 165 108Z" />
            <path d="M161 130 Q187 117 182 98 Q160 103 161 130Z" />
            <path d="M152 148 Q176 150 180 130 Q158 126 152 148Z" />
          </g>

          <path
            d="M100 163 L119 181 L100 199 L81 181 Z"
            fill={`url(#${gold})`}
            stroke="#FFF1A8"
            strokeWidth="2"
          />
        </g>
      )}

      {/* DIAMANTE: CRISTALES Y ALAS */}
      {level === "diamond" && (
        <g filter={`url(#${glow})`}>
          <path
            d="M100 3 L125 28 L100 56 L75 28 Z"
            fill={`url(#${crystal})`}
            stroke="#E1FFFF"
            strokeWidth="3"
          />
          <path
            d="M100 3 L100 56 M75 28 L125 28"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />

          <path
            d="M28 120 L8 93 L33 101 L20 77 L52 94 L43 115 Z"
            fill={`url(#${crystal})`}
            stroke="#C9FFFF"
            strokeWidth="2"
          />
          <path
            d="M172 120 L192 93 L167 101 L180 77 L148 94 L157 115 Z"
            fill={`url(#${crystal})`}
            stroke="#C9FFFF"
            strokeWidth="2"
          />

          <path
            d="M100 154 L125 180 L100 207 L75 180 Z"
            fill={`url(#${crystal})`}
            stroke="#E1FFFF"
            strokeWidth="3"
          />
          <path
            d="M100 154 L100 207 M75 180 L125 180"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />

          <path
            d="M48 151 L68 160 L81 177 L54 169 Z"
            fill="#C9F9FF"
            stroke="#168DE5"
            strokeWidth="2"
          />
          <path
            d="M152 151 L132 160 L119 177 L146 169 Z"
            fill="#C9F9FF"
            stroke="#168DE5"
            strokeWidth="2"
          />
        </g>
      )}

      {/* LEYENDA: CORONA REAL, ALAS Y CRISTALES VIOLETAS */}
      {level === "legend" && (
        <g filter={`url(#${glow})`}>
          <path
            d="M61 40 L51 9 L79 29 L100 0 L121 29 L149 9 L139 40 Z"
            fill={`url(#${gold})`}
            stroke="#FFF0A0"
            strokeWidth="2"
          />
          <path
            d="M61 40 Q100 53 139 40 L133 51 Q100 61 67 51 Z"
            fill="#7D3C13"
            stroke="#FFE18A"
            strokeWidth="2"
          />
          <path
            d="M100 12 L114 29 L100 46 L86 29 Z"
            fill={`url(#${purple})`}
            stroke="#FFE9FF"
            strokeWidth="2"
          />

          <g fill={`url(#${purple})`} stroke="#F0C7FF" strokeWidth="1.5">
            <path d="M32 116 Q4 90 21 62 Q47 76 32 116Z" />
            <path d="M37 139 Q8 125 15 101 Q42 108 37 139Z" />
            <path d="M49 157 Q19 163 17 137 Q42 130 49 157Z" />
            <path d="M168 116 Q196 90 179 62 Q153 76 168 116Z" />
            <path d="M163 139 Q192 125 185 101 Q158 108 163 139Z" />
            <path d="M151 157 Q181 163 183 137 Q158 130 151 157Z" />
          </g>

          <path
            d="M100 153 L124 178 L100 205 L76 178 Z"
            fill={`url(#${purple})`}
            stroke="#FFE7A0"
            strokeWidth="3"
          />
          <path
            d="M100 153 L100 205 M76 178 L124 178"
            stroke="#FFE7FF"
            strokeWidth="1.5"
          />

          <path
            d="M43 153 L58 142 L70 159 L58 170 Z"
            fill={`url(#${gold})`}
            stroke="#FFE7A0"
          />
          <path
            d="M157 153 L142 142 L130 159 L142 170 Z"
            fill={`url(#${gold})`}
            stroke="#FFE7A0"
          />

          <path
            d="M19 46 L23 55 L32 59 L23 63 L19 72 L15 63 L6 59 L15 55 Z"
            fill="#FFF0A8"
          />
          <path
            d="M181 46 L185 55 L194 59 L185 63 L181 72 L177 63 L168 59 L177 55 Z"
            fill="#FFF0A8"
          />
        </g>
      )}
    </svg>
  );
}

// =============================================
// NAME FRAME
// =============================================

export function NameFrame({ level, children }: FrameProps) {
  if (!level || level === "none") return <>{children}</>;

  return (
    <>
      <div className={`sg-frame-name sg-frame-name--${level}`}>
        <NameArtwork level={level} />
        <span className="sg-frame-name__content">{children}</span>
      </div>

      <FrameStyles />
    </>
  );
}

// =============================================
// SVG ARTWORK FOR NAMES
// =============================================

function NameArtwork({ level }: { level: Exclude<FrameLevel, "none" | null> }) {
  const id = useId().replace(/:/g, "");
  const metal = `name-metal-${id}`;
  const shine = `name-shine-${id}`;
  const glow = `name-glow-${id}`;

  const colors = {
    basic: ["#F4FBFF", "#789BC7", "#315A91"],
    elite: ["#FFF1A8", "#E8A526", "#78400D"],
    diamond: ["#E3FFFF", "#36DFFF", "#0755B5"],
    legend: ["#FFF0B0", "#C45AFF", "#64169B"],
  }[level];

  return (
    <svg 
      viewBox="0 0 360 90" 
      className="sg-frame-name__art" 
      aria-hidden="true"
      preserveAspectRatio="none" // CLAVE: Permite que el SVG se estire horizontalmente sin deformarse
    >
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="45%" stopColor={colors[1]} />
          <stop offset="100%" stopColor={colors[2]} />
        </linearGradient>

        <linearGradient id={shine} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={colors[2]} />
          <stop offset="50%" stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>

        <filter id={glow}>
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* PLACA PRINCIPAL */}
      <path
        d="M27 15 L333 15 L352 45 L333 75 L27 75 L8 45 Z"
        fill="#06152B"
        stroke={`url(#${metal})`}
        strokeWidth="8"
        filter={`url(#${glow})`}
      />

      <path
        d="M34 23 L326 23 L342 45 L326 67 L34 67 L18 45 Z"
        fill="#102642"
        stroke={`url(#${shine})`}
        strokeWidth="2"
      />

      <path
        d="M45 18 L315 18"
        stroke={colors[0]}
        strokeWidth="2"
        opacity=".8"
      />

      <path
        d="M45 72 L315 72"
        stroke={colors[1]}
        strokeWidth="2"
        opacity=".8"
      />

      {/* DETALLES LATERALES */}
      <path
        d="M8 45 L28 31 L28 59 Z"
        fill={`url(#${metal})`}
        stroke={colors[0]}
      />
      <path
        d="M352 45 L332 31 L332 59 Z"
        fill={`url(#${metal})`}
        stroke={colors[0]}
      />

      {level === "basic" && (
        <g>
          <path
            d="M43 28 L49 39 L62 40 L52 49 L55 62 L43 55 L31 62 L34 49 L24 40 L37 39 Z"
            fill={`url(#${metal})`}
            stroke={colors[0]}
            strokeWidth="2"
          />
          <path d="M317 31 L328 45 L317 59" fill="none" stroke={colors[0]} strokeWidth="3" />
        </g>
      )}

      {level === "elite" && (
        <g filter={`url(#${glow})`}>
          <path
            d="M35 35 L28 11 L48 27 L60 5 L72 27 L91 11 L84 38 Z"
            fill={`url(#${metal})`}
            stroke={colors[0]}
            strokeWidth="2"
          />
          <path
            d="M35 35 Q60 44 84 38 L80 46 L39 46 Z"
            fill={colors[2]}
            stroke={colors[0]}
          />
        </g>
      )}

      {level === "diamond" && (
        <g filter={`url(#${glow})`}>
          <path
            d="M48 10 L72 45 L48 80 L24 45 Z"
            fill={`url(#${metal})`}
            stroke={colors[0]}
            strokeWidth="2"
          />
          <path
            d="M48 10 L48 80 M24 45 L72 45"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
        </g>
      )}

      {level === "legend" && (
        <g filter={`url(#${glow})`}>
          <path
            d="M35 35 L28 8 L48 26 L60 0 L72 26 L92 8 L85 39 Z"
            fill={`url(#${metal})`}
            stroke="#FFE8A0"
            strokeWidth="2"
          />
          <path
            d="M35 35 Q60 45 85 39 L80 48 L40 48 Z"
            fill={colors[2]}
            stroke="#FFE8A0"
          />
          <path
            d="M60 13 L71 27 L60 40 L49 27 Z"
            fill="#8E28C7"
            stroke="#FFE8FF"
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
}

// =============================================
// ESTILOS
// =============================================

function FrameStyles() {
  return (
    <style jsx global>{`
      /* =====================================
         AVATAR
      ===================================== */
      .sg-frame-avatar {
        position: relative;
        display: inline-grid;
        place-items: center;
        isolation: isolate;
        line-height: 0;
        overflow: visible;
        padding: 8px; /* Añadido para que el SVG no se corte */
      }

      .sg-frame-avatar__photo {
        position: relative;
        z-index: 1;
        display: grid;
        place-items: center;
        width: 100%;
        height: 100%;
        overflow: hidden;
        border-radius: 50%;
        background: #071326;
      }

      .sg-frame-avatar__photo > img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 50%;
      }

      .sg-frame-avatar__art {
        position: absolute;
        z-index: 2;
        inset: -10%; /* Ajustado para no salirse del contenedor padre */
        width: 120%;
        height: 120%;
        overflow: visible;
        pointer-events: none;
      }

      .sg-frame-avatar--basic {
        filter: drop-shadow(0 0 5px rgba(35, 140, 255, .55));
      }

      .sg-frame-avatar--elite {
        filter: drop-shadow(0 0 6px rgba(255, 181, 27, .6));
      }

      .sg-frame-avatar--diamond {
        filter: drop-shadow(0 0 7px rgba(0, 191, 255, .65));
      }

      .sg-frame-avatar--legend {
        filter: drop-shadow(0 0 9px rgba(192, 44, 255, .75));
        animation: sgLegendAvatarGlow 2.8s ease-in-out infinite alternate;
      }

      @keyframes sgLegendAvatarGlow {
        from { filter: drop-shadow(0 0 5px rgba(192, 44, 255, .5)); }
        to { filter: drop-shadow(0 0 15px rgba(192, 44, 255, 1)); }
      }

      /* =====================================
         NOMBRE
      ===================================== */
      .sg-frame-name {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        min-width: 140px; /* Aumentado para dar espacio a los adornos */
        min-height: 42px;
        padding: 9px 45px; /* Aumentado para que el texto no toque las coronas */
        isolation: isolate;
        white-space: nowrap;
        line-height: 1.2;
        color: #FFFFFF;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: .4px;
        text-transform: uppercase;
      }

      .sg-frame-name__art {
        position: absolute;
        z-index: 0;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
        pointer-events: none;
      }

      .sg-frame-name__content {
        position: relative;
        z-index: 1;
        display: block;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 2px 3px #000;
      }

      .sg-frame-name--basic {
        color: #F5FBFF;
        filter: drop-shadow(0 0 5px rgba(35, 140, 255, .45));
      }

      .sg-frame-name--elite {
        color: #FFF1A8;
        filter: drop-shadow(0 0 6px rgba(255, 181, 27, .55));
      }

      .sg-frame-name--diamond {
        color: #E3FFFF;
        filter: drop-shadow(0 0 7px rgba(0, 191, 255, .6));
      }

      .sg-frame-name--legend {
        color: #FFF0B0;
        filter: drop-shadow(0 0 8px rgba(192, 44, 255, .7));
        animation: sgLegendNameGlow 2.8s ease-in-out infinite alternate;
      }

      @keyframes sgLegendNameGlow {
        from { filter: drop-shadow(0 0 4px rgba(192, 44, 255, .5)); }
        to { filter: drop-shadow(0 0 12px rgba(192, 44, 255, 1)); }
      }

      @media (prefers-reduced-motion: reduce) {
        .sg-frame-avatar--legend,
        .sg-frame-name--legend {
          animation: none !important;
        }
      }
    `}</style>
  );
      }
