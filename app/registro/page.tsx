
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Completa todos los campos.");
      return;
    }

    if (username.trim().length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      return;
    }

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: registerError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            username: username.trim(),
          },
        },
      });

      if (registerError) {
        setError(registerError.message);
        return;
      }

      if (!data.session) {
        setError(
          "La cuenta se creó, pero no se inició sesión. Comprueba la configuración de confirmación de correo en Supabase."
        );
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("No se pudo crear la cuenta. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="register-page">
      <div className="background-glow glow-one" />
      <div className="background-glow glow-two" />

      <section className="register-card">

        {/* BOTÓN REGRESAR */}
        <Link href="/" className="back-button">
          <span>←</span>
          Regresar
        </Link>

        <Link href="/" className="brand-area">
          <div className="logo-space">
            <img
              src="/sg-invest-logo.png"
              alt="SG INVEST"
              className="logo-image"
            />
          </div>

          <h1>SG-INVEST</h1>
          <p className="brand-subtitle">SILVER COIN · SC</p>
        </Link>

        <div className="heading">
          <span className="heading-line" />
          <h2>REGISTRARSE</h2>
          <span className="heading-line" />
        </div>

        <form onSubmit={handleRegister} className="register-form">
          <div className="field">
            <span className="field-icon">👤</span>
            <input
              type="text"
              placeholder="Nombre de usuario"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              maxLength={30}
              required
            />
          </div>

          <div className="field">
            <span className="field-icon">✉</span>
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="field">
            <span className="field-icon">🔒</span>
            <input
              type="password"
              placeholder="Contraseña (mínimo 8 caracteres)"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="field">
            <span className="field-icon">🔐</span>
            <input
              type="password"
              placeholder="Confirmar contraseña"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="submit-button"
          >
            {loading ? "CREANDO CUENTA..." : "CREAR CUENTA"}
            <span>➜</span>
          </button>
        </form>

        <div className="account-separator">
          <span />
          <p>¿YA TIENES UNA CUENTA?</p>
          <span />
        </div>

        {/* BOTÓN INICIAR SESIÓN */}
        <Link href="/login" className="login-link">
          <span>INICIAR SESIÓN</span>
          <span className="login-arrow">→</span>
        </Link>

        <p className="footer-text">
          SG INVEST · Silver Coin (SC)
          <br />
          Simulación educativa · SC es ficticia
        </p>
      </section>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .register-page {
          min-height: 100svh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(
              ellipse at 15% 15%,
              rgba(0, 220, 255, 0.2),
              transparent 35%
            ),
            radial-gradient(
              ellipse at 90% 85%,
              rgba(125, 0, 255, 0.23),
              transparent 35%
            ),
            linear-gradient(135deg, #00132f, #031d4b 55%, #080b38);
          font-family: Arial, Helvetica, sans-serif;
          color: white;
        }

        .background-glow {
          position: absolute;
          width: 260px;
          height: 260px;
          border-radius: 50%;
          filter: blur(100px);
          pointer-events: none;
        }

        .glow-one {
          top: -100px;
          left: -90px;
          background: #00dfff;
          opacity: 0.35;
        }

        .glow-two {
          bottom: -100px;
          right: -90px;
          background: #8b00ff;
          opacity: 0.3;
        }

        .register-card {
          width: 100%;
          max-width: 510px;
          position: relative;
          z-index: 1;
          padding: 30px 38px 25px;
          border: 1px solid rgba(0, 220, 255, 0.85);
          border-radius: 28px;
          background: linear-gradient(
            145deg,
            rgba(3, 39, 83, 0.94),
            rgba(2, 17, 53, 0.96)
          );
          box-shadow:
            0 0 25px rgba(0, 205, 255, 0.22),
            0 0 65px rgba(0, 100, 255, 0.16),
            inset 0 0 35px rgba(0, 170, 255, 0.08);
          backdrop-filter: blur(18px);
          animation: appear 0.6s ease both;
        }

        /* NUEVO BOTÓN REGRESAR */
        .back-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 39px;
          padding: 8px 15px;
          margin-bottom: 20px;
          border: 1px solid rgba(65, 207, 255, 0.65);
          border-radius: 12px;
          background: linear-gradient(
            135deg,
            rgba(0, 205, 255, 0.15),
            rgba(20, 105, 255, 0.18)
          );
          color: #a9edff;
          font-size: 13px;
          font-weight: 800;
          text-decoration: none;
          box-shadow: 0 0 13px rgba(0, 210, 255, 0.12);
          transition: 0.25s ease;
        }

        .back-button span {
          font-size: 19px;
          line-height: 1;
        }

        .back-button:hover {
          background: rgba(0, 215, 255, 0.23);
          border-color: #00eaff;
          box-shadow: 0 0 19px rgba(0, 220, 255, 0.3);
          transform: translateX(-3px);
        }

        .brand-area {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          text-decoration: none;
          color: white;
        }

        .logo-space {
          width: 100px;
          height: 85px;
          display: flex;
          justify-content: center;
          align-items: center;
          margin-bottom: 8px;
        }

        .logo-image {
          display: block;
          width: 82px;
          height: 82px;
          object-fit: contain;
          filter: drop-shadow(0 0 12px rgba(0, 210, 255, 0.5));
        }

        .brand-area h1 {
          margin: 0;
          font-size: 34px;
          line-height: 1.2;
          font-weight: 900;
          letter-spacing: 1.5px;
          text-shadow: 0 0 20px rgba(0, 160, 255, 0.35);
        }

        .brand-subtitle {
          margin: 7px 0 0;
          color: #67eaff;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 4px;
        }

        .heading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          margin: 35px 0 24px;
        }

        .heading h2 {
          margin: 0;
          white-space: nowrap;
          font-size: 25px;
          font-weight: 900;
          letter-spacing: 1px;
          color: white;
        }

        .heading-line {
          height: 2px;
          flex: 1;
          max-width: 65px;
          background: linear-gradient(90deg, transparent, #00e5ff);
          box-shadow: 0 0 9px #00dfff;
        }

        .heading-line:last-child {
          transform: rotate(180deg);
        }

        .register-form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .field {
          min-height: 57px;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 0 17px;
          border: 1.5px solid #36bfff;
          border-radius: 16px;
          background: rgba(0, 16, 48, 0.65);
          box-shadow: inset 0 0 12px rgba(0, 170, 255, 0.05);
          transition: 0.25s ease;
        }

        .field:focus-within {
          border-color: #00f0ff;
          box-shadow:
            0 0 15px rgba(0, 220, 255, 0.25),
            inset 0 0 12px rgba(0, 170, 255, 0.08);
        }

        .field-icon {
          width: 22px;
          flex-shrink: 0;
          font-size: 19px;
          text-align: center;
        }

        .field input {
          width: 100%;
          min-width: 0;
          height: 54px;
          border: none;
          outline: none;
          background: transparent;
          color: white;
          font-size: 15px;
        }

        .field input::placeholder {
          color: #b7c8e8;
          opacity: 1;
        }

        .field input:focus {
          outline: none;
        }

        .submit-button {
          width: 100%;
          min-height: 59px;
          margin-top: 5px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          border: 1px solid #00efff;
          border-radius: 16px;
          background: linear-gradient(100deg, #00dce9, #087cff);
          color: white;
          font-size: 16px;
          font-weight: 900;
          letter-spacing: 0.5px;
          cursor: pointer;
          box-shadow:
            0 0 18px rgba(0, 220, 255, 0.45),
            inset 0 1px 5px rgba(255, 255, 255, 0.3);
          transition: 0.25s ease;
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 0 28px rgba(0, 220, 255, 0.65);
        }

        .submit-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .submit-button span {
          font-size: 22px;
        }

        .error-message {
          padding: 12px 14px;
          border: 1px solid rgba(255, 90, 110, 0.65);
          border-radius: 12px;
          background: rgba(120, 10, 35, 0.35);
          color: #ffc2cc;
          font-size: 13px;
          line-height: 1.5;
        }

        .account-separator {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 25px 0 17px;
        }

        .account-separator span {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, #38cfff);
        }

        .account-separator span:last-child {
          transform: rotate(180deg);
        }

        .account-separator p {
          margin: 0;
          color: #e6f4ff;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        /* NUEVO DISEÑO INICIAR SESIÓN */
        .login-link {
          width: 100%;
          min-height: 57px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          border: 1px solid #36e5ff;
          border-radius: 16px;
          color: white;
          background: linear-gradient(
            105deg,
            #087cff,
            #0752d5 55%,
            #073b9f
          );
          font-size: 15px;
          font-weight: 900;
          letter-spacing: 1px;
          text-decoration: none;
          box-shadow:
            0 7px 22px rgba(0, 100, 255, 0.3),
            0 0 17px rgba(0, 220, 255, 0.24),
            inset 0 1px 5px rgba(255, 255, 255, 0.25);
          transition: 0.25s ease;
        }

        .login-link:hover {
          transform: translateY(-3px);
          border-color: #8af5ff;
          background: linear-gradient(
            105deg,
            #00cde8,
            #087cff 60%,
            #0752d5
          );
          box-shadow:
            0 10px 28px rgba(0, 130, 255, 0.4),
            0 0 25px rgba(0, 220, 255, 0.4);
        }

        .login-link:active {
          transform: scale(0.98);
        }

        .login-arrow {
          font-size: 22px;
          transition: transform 0.25s ease;
        }

        .login-link:hover .login-arrow {
          transform: translateX(5px);
        }

        .footer-text {
          margin: 20px 0 0;
          text-align: center;
          color: #c6d9f7;
          font-size: 11px;
          line-height: 1.8;
        }

        @keyframes appear {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 480px) {
          .register-page {
            padding: 18px 13px;
          }

          .register-card {
            padding: 24px 19px 20px;
            border-radius: 23px;
          }

          .logo-space {
            width: 82px;
            height: 70px;
          }

          .logo-image {
            width: 68px;
            height: 68px;
          }

          .brand-area h1 {
            font-size: 29px;
          }

          .heading {
            gap: 8px;
            margin: 27px 0 20px;
          }

          .heading h2 {
            font-size: 21px;
          }

          .heading-line {
            max-width: 38px;
          }

          .register-form {
            gap: 12px;
          }

          .field {
            min-height: 53px;
            padding: 0 12px;
          }

          .field input {
            height: 51px;
            font-size: 14px;
          }

          .submit-button {
            min-height: 55px;
            font-size: 14px;
          }

          .account-separator {
            gap: 8px;
          }

          .account-separator p {
            font-size: 10px;
          }

          .login-link {
            width: 100%;
            min-height: 54px;
            font-size: 14px;
          }
        }

        @media (max-height: 760px) {
          .register-page {
            align-items: flex-start;
          }

          .register-card {
            margin: 5px auto;
          }

          .logo-space {
            height: 58px;
          }

          .logo-image {
            width: 58px;
            height: 58px;
          }

          .heading {
            margin: 18px 0;
          }

          .register-form {
            gap: 10px;
          }

          .field {
            min-height: 49px;
          }

          .field input {
            height: 47px;
          }

          .footer-text {
            margin-top: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
