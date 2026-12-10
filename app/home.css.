
import Link from "next/link";
import "./home.css";

export default function HomePage() {
  return (
    <main className="landing">
      <div className="background-glow glow-one" />
      <div className="background-glow glow-two" />

      <header className="header">
        <Link href="/" className="logo">
          <span className="logo-icon">SG</span>
          <span>
            <strong>SG INVEST</strong>
            <small>SILVER COIN</small>
          </span>
        </Link>

        <div className="demo-badge">
          <span className="status-dot" />
          ENTORNO DEMO
        </div>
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
          <Link href="/investments" className="tool-card trading-card">
            <div className="card-top">
              <span className="card-icon">📊</span>
              <span className="card-number">01</span>
            </div>

            <span className="card-tag">SIMULACIÓN EDUCATIVA</span>
            <h3>TRADING</h3>

            <p>
              Explora el funcionamiento de los mercados y
              practica estrategias en un entorno simulado.
            </p>

            <div className="card-bottom">
              <span>EXPLORAR HERRAMIENTA</span>
              <span className="arrow-circle">→</span>
            </div>
          </Link>

          <Link
            href="/investments/automatic"
            className="tool-card automatic-card"
          >
            <div className="card-top">
              <span className="card-icon">⚡</span>
              <span className="card-number">02</span>
            </div>

            <span className="card-tag">SIMULACIÓN EDUCATIVA</span>
            <h3>INVERSIONES AUTOMÁTICAS</h3>

            <p>
              Conoce cómo funcionan las simulaciones de
              crecimiento y consulta resultados ilustrativos.
            </p>

            <div className="card-bottom">
              <span>EXPLORAR HERRAMIENTA</span>
              <span className="arrow-circle">→</span>
            </div>
          </Link>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-logo">SG INVEST</div>
        <p>
          Plataforma de simulación educativa. SC es una moneda
          ficticia. Los resultados son ilustrativos y no representan
          ganancias reales.
        </p>
      </footer>
    </main>
  );
}
