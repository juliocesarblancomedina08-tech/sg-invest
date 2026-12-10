
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Completa todos los campos.");
      return;
    }

    setLoading(true);

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) {
        setError(
          "No se pudo iniciar sesión. Revisa tu correo y contraseña."
        );
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Ocurrió un error. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-background" />
      <div className="background-overlay" />
      <div className="glow glow-cyan" />
      <div className="glow glow-purple" />

      <section className="login-wrapper">
        <div className="login-card">

          <div className="top-light" />

          {/* ESPACIO PARA EL LOGOTIPO */}
          <div className="brand">

            <div className="logo-placeholder">
              {/* Aquí colocaremos la imagen del logotipo */}
            </div>

            <h1>SG-INVEST</h1>

            <div className="brand-subtitle">
              <span />
              <p>SILVER COIN · SC</p>
              <span />
            </div>

          </div>

          {/* TÍTULO */}
          <div className="section-title">
            <span />
            <h2>
              INICIO DE <strong>SESIÓN</strong>
            </h2>
            <span />
          </div>

          {/* FORMULARIO */}
          <form onSubmit={handleLogin} className="login-form">

            <div className="input-group">
              <span className="input-icon">✉</span>

              <input
                type="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="input-group">
              <span className="input-icon">🔒</span>

              <input
                type="password"
                placeholder="Tu contraseña"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="login-button"
            >
              <span className="button-icon">⇥</span>
              {loading ? "INICIANDO SESIÓN..." : "Entrar a SG INVEST"}
            </button>

          </form>

          {/* SEPARADOR */}
          <div className="register-separator">
            <span />
            <p>¿Todavía no tienes una cuenta?</p>
            <span />
          </div>

          {/* REGISTRO */}
          <Link href="/registro" className="register-button">
            Crear una cuenta
          </Link>

          <p className="login-footer">
            SG INVEST · Silver Coin (SC) · Simulación educativa
          </p>

        </div>

        <Link href="/" className="back-link">
          ← Volver al inicio
        </Link>
      </section>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .login-page {
          min-height: 100vh;
          min-height: 100svh;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 35px 16px;
          background: #020d29;
          color: white;
          font-family: Arial, Helvetica, sans-serif;
        }

        .login-background {
          position: absolute;
          inset: 0;
          background-image: url("/forex-background.jpg");
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          transform: scale(1.02);
        }

        .background-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            135deg,
            rgba(0, 15, 42, 0.72),
            rgba(0, 12, 40, 0.73),
            rgba(12, 0, 48, 0.83)
          );
        }

        .glow {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          filter: blur(100px);
          pointer-events: none;
        }

        .glow-cyan {
          top: -130px;
          left: -120px;
          background: rgba(0, 220, 255, 0.24);
        }

        .glow-purple {
          bottom: -140px;
          right: -100px;
          background: rgba(145, 0, 255, 0.3);
        }

        .login-wrapper {
          width: 100%;
          max-width: 635px;
          position: relative;
          z-index: 2;
          margin: auto;
        }

        .login-card {
          position: relative;
          overflow: hidden;
          width: 100%;
          padding: 34px 46px 25px;
          border: 2px solid rgba(65, 205, 255, 0.85);
          border-radius: 32px;
          background: linear-gradient(
            145deg,
            rgba(5, 51, 94, 0.91),
            rgba(3, 24, 65, 0.96),
            rgba(8, 21, 65, 0.94)
          );
          backdrop-filter: blur(20px);
          box-shadow:
            0 0 35px rgba(0, 190, 255, 0.25),
            inset 0 0 35px rgba(0, 155, 255, 0.08);
        }

        .top-light {
          position: absolute;
          top: 0;
          left: 20%;
          width: 60%;
          height: 2px;
          background: linear-gradient(
            90deg,
            transparent,
            #00f0ff,
            transparent
          );
        }

        .brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .logo-placeholder {
          width: 105px;
          height: 105px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #32c8ff;
          border-radius: 27px;
          background: rgba(0, 12, 38, 0.5);
          box-shadow:
            0 0 20px rgba(0, 185, 255, 0.3),
            inset 0 0 15px rgba(0, 190, 255, 0.12);
        }

        .brand h1 {
          margin: 10px 0 0;
          font-size: clamp(30px, 6vw, 43px);
          font-weight: 900;
          letter-spacing: 2px;
          color: #fff;
          text-shadow: 0 0 15px rgba(0, 160, 255, 0.2);
        }

        .brand-subtitle {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          width: 100%;
          margin-top: 4px;
        }

        .brand-subtitle span {
          width: 65px;
          height: 2px;
          background: linear-gradient(
            90deg,
            transparent,
            #00e5ff
          );
        }

        .brand-subtitle span:last-child {
          transform: rotate(180deg);
        }

        .brand-subtitle p {
          margin: 0;
          color: #72eaff;
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 4px;
        }

        .section-title {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          margin: 38px 0 26px;
        }

        .section-title span {
          height: 2px;
          flex: 1;
          background: linear-gradient(
            90deg,
            transparent,
            #00e5ff
          );
        }

        .section-title span:last-child {
          transform: rotate(180deg);
        }

        .section-title h2 {
          margin: 0;
          white-space: nowrap;
          font-size: clamp(19px, 4vw, 29px);
          font-weight: 900;
          color: white;
        }

        .section-title strong {
          color: #00e5ef;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .input-group {
          position: relative;
          width: 100%;
        }

        .input-group input {
          width: 100%;
          height: 73px;
          padding: 0 18px 0 65px;
          border: 2px solid #43c9ff;
          border-radius: 18px;
          outline: none;
          background: rgba(0, 15, 48, 0.62);
          color: white;
          font-size: 18px;
          transition: 0.25s ease;
        }

        .input-group input::placeholder {
          color: #b3c5e6;
        }

        .input-group input:focus {
          border-color: #00f0ff;
          box-shadow: 0 0 20px rgba(0, 210, 255, 0.22);
        }

        .input-icon {
          position: absolute;
          left: 22px;
          top: 50%;
          transform: translateY(-50%);
          z-index: 1;
          font-size: 24px;
          color: #d7f5ff;
          pointer-events: none;
        }

        .login-button {
          width: 100%;
          min-height: 73px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          margin-top: 4px;
          border: 1px solid #75faff;
          border-radius: 19px;
          background: linear-gradient(
            105deg,
            #00dce9,
            #078dff,
            #0874ed
          );
          color: white;
          font-size: 19px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 0 24px rgba(0, 200, 255, 0.4);
          transition: 0.25s ease;
        }

        .login-button:hover {
          filter: brightness(1.12);
          box-shadow: 0 0 35px rgba(0, 220, 255, 0.55);
          transform: translateY(-2px);
        }

        .login-button:active {
          transform: scale(0.98);
        }

        .login-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .button-icon {
          font-size: 28px;
        }

        .login-error {
          padding: 13px 15px;
          border: 1px solid rgba(255, 100, 120, 0.6);
          border-radius: 12px;
          background: rgba(150, 15, 40, 0.25);
          color: #ffd3dc;
          font-size: 13px;
          line-height: 1.5;
        }

        .register-separator {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          margin: 30px 0 20px;
        }

        .register-separator span {
          flex: 1;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(0, 220, 255, 0.8)
          );
        }

        .register-separator span:last-child {
          transform: rotate(180deg);
        }

        .register-separator p {
          margin: 0;
          color: white;
          font-size: 15px;
          text-align: center;
          white-space: nowrap;
        }

        .register-button {
          width: 72%;
          min-height: 60px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #00dfff;
          border-radius: 22px;
          background: rgba(0, 15, 48, 0.55);
          color: white;
          font-size: 18px;
          font-weight: 800;
          box-shadow: 0 0 15px rgba(0, 220, 255, 0.13);
          transition: 0.25s ease;
        }

        .register-button:hover {
          background: rgba(0, 210, 255, 0.14);
          box-shadow: 0 0 25px rgba(0, 220, 255, 0.3);
        }

        .login-footer {
          margin: 25px 0 0;
          color: #c4d7f4;
          font-size: 13px;
          line-height: 1.6;
          text-align: center;
        }

        .back-link {
          display: block;
          width: fit-content;
          margin: 20px auto 0;
          color: #9deeff;
          font-size: 14px;
          text-decoration: none;
          transition: 0.2s;
        }

        .back-link:hover {
          color: white;
        }

        @media (max-width: 600px) {
          .login-page {
            padding: 22px 13px;
            align-items: center;
          }

          .login-card {
            padding: 27px 19px 23px;
            border-radius: 25px;
          }

          .logo-placeholder {
            width: 86px;
            height: 86px;
            border-radius: 22px;
          }

          .brand h1 {
            font-size: 32px;
          }

          .brand-subtitle p {
            font-size: 11px;
            letter-spacing: 3px;
          }

          .brand-subtitle span {
            width: 35px;
          }

          .section-title {
            gap: 7px;
            margin: 31px 0 23px;
          }

          .section-title h2 {
            font-size: clamp(17px, 4.6vw, 23px);
          }

          .input-group input {
            height: 62px;
            padding-left: 55px;
            font-size: 15px;
            border-radius: 15px;
          }

          .input-icon {
            left: 18px;
            font-size: 21px;
          }

          .login-form {
            gap: 15px;
          }

          .login-button {
            min-height: 63px;
            font-size: 16px;
            border-radius: 15px;
          }

          .register-separator {
            gap: 8px;
            margin: 27px 0 18px;
          }

          .register-separator p {
            font-size: 12px;
          }

          .register-button {
            width: 85%;
            min-height: 54px;
            font-size: 16px;
          }

          .login-footer {
            font-size: 11px;
          }
        }

        @media (max-width: 360px) {
          .login-card {
            padding-left: 15px;
            padding-right: 15px;
          }

          .section-title h2 {
            font-size: 16px;
          }

          .register-separator p {
            font-size: 11px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
