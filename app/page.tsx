
import Link from "next/link";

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
            CREAR MI CUENTA
            <span>→</span>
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
          SG INVEST · Plataforma de simulación educativa.
          SC es una moneda ficticia. Los resultados son
          ilustrativos y no representan ganancias reales.
        </p>
      </footer>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          background: #071426;
          color: #f8fafc;
          font-family: Arial, Helvetica, sans-serif;
        }

        .landing {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(
              ellipse at 50% 35%,
              rgba(30, 64, 175, 0.17),
              transparent 55%
            ),
            linear-gradient(145deg, #071426, #091a32 55%, #071426);
          padding: 0 7%;
        }

        .background-glow {
          position: absolute;
          width: 330px;
          height: 330px;
          border-radius: 50%;
          filter: blur(110px);
          opacity: 0.17;
          pointer-events: none;
        }

        .glow-one {
          background: #2563eb;
          top: 150px;
          left: -180px;
        }

        .glow-two {
          background: #7c3aed;
          top: 500px;
          right: -180px;
        }

        .header {
          position: relative;
          z-index: 2;
          max-width: 1200px;
          margin: auto;
          height: 88px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(148, 163, 184, 0.13);
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
          color: white;
          text-decoration: none;
        }

        .logo-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: linear-gradient(135deg, #2563eb, #38bdf8);
          font-size: 16px;
          font-weight: 900;
          box-shadow: 0 5px 25px rgba(37, 99, 235, 0.3);
        }

        .logo strong {
          display: block;
          font-size: 17px;
          letter-spacing: 1.5px;
        }

        .logo small {
          display: block;
          color: #64748b;
          font-size: 9px;
          letter-spacing: 3px;
          margin-top: 4px;
        }

        .demo-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 13px;
          border: 1px solid rgba(56, 189, 248, 0.22);
          border-radius: 30px;
          color: #7dd3fc;
          background: rgba(14, 116, 144, 0.09);
          font-size: 9px;
          font-weight: bold;
          letter-spacing: 1.2px;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          background: #38bdf8;
          border-radius: 50%;
          box-shadow: 0 0 10px #38bdf8;
        }

        .hero {
          position: relative;
          z-index: 1;
          text-align: center;
          max-width: 850px;
          margin: auto;
          padding: 90px 0 55px;
        }

        .hero-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 15px;
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 30px;
          color: #93c5fd;
          background: rgba(37, 99, 235, 0.08);
          font-size: 10px;
          font-weight: bold;
          letter-spacing: 1.7px;
        }

        .hero-label span {
          color: #38bdf8;
          font-size: 15px;
        }

        .hero h1 {
          margin: 28px 0 20px;
          font-size: clamp(39px, 7vw, 68px);
          line-height: 1.12;
          letter-spacing: -2.5px;
          font-weight: 900;
        }

        .hero h1 span {
          background: linear-gradient(90deg, #60a5fa, #38bdf8, #a78bfa);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .subtitle {
          max-width: 590px;
          margin: auto;
          color: #94a3b8;
          font-size: 15px;
          line-height: 1.8;
        }

        .buttons {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 13px;
          margin-top: 32px;
        }

        .primary-button,
        .secondary-button {
          width: 245px;
          min-height: 53px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          border-radius: 12px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
          transition: 0.2s ease;
        }

        .primary-button {
          color: white;
          background: linear-gradient(110deg, #2563eb, #0284c7);
          box-shadow: 0 10px 30px rgba(37, 99, 235, 0.25);
        }

        .primary-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 35px rgba(37, 99, 235, 0.4);
        }

        .primary-button span {
          font-size: 19px;
        }

        .secondary-button {
          color: #cbd5e1;
          border: 1px solid rgba(148, 163, 184, 0.3);
          background: rgba(15, 23, 42, 0.5);
        }

        .secondary-button:hover {
          border-color: #60a5fa;
          color: white;
          background: rgba(37, 99, 235, 0.12);
        }

        .scroll-hint {
          margin-top: 55px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 12px;
          color: #64748b;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .scroll-line {
          width: 1px;
          height: 27px;
          background: linear-gradient(#38bdf8, transparent);
        }

        .tools-section {
          position: relative;
          z-index: 1;
          max-width: 1050px;
          margin: 0 auto;
          padding: 15px 0 75px;
        }

        .section-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          margin-bottom: 23px;
        }

        .section-kicker {
          color: #38bdf8;
          font-size: 9px;
          font-weight: bold;
          letter-spacing: 2px;
        }

        .section-heading h2 {
          margin: 8px 0 0;
          font-size: 23px;
          letter-spacing: -0.5px;
        }

        .swipe-label {
          color: #64748b;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .cards-container {
          display: flex;
          gap: 18px;
          overflow-x: auto;
          padding: 5px 2px 20px;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }

        .cards-container::-webkit-scrollbar {
          display: none;
        }

        .tool-card {
          position: relative;
          flex: 0 0 48%;
          min-width: 290px;
          min-height: 265px;
          padding: 25px;
          display: flex;
          flex-direction: column;
          text-decoration: none;
          color: white;
          border: 1px solid rgba(148, 163, 184, 0.15);
          border-radius: 20px;
          overflow: hidden;
          scroll-snap-align: start;
          transition: transform 0.25s, border-color 0.25s;
        }

        .tool-card:hover {
          transform: translateY(-5px);
          border-color: rgba(96, 165, 250, 0.6);
        }

        .trading-card {
          background:
            radial-gradient(circle at 90% 10%, rgba(37, 99, 235, 0.23), transparent 45%),
            linear-gradient(135deg, #102748, #0b1c34);
        }

        .automatic-card {
          background:
            radial-gradient(circle at 90% 10%, rgba(124, 58, 237, 0.24), transparent 45%),
            linear-gradient(135deg, #201b42, #101b35);
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
        }

        .card-icon {
          width: 47px;
          height: 47px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: rgba(255, 255, 255, 0.08);
          font-size: 23px;
        }

        .card-number {
          color: rgba(148, 163, 184, 0.4);
          font-size: 27px;
          font-weight: 900;
        }

        .card-tag {
          color: #7dd3fc;
          font-size: 9px;
          font-weight: bold;
          letter-spacing: 1.5px;
        }

        .automatic-card .card-tag {
          color: #c4b5fd;
        }

        .tool-card h3 {
          margin: 11px 0;
          font-size: 21px;
          letter-spacing: 0.5px;
        }

        .tool-card p {
          max-width: 360px;
          margin: 0;
          color: #a8b8cc;
          font-size: 12px;
          line-height: 1.8;
        }

        .card-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: auto;
          padding-top: 22px;
          color: #93c5fd;
          font-size: 9px;
          font-weight: bold;
          letter-spacing: 1px;
        }

        .automatic-card .card-bottom {
          color: #c4b5fd;
        }

        .arrow-circle {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border: 1px solid currentColor;
          border-radius: 50%;
          font-size: 17px;
        }

        .footer {
          position: relative;
          z-index: 1;
          max-width: 1050px;
          margin: auto;
          padding: 25px 0 30px;
          border-top: 1px solid rgba(148, 163, 184, 0.13);
          text-align: center;
        }

        .footer-logo {
          color: #64748b;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .footer p {
          max-width: 650px;
          margin: 12px auto 0;
          color: #64748b;
          font-size: 10px;
          line-height: 1.7;
        }

        @media (max-width: 600px) {
          .landing {
            padding: 0 20px;
          }

          .header {
            height: 75px;
          }

          .hero {
            padding: 75px 0 45px;
          }

          .hero h1 {
            font-size: 43px;
            letter-spacing: -1.8px;
          }

          .subtitle {
            font-size: 13px;
            padding: 0 5px;
          }

          .section-heading h2 {
            font-size: 19px;
          }

          .tool-card {
            flex-basis: 88%;
            min-width: 0;
          }

          .tools-section {
            padding-bottom: 55px;
          }
        }

        @media (min-width: 900px) {
          .hero {
            padding-top: 105px;
          }
        }
      `}</style>
    </main>
  );
}
