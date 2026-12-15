
"use client";

type AchievementBadgeProps = {
  code: string | null | undefined;
  className?: string;
};

const BADGES: Record<
  string,
  { label: string; symbol: string; className: string }
> = {
  admin: {
    label: "ADMINISTRADOR",
    symbol: "♛",
    className: "achievement-admin",
  },
  novato: {
    label: "NOVATO",
    symbol: "✦",
    className: "achievement-novato",
  },
  pro_trader: {
    label: "PRO TRADER",
    symbol: "♛",
    className: "achievement-pro",
  },
};

export default function AchievementBadge({
  code,
  className = "",
}: AchievementBadgeProps) {
  if (!code) return null;

  const badge = BADGES[code.toLowerCase()];

  if (!badge) return null;

  return (
    <>
      <span
        className={`achievement-badge ${badge.className} ${className}`}
        title={badge.label}
        aria-label={`Insignia ${badge.label}`}
        role="img"
      >
        <span className="achievement-symbol">{badge.symbol}</span>

        <span className="achievement-label">{badge.label}</span>

        <span className="achievement-sparkle">✦</span>

        <span className="achievement-shine" />
      </span>

      <style jsx>{`
        .achievement-badge {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 7px 13px;
          border-radius: 20px;
          overflow: hidden;
          white-space: nowrap;
          font-family: Arial, sans-serif;
          font-size: 10px;
          font-weight: 1000;
          letter-spacing: 1.1px;
          line-height: 1.2;
          isolation: isolate;
          vertical-align: middle;
          user-select: none;
        }

        .achievement-symbol,
        .achievement-sparkle,
        .achievement-label {
          position: relative;
          z-index: 2;
        }

        .achievement-symbol {
          font-size: 13px;
        }

        .achievement-sparkle {
          font-size: 11px;
        }

        .achievement-shine {
          position: absolute;
          z-index: 1;
          top: -50%;
          left: -70%;
          width: 35%;
          height: 200%;
          transform: rotate(25deg);
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.55),
            transparent
          );
          animation: badgeReflection 4s ease-in-out infinite;
          pointer-events: none;
        }

        /* FUNDADOR / ADMIN */

        .achievement-admin {
          color: #fff1c4;
          background: linear-gradient(
            110deg,
            #321044,
            #702b91,
            #bd8536,
            #8738a8,
            #321044
          );
          background-size: 250% 100%;
          border: 1px solid #eacb78;
          box-shadow:
            0 0 9px rgba(183, 105, 255, 0.55),
            0 0 17px rgba(255, 185, 55, 0.2),
            inset 0 0 8px rgba(255, 255, 255, 0.16);
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
          animation: adminBadgeShine 5s linear infinite;
        }

        .achievement-admin .achievement-symbol {
          color: #ffe49a;
          text-shadow: 0 0 8px #ffcf65;
        }

        .achievement-admin .achievement-sparkle {
          color: #ffffff;
          text-shadow: 0 0 7px #e6a5ff;
        }

        /* NOVATO */

        .achievement-novato {
          color: #e4f7ff;
          background: linear-gradient(
            110deg,
            #102a43,
            #17618d,
            #8bdfff,
            #286b99,
            #102a43
          );
          background-size: 250% 100%;
          border: 1px solid #9be4ff;
          box-shadow:
            0 0 9px rgba(68, 190, 255, 0.4),
            inset 0 0 8px rgba(255, 255, 255, 0.15);
          text-shadow: 0 0 5px rgba(111, 213, 255, 0.8);
          animation: noviceBadgeShine 5s linear infinite;
        }

        .achievement-novato .achievement-symbol {
          color: #c9f4ff;
          text-shadow: 0 0 8px #75dfff;
        }

        .achievement-novato .achievement-sparkle {
          color: #ffffff;
          text-shadow: 0 0 8px #75dfff;
        }

        /* PRO TRADER */

        .achievement-pro {
          color: #fff0bd;
          background: linear-gradient(
            110deg,
            #17130b,
            #654716,
            #d9a83e,
            #79531c,
            #17130b
          );
          background-size: 250% 100%;
          border: 1px solid #f4ce70;
          box-shadow:
            0 0 10px rgba(255, 190, 54, 0.35),
            inset 0 0 8px rgba(255, 226, 151, 0.14);
          text-shadow: 0 0 5px rgba(255, 199, 76, 0.7);
          animation: proBadgeShine 5s linear infinite;
        }

        .achievement-pro .achievement-symbol {
          color: #ffe49a;
          text-shadow: 0 0 8px #ffbd45;
        }

        .achievement-pro .achievement-sparkle {
          color: #fff4c9;
          text-shadow: 0 0 8px #ffc44d;
        }

        @keyframes adminBadgeShine {
          from {
            background-position: 0% 50%;
          }
          to {
            background-position: 250% 50%;
          }
        }

        @keyframes noviceBadgeShine {
          from {
            background-position: 0% 50%;
          }
          to {
            background-position: 250% 50%;
          }
        }

        @keyframes proBadgeShine {
          from {
            background-position: 0% 50%;
          }
          to {
            background-position: 250% 50%;
          }
        }

        @keyframes badgeReflection {
          0% {
            left: -70%;
          }
          45% {
            left: 140%;
          }
          100% {
            left: 140%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .achievement-badge,
          .achievement-shine {
            animation: none !important;
          }
        }

        @media (max-width: 380px) {
          .achievement-badge {
            padding: 6px 10px;
            font-size: 9px;
            gap: 5px;
          }
        }
      `}</style>
    </>
  );
}
