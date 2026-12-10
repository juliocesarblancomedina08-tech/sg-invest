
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
        setError("No se pudo iniciar sesión. Revisa tu correo y contraseña.");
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
      <style>{`
        * {
          box-sizing: border-box;
        }

        html, body {
          margin: 0;
          width: 100%;
          height: 100%;
          overflow: hidden !important;
        }

        body {
          overscroll-behavior: none;
        }

        .login-page {
          width: 100%;
          height: 100vh;
          height: 100dvh;
          min-height: 0;
          overflow: hidden;
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 16px;
          color: white;
          font-family: Arial, Helvetica, sans-serif;
          background:
            radial-gradient(ellipse at 50% 0%, rgba(0, 220, 230, .30), transparent 42%),
            radial-gradient(ellipse at 100% 80%, rgba(130, 0, 255, .32), transparent 38%),
            linear-gradient(135deg, #03142e, #061b48 55%, #080b35);
        }

        .login-page::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: .22;
          background-image:
            linear-gradient(rgba(0, 220, 255, .12) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 220, 255, .12) 1px, transparent 1px);
          background-size: 45px 45px;
          mask-image: linear-gradient(to bottom, black, transparent 90%);
        }

        .login-glow {
          position: absolute;
          width: 230px;
          height: 230px;
          border-radius: 50%;
          filter: blur(90px);
          pointer-events: none;
        }

        .login-glow-one {
          background: #00d9ee;
          top: -130px;
          left: -100px;
        }

        .login-glow-two {
          background: #8300ff;
          bottom: -140px;
          right: -100px;
        }

        .login-card {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 440px;
          max-height: 100%;
          padding: 20px 25px 16px;
          overflow: hidden;
          border: 1px solid rgba(55, 210, 255, .8);
          border-radius: 25px;
          background: linear-gradient(
            145deg,
            rgba(3, 40, 82, .94),
            rgba(3, 17, 54, .97)
          );
          box-shadow:
            0 0 25px rgba(0, 200, 255, .20),
            0 0 65px rgba(0, 90, 255, .14),
            inset 0 0 30px rgba(0, 160, 255, .08);
        }

        .login-brand {
          text-align: center;
        }

        .login-logo-space {
          width: 76px;
          height: 76px;
          margin: 0 auto 7px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .login-logo {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 0 12px rgba(0, 220, 255, .35));
        }

        .login-brand h1 {
          margin: 3px 0 3px;
          font-size: 30px;
          font-weight: 900;
          letter-spacing: 1px;
          color: #fff;
        }

        .login-brand p {
          margin: 0;
          color: #63eaff;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 4px;
        }

        .login-title {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 25px 0 21px;
          color: #fff;
          font-size: 22px;
          font-weight: 900;
          text-align: center;
          white-space: nowrap;
        }

        .login-title::before,
        .login-title::after {
          content: "";
          height: 2px;
          flex: 1;
          background: linear-gradient(90deg, transparent, #00e5ff);
        }

        .login-title::after {
          background: linear-gradient(90deg, #00e5ff, transparent);
        }

        .login-title span {
          color: #00e5e5;
        }

        .login-field {
          margin-bottom: 14px;
        }

        .login-input {
          display: block;
          width: 100%;
          height: 54px;
          padding: 0 17px;
          border: 1px solid #35baff;
          border-radius: 15px;
          outline: none;
          background: rgba(0, 20, 58, .8);
          color: white;
          font-size: 15px;
          box-shadow: inset 0 0 12px rgba(0, 130, 255, .08);
        }

        .login-input::placeholder {
          color: #a9bddb;
        }

        .login-input:focus {
          border-color: #00f0ed;
          box-shadow: 0 0 0 3px rgba(0, 225, 235, .13);
        }

        .login-error {
          padding: 10px;
          margin: 10px 0;
          border: 1px solid rgba(255, 90, 110, .6);
          border-radius: 10px;
          background: rgba(150, 20, 45, .2);
          color: #ffc4cd;
          font-size: 12px;
          text-align: center;
        }

        .login-submit {
          width: 100%;
          min-height: 55px;
          margin-top: 8px;
          border: 1px solid rgba(100, 255, 255, .8);
          border-radius: 15px;
          background: linear-gradient(100deg, #00e5e5, #087dff);
          color: white;
          font-size: 15px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 0 22px rgba(0, 220, 255, .35);
          transition: .2s ease;
        }

        .login-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .login-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 22px 0 13px;
          color: #e2edff;
          font-size: 13px;
          white-space: nowrap;
        }

        .login-divider::before,
        .login-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, #28caff);
        }

        .login-divider::after {
          background: linear-gradient(90deg, #28caff, transparent);
        }

        .login-register {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 80%;
          min-height: 47px;
          margin: 0 auto;
          border: 1px solid #00e5f5;
          border-radius: 14px;
          color: white;
          background: rgba(0, 30, 75, .6);
          font-size: 14px;
          font-weight: 800;
          text-decoration: none;
          box-shadow: 0 0 12px rgba(0, 220, 255, .16);
        }

        .login-footer {
          margin-top: 17px;
          color: #b9cce8;
          font-size: 10px;
          text-align: center;
          line-height: 1.5;
        }

        @media (max-width: 480px) {
          .login-page {
            padding: 10px 13px;
          }

          .login-card {
            padding: 16px 17px 13px;
            border-radius: 21px;
          }

          .login-logo-space {
            width: 65px;
            height: 65px;
            margin-bottom: 5px;
          }

          .login-brand h1 {
            font-size: 26px;
          }

          .login-brand p {
            font-size: 9px;
            letter-spacing: 3px;
          }

          .login-title {
            margin: 19px 0 16px;
            font-size: 19px;
            gap: 8px;
          }

          .login-input {
            height: 49px;
            font-size: 14px;
          }

          .login-field {
            margin-bottom: 11px;
          }

          .login-submit {
            min-height: 51px;
            font-size: 14px;
          }

          .login-divider {
            margin: 17px 0 11px;
            font-size: 12px;
          }

          .login-register {
            min-height: 43px;
            font-size: 13px;
          }

          .login-footer {
            margin-top: 12px;
            font-size: 9px;
          }
        }

        @media (max-height: 650px) {
          .login-card {
            padding-top: 10px;
            padding-bottom: 9px;
          }

          .login-logo-space {
            width: 48px;
            height: 48px;
          }

          .login-brand h1 {
            font-size: 23px;
          }

          .login-title {
            margin: 12px 0;
          }

          .login-input {
            height: 43px;
          }

          .login-field {
            margin-bottom: 8px;
          }

          .login-divider {
            margin: 12px 0 8px;
          }

          .login-footer {
            margin-top: 8px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            transition: none !important;
          }
        }
      `}</style>

      <div className="login-glow login-glow-one" />
      <div className="login-glow login-glow-two" />

      <section className="login-card">
        <header className="login-brand">
          <div className="login-logo-space">
            <img
              src="/sg-invest-logo.png"
              alt="Logotipo SG INVEST"
              className="login-logo"
            />
          </div>

          <h1>SG-INVEST</h1>
          <p>SILVER COIN · SC</p>
        </header>

        <h2 className="login-title">
          INICIO DE <span>SESIÓN</span>
        </h2>

        <form onSubmit={handleLogin}>
          <div className="login-field">
            <input
              type="email"
              className="login-input"
              placeholder="Correo electrónico"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="login-field">
            <input
              type="password"
              className="login-input"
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
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Iniciando sesión..." : "→ Entrar a SG INVEST"}
          </button>
        </form>

        <div className="login-divider">
          ¿Todavía no tienes una cuenta?
        </div>

        <Link href="/registro" className="login-register">
          Crear una cuenta
        </Link>

        <footer className="login-footer">
          SG INVEST · Silver Coin (SC) · Simulación educativa
        </footer>
      </section>
    </main>
  );
}
