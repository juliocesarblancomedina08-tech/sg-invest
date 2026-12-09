
import Link from "next/link";

const features = [
  {
    icon: "📊",
    title: "Estadísticas",
    description:
      "Consulta estadísticas y visualiza la evolución de tus cifras de demostración."
  },
  {
    icon: "💎",
    title: "Silver Coin",
    description:
      "Conoce nuestra unidad digital interna identificada con el símbolo SC."
  },
  {
    icon: "🎯",
    title: "Misiones",
    description:
      "Explora tareas, actividades y recompensas del prototipo."
  },
  {
    icon: "👥",
    title: "Comunidad",
    description:
      "Descubre el apartado de amigos y el sistema de invitaciones."
  }
];

export default function HomePage() {
  return (
    <main className="sg-container">

      {/* NAVEGACIÓN */}
      <header
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          maxWidth: 1200,
          margin: "0 auto",
          padding: "22px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 15
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 11,
            textDecoration: "none"
          }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 15,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                "linear-gradient(135deg,#3989ff,#10449e)",
              color: "white",
              fontSize: 25,
              fontWeight: 900,
              boxShadow: "0 8px 20px #1762d533"
            }}
          >
            S
          </div>

          <div>
            <div
              style={{
                fontSize: 21,
                fontWeight: 900,
                color: "#123B78",
                letterSpacing: -0.8
              }}
            >
              SG INVEST
            </div>

            <div
              style={{
                fontSize: 9,
                color: "#71829b",
                letterSpacing: 2,
                fontWeight: 700
              }}
            >
              SILVER COIN
            </div>
          </div>
        </Link>

        <Link
          href="/login"
          className="sg-link"
          style={{
            padding: "11px 18px",
            border: "1px solid #dce7f5",
            borderRadius: 12,
            background: "#ffffff",
            fontSize: 13
          }}
        >
          Iniciar sesión
        </Link>
      </header>

      {/* PORTADA */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1180,
          minHeight: 610,
          margin: "0 auto",
          padding: "65px 24px 80px",
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(min(100%,350px),1fr))",
          alignItems: "center",
          gap: 55
        }}
      >

        {/* TEXTO PRINCIPAL */}
        <div className="sg-animate">

          <div
            className="sg-badge"
            style={{
              marginBottom: 25,
              padding: "9px 15px"
            }}
          >
            ✦ BIENVENIDO A SG INVEST
          </div>

          <h1
            style={{
              fontSize: "clamp(39px,6vw,67px)",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: -2.5,
              color: "#142f59",
              marginBottom: 25
            }}
          >
            Una nueva forma
            de explorar el
            <span
              style={{
                display: "block",
                background:
                  "linear-gradient(90deg,#1762d5,#54a5ff)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}
            >
              mundo digital.
            </span>
          </h1>

          <p
            style={{
              maxWidth: 490,
              fontSize: 16,
              color: "#71829b",
              lineHeight: 1.9
            }}
          >
            Descubre el ecosistema SG INVEST,
            explora Silver Coin y administra
            tu experiencia digital desde una
            plataforma moderna.
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 13,
              marginTop: 32
            }}
          >
            <Link
              href="/register"
              className="sg-button"
              style={{
                minWidth: 175,
                minHeight: 54
              }}
            >
              Crear mi cuenta →
            </Link>

            <Link
              href="/login"
              style={{
                display: "inline-flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: 54,
                padding: "14px 23px",
                border: "1px solid #dce7f5",
                borderRadius: 13,
                background: "#ffffff",
                color: "#174b91",
                fontSize: 14,
                fontWeight: 700
              }}
            >
              Ya tengo cuenta
            </Link>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 22,
              marginTop: 35,
              color: "#71829b",
              fontSize: 12
            }}
          >
            <span>✓ Diseño adaptable</span>
            <span>✓ Interfaz moderna</span>
            <span>✓ Silver Coin (SC)</span>
          </div>
        </div>

        {/* TARJETA VISUAL */}
        <div
          className="sg-animate"
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "center",
            padding: "20px 5px"
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 280,
              height: 280,
              borderRadius: "50%",
              background:
                "linear-gradient(135deg,#a8ccff,#e6f0ff)",
              filter: "blur(35px)",
              opacity: 0.8
            }}
          />

          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 390,
              padding: 27,
              borderRadius: 27,
              background:
                "linear-gradient(145deg,#103c80,#1762d5 65%,#4695f8)",
              boxShadow:
                "0 25px 65px rgba(23,98,213,0.25)",
              color: "white",
              overflow: "hidden"
            }}
          >
            <div
              style={{
                position: "absolute",
                width: 240,
                height: 240,
                borderRadius: "50%",
                border: "1px solid #ffffff22",
                top: -125,
                right: -80,
                boxShadow: "0 0 0 28px #ffffff08"
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                position: "relative"
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 900
                  }}
                >
                  SG INVEST
                </div>

                <div
                  style={{
                    fontSize: 10,
                    letterSpacing: 2,
                    color: "#c5dcff",
                    marginTop: 5
                  }}
                >
                  SILVER COIN
                </div>
              </div>

              <div style={{ fontSize: 34 }}>
                ◈
              </div>
            </div>

            <div
              style={{
                marginTop: 55,
                fontSize: 12,
                color: "#d0e3ff"
              }}
            >
              MONEDA DIGITAL INTERNA
            </div>

            <div
              style={{
                fontSize: 43,
                fontWeight: 900,
                letterSpacing: -1,
                marginTop: 9
              }}
            >
              SC
            </div>

            <div
              style={{
                marginTop: 8,
                fontSize: 14,
                color: "#d0e3ff"
              }}
            >
              Silver Coin
            </div>

            <div
              style={{
                height: 1,
                background: "#ffffff35",
                margin: "28px 0 20px"
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#c5dcff"
                  }}
                >
                  ECOSISTEMA DIGITAL
                </div>

                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    marginTop: 5
                  }}
                >
                  Tu futuro, en tus manos.
                </div>
              </div>

              <div
                style={{
                  width: 47,
                  height: 47,
                  borderRadius: 15,
                  background: "#ffffff20",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 26
                }}
              >
                ✦
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FUNCIONES */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1180,
          margin: "0 auto",
          padding: "55px 24px 80px"
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div className="sg-badge">
            NUESTRO ECOSISTEMA
          </div>

          <h2
            className="sg-section-title"
            style={{
              marginTop: 17,
              fontSize: 30
            }}
          >
            Todo en un solo lugar
          </h2>

          <p
            className="sg-muted"
            style={{
              marginTop: 12,
              lineHeight: 1.8
            }}
          >
            Explora las herramientas que forman
            parte de SG INVEST.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(min(100%,235px),1fr))",
            gap: 18
          }}
        >
          {features.map((feature) => (
            <article
              key={feature.title}
              className="sg-stat-card"
              style={{ padding: 25 }}
            >
              <div
                style={{
                  width: 53,
                  height: 53,
                  borderRadius: 16,
                  background: "#eaf2ff",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  fontSize: 25,
                  marginBottom: 20
                }}
              >
                {feature.icon}
              </div>

              <h3
                style={{
                  color: "#183c70",
                  fontSize: 17,
                  fontWeight: 800,
                  marginBottom: 11
                }}
              >
                {feature.title}
              </h3>

              <p
                style={{
                  color: "#71829b",
                  fontSize: 13,
                  lineHeight: 1.8
                }}
              >
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* AVISO */}
      <footer
        style={{
          position: "relative",
          zIndex: 1,
          padding: "35px 20px",
          borderTop: "1px solid #e4ebf5",
          background: "#ffffffa8",
          textAlign: "center"
        }}
      >
        <div
          style={{
            color: "#174b91",
            fontWeight: 900,
            fontSize: 19
          }}
        >
          SG INVEST
        </div>

        <p
          style={{
            color: "#71829b",
            fontSize: 12,
            marginTop: 10,
            lineHeight: 1.8
          }}
        >
          Tu futuro, en tus manos.
        </p>

        <p
          style={{
            color: "#94a3b8",
            fontSize: 11,
            marginTop: 18,
            lineHeight: 1.7
          }}
        >
          © 2026 SG INVEST. Todos los derechos reservados.
          <br />
          Silver Coin (SC) es una unidad interna del prototipo.
          Las cifras y operaciones de demostración no representan
          dinero real ni garantizan rendimientos.
        </p>
      </footer>

    </main>
  );
}
