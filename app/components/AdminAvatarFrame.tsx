
"use client";

type AdminAvatarFrameProps = {
  imageUrl?: string;
  fallback?: string;
  size?: number;
};

export function AdminAvatarFrame({
  imageUrl,
  fallback = "U",
  size = 100
}: AdminAvatarFrameProps) {
  const avatarSize = size * 0.66;

  return (
    <div
      className="admin-frame"
      style={{
        width: size,
        height: size,
        position: "relative",
        flexShrink: 0,
        margin: "0 auto"
      }}
    >
      <div
        style={{
          position: "absolute",
          width: avatarSize,
          height: avatarSize,
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          overflow: "hidden",
          background: "#24152F",
          border: "2px solid #D9AE54",
          boxShadow: "inset 0 0 12px #000000"
        }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Avatar"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block"
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "grid",
              placeItems: "center",
              color: "#F5D78E",
              fontSize: avatarSize * 0.42,
              fontWeight: 900
            }}
          >
            {fallback}
          </div>
        )}
      </div>

      <svg
        viewBox="0 0 200 200"
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          overflow: "visible",
          pointerEvents: "none"
        }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="adminGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF1A8" />
            <stop offset="35%" stopColor="#D69B35" />
            <stop offset="65%" stopColor="#FFF0A0" />
            <stop offset="100%" stopColor="#8D571B" />
          </linearGradient>

          <linearGradient id="adminPurple" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E7A8FF" />
            <stop offset="50%" stopColor="#8738C9" />
            <stop offset="100%" stopColor="#32104F" />
          </linearGradient>

          <radialGradient id="adminCrystal">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#DCA6FF" />
            <stop offset="100%" stopColor="#7020B9" />
          </radialGradient>

          <filter id="adminGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Aro exterior */}
        <circle
          cx="100"
          cy="105"
          r="67"
          fill="none"
          stroke="url(#adminGold)"
          strokeWidth="5"
          filter="url(#adminGlow)"
        />

        <circle
          cx="100"
          cy="105"
          r="62"
          fill="none"
          stroke="url(#adminPurple)"
          strokeWidth="2"
        />

        {/* Corona superior */}
        <g className="admin-crown" filter="url(#adminGlow)">
          <path
            d="M72 35 L65 13 L85 27 L100 5 L115 27 L135 13 L128 35 Z"
            fill="url(#adminGold)"
            stroke="#FFF0A0"
            strokeWidth="2"
          />
          <path
            d="M72 35 Q100 43 128 35 L124 44 Q100 50 76 44 Z"
            fill="#8B551E"
            stroke="#FFD978"
            strokeWidth="2"
          />
          <path
            d="M100 20 L108 29 L100 38 L92 29 Z"
            fill="url(#adminCrystal)"
            stroke="#F6D5FF"
            strokeWidth="1.5"
          />
        </g>

        {/* Laurel izquierdo */}
        <g fill="url(#adminPurple)" stroke="#E5B8FF" strokeWidth="1">
          <path d="M36 108 Q12 88 23 67 Q43 76 36 108Z" />
          <path d="M35 121 Q9 109 13 91 Q34 94 35 121Z" />
          <path d="M40 136 Q16 133 14 115 Q34 111 40 136Z" />
          <path d="M48 148 Q27 158 18 142 Q34 129 48 148Z" />
          <path d="M53 91 Q35 71 45 53 Q62 66 53 91Z" />
        </g>

        {/* Laurel derecho */}
        <g fill="url(#adminPurple)" stroke="#E5B8FF" strokeWidth="1">
          <path d="M164 108 Q188 88 177 67 Q157 76 164 108Z" />
          <path d="M165 121 Q191 109 187 91 Q166 94 165 121Z" />
          <path d="M160 136 Q184 133 186 115 Q166 111 160 136Z" />
          <path d="M152 148 Q173 158 182 142 Q166 129 152 148Z" />
          <path d="M147 91 Q165 71 155 53 Q138 66 147 91Z" />
        </g>

        {/* Ramas doradas */}
        <path
          d="M40 145 Q52 167 80 177 M160 145 Q148 167 120 177"
          fill="none"
          stroke="url(#adminGold)"
          strokeWidth="3"
        />

        {/* Cristal inferior central */}
        <g className="admin-crystal" filter="url(#adminGlow)">
          <path
            d="M100 159 L120 178 L100 197 L80 178 Z"
            fill="url(#adminCrystal)"
            stroke="#FFE6FF"
            strokeWidth="2"
          />
          <path
            d="M100 159 L100 197 M80 178 L120 178"
            stroke="#F9DFFF"
            strokeWidth="1"
          />
        </g>

        {/* Cristales laterales */}
        <path
          d="M58 153 L68 143 L78 153 L68 163 Z"
          fill="url(#adminCrystal)"
          stroke="#E8B8FF"
        />
        <path
          d="M142 153 L152 143 L162 153 L152 163 Z"
          fill="url(#adminCrystal)"
          stroke="#E8B8FF"
        />

        {/* Destellos */}
        <g className="admin-sparkles" fill="#FFF3B0">
          <path d="M29 48 L32 56 L40 59 L32 62 L29 70 L26 62 L18 59 L26 56Z" />
          <path d="M171 45 L174 52 L181 55 L174 58 L171 65 L168 58 L161 55 L168 52Z" />
          <circle cx="53" cy="34" r="2" />
          <circle cx="147" cy="32" r="2" />
          <circle cx="42" cy="177" r="2" />
          <circle cx="158" cy="177" r="2" />
        </g>
      </svg>

      <style jsx>{`
        .admin-frame {
          isolation: isolate;
        }

        .admin-crown {
          transform-origin: 100px 28px;
          animation: crownGlow 3s ease-in-out infinite;
        }

        .admin-crystal {
          animation: crystalGlow 2.5s ease-in-out infinite;
        }

        .admin-sparkles {
          animation: sparkle 2s ease-in-out infinite alternate;
        }

        @keyframes crownGlow {
          0%, 100% {
            filter: drop-shadow(0 0 3px #DDAA45);
          }
          50% {
            filter: drop-shadow(0 0 9px #FFE18A);
          }
        }

        @keyframes crystalGlow {
          0%, 100% {
            opacity: 0.85;
            filter: drop-shadow(0 0 3px #A54DFF);
          }
          50% {
            opacity: 1;
            filter: drop-shadow(0 0 10px #DCA6FF);
          }
        }

        @keyframes sparkle {
          from { opacity: 0.35; }
          to { opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .admin-frame * {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}

export function AdminTitleBadge() {
  return (
    <>
      <span className="admin-title-badge">
        <span>♛</span>
        ADMINISTRADOR
        <span>✦</span>
      </span>

      <style jsx>{`
        .admin-title-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 20px;
          color: #FFF2C2;
          font-size: 10px;
          font-weight: 1000;
          letter-spacing: 1px;
          background: linear-gradient(
            110deg,
            #37134F,
            #8738A8,
            #BD8536,
            #8738A8,
            #37134F
          );
          background-size: 250% 100%;
          border: 1px solid #EACB78;
          box-shadow:
            0 0 8px rgba(183, 105, 255, 0.45),
            inset 0 0 8px rgba(255, 255, 255, 0.15);
          animation: adminBadgeShine 5s linear infinite;
        }

        @keyframes adminBadgeShine {
          from { background-position: 0% 50%; }
          to { background-position: 250% 50%; }
        }

        @media (prefers-reduced-motion: reduce) {
          .admin-title-badge {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
