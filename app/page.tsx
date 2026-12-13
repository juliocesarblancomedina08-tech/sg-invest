import Link from "next/link";
import "./home.css";

export default function HomePage() {
  return (
    <main className="landing">
      <div className="background-glow glow-one" aria-hidden="true" />
      <div className="background-glow glow-two" aria-hidden="true" />

      <header className="header">
        <Link href="/" className="logo" aria-label="SG INVEST, inicio">
          {/* 1. CAMBIO: Logo real en lugar del texto "SG" */}
          <img 
            src="/sg-invest-logo.png" 
            alt="SG INVEST Logo" 
            className="logo-icon" 
            style={{ width: 45, height: 45, borderRadius: 12, objectFit: "cover" }} 
          />
          <span>
            <strong>SG INVEST</strong>
            <small>SILVER COIN</small>
          </span>
        </Link>

        {/* 2. CAMBIO: El cartel de "ENTORNO DEMO" ha sido eliminado */}
      </header>

      <section className="hero">
        <div className="hero-label">
          <span>✦</span> BIENVENIDO A SG INVEST
        </div>

        <h1>
          Invierte, aprende
          <br />
          y haz crecer tu
          <span> experiencia.</span>
        </h1>

        <p className="subtitle">
          Descubre nuevas herramientas, explora estrategias
          y aprende mediante nuestra plataforma de simulación.
        </p>

        <div className="buttons">
          <Link href="/registro" className="primary-button">
            CREAR MI CUENTA <span>→</span>
          </Link>

          <Link href="/login" className="secondary-button">
            INICIAR SESIÓN
          </Link>
        </div>

        <div className="scroll-hint">
          <span>EXPLORA NUESTRAS HERRAMIENTAS</span>
          <span className="scroll-line" />
        </div>
      </section>

      <section className="tools-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">PLATAFORMA SG</span>
            <h2>Explora nuestras herramientas</h2>
          </div>

          <span className="swipe-label">DESLIZA →</span>
        </div>

        <div className="cards-container">
          <article className="tool-card trading-card">
            <div className="card-top">
              <span className="card-icon">📊</span>
              <span className="card-number">01</span>
            </div>

            <span className="card-tag">SIMULACIÓN EDUCATIVA</span>
            <h3>TRADING</h3>

            <p>
              Explora el funcionamiento de los mercados y
              conoce conceptos de trading en un entorno educativo.
            </p>

            <div className="card-bottom">
              <span>CONOCE EL TRADING</span>
              <span className="arrow-circle">↗</span>
            </div>
          </article>

          <article className="tool-card automatic-card">
            <div className="card-top">
              <span className="card-icon">⚡</span>
              <span className="card-number">02</span>
            </div>

            <span className="card-tag">SIMULACIÓN EDUCATIVA</span>
            <h3>INVERSIONES AUTOMÁTICAS</h3>

            <p>
              Descubre cómo funcionan las simulaciones
              automáticas y conoce sus conceptos principales.
            </p>

            <div className="card-bottom">
              <span>CONOCE ESTA MODALIDAD</span>
              <span className="arrow-circle">↗</span>
            </div>
          </article>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-logo">SG INVEST</div>

        <p>
          Plataforma de simulación educativa. SC es una moneda
          ficticia. Los resultados son ilustrativos y no representan
          ganancias reales ni inversiones reales.
        </p>
      </footer>
    </main>
  );
        }
