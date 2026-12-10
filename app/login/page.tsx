"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type RecoveryStep = "login" | "code" | "password";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [step, setStep] = useState<RecoveryStep>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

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

  async function handleSendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim()) {
      setError("Escribe el correo electrónico de tu cuenta.");
      return;
    }

    setLoading(true);

    try {
      const { error: recoveryError } =
        await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase()
        );

      if (recoveryError) {
        setError("No se pudo enviar el código. Inténtalo nuevamente.");
        return;
      }

      setStep("code");
      setNotice("Si el correo corresponde a una cuenta, recibirás un código de recuperación.");
    } catch {
      setError("Ocurrió un error al solicitar el código.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!/^\d{6}$/.test(code)) {
      setError("Introduce el código de 6 dígitos recibido por correo.");
      return;
    }

    setLoading(true);

    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: code,
        type: "recovery",
      });

      if (verifyError) {
        setError("El código no es válido o ha caducado. Solicita uno nuevo.");
        return;
      }

      setStep("password");
      setNotice("Código verificado. Ahora puedes crear tu nueva contraseña.");
    } catch {
      setError("No se pudo verificar el código. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (newPassword.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError("No se pudo actualizar la contraseña. Inténtalo nuevamente.");
        return;
      }

      await supabase.auth.signOut();

      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setCode("");
      setStep("login");
      setNotice("¡Contraseña actualizada correctamente! Ya puedes iniciar sesión.");
    } catch {
      setError("Ocurrió un error al cambiar la contraseña.");
    } finally {
      setLoading(false);
    }
  }

  function backToLogin() {
    setStep("login");
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setNotice("");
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
          min-height: 100%;
        }

        body {
          overscroll-behavior-y: contain;
        }

        .login-page {
          width: 100%;
          min-height: 100vh;
          min-height: 100svh;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px 16px;
          overflow-x: hidden;
          overflow-y: auto;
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
          position: fixed;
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
          margin: auto;
          padding: 20px 25px 16px;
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
          margin: 3px 0;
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

        /* NUEVO ESTILO PROFESIONAL PARA EL BOTÓN DE OLVIDÉ CONTRASEÑA */
        .forgot-password {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin: 2px 0 16px auto;
          padding: 6px 14px;
          border: 1px solid rgba(98, 234, 255, 0.5);
          border-radius: 20px;
          background: rgba(0, 220, 255, 0.08);
          color: #62eaff;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.25s ease;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15), inset 0 0 10px rgba(0, 220, 255, 0.1);
        }

        .forgot-password:hover {
          background: rgba(0, 220, 255, 0.18);
          border-color: #00e5ff;
          color: white;
          box-shadow: 0 6px 15px rgba(0, 220, 255, 0.25), inset 0 0 12px rgba(0, 220, 255, 0.2);
          transform: translateY(-1px);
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
          line-height: 1.5;
        }

        .login-notice {
          padding: 11px;
          margin: 10px 0;
          border: 1px solid rgba(0, 225, 220, .45);
          border-radius: 10px;
          background: rgba(0, 180, 200, .12);
          color: #b9faff;
          font-size: 12px;
          text-align: center;
          line-height: 1.5;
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

        .login-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 0 28px rgba(0, 220, 255, .5);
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

        .recovery-description {
          margin: -7px 0 20px;
          color: #b9cce8;
          font-size: 13px;
          line-height: 1.6;
          text-align: center;
        }

        .recovery-back {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 80%;
          min-height: 45px;
          margin: 15px auto 0;
          border: 1px solid rgba(65, 200, 255, .65);
          border-radius: 14px;
          color: #dff8ff;
          background: rgba(0, 25, 65, .65);
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
        }

        .recovery-back:hover {
          background: rgba(0, 200, 255, .15);
          box-shadow: 0 0 15px rgba(0, 220, 255, .2);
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

          .recovery-back {
            width: 90%;
          }
        }

        @media (max-height: 650px) {
          .login-page {
            align-items: flex-start;
          }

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

        {step === "login" && (
          <>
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

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="forgot-password"
                  onClick={() => {
                    setStep("code");
                    setError("");
                    setNotice("");
                  }}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {error && <div className="login-error">{error}</div>}
              {notice && <div className="login-notice">{notice}</div>}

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

            {/* RUTA CORREGIDA A /register */}
            <Link href="/register" className="login-register">
              Crear una cuenta
            </Link>
          </>
        )}

        {step === "code" && (
          <>
            <h2 className="login-title">
              RECUPERAR <span>CUENTA</span>
            </h2>

            <p className="recovery-description">
              Escribe el correo electrónico vinculado a tu cuenta.
              Te enviaremos un código de recuperación.
            </p>

            <form onSubmit={handleSendCode}>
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

              {notice && <div className="login-notice">{notice}</div>}
              {error && <div className="login-error">{error}</div>}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? "Enviando código..." : "ENVIAR CÓDIGO"}
              </button>
            </form>

            <button
              type="button"
              className="recovery-back"
              onClick={backToLogin}
            >
              ← Volver al inicio de sesión
            </button>

            {notice && (
              <form
                onSubmit={handleVerifyCode}
                style={{ marginTop: 18 }}
              >
                <div className="login-field">
                  <input
                    type="text"
                    inputMode="numeric"
                    className="login-input"
                    placeholder="Código de 6 dígitos"
                    value={code}
                    onChange={(event) =>
                      setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    maxLength={6}
                    autoComplete="one-time-code"
                    required
                  />
                </div>

                {error && <div className="login-error">{error}</div>}

                <button
                  type="submit"
                  className="login-submit"
                  disabled={loading}
                >
                  {loading ? "Verificando..." : "VERIFICAR CÓDIGO"}
                </button>
              </form>
            )}
          </>
        )}

        {step === "password" && (
          <>
            <h2 className="login-title">
              NUEVA <span>CONTRASEÑA</span>
            </h2>

            <p className="recovery-description">
              Elige una contraseña nueva de al menos 8 caracteres.
            </p>

            <form onSubmit={handleUpdatePassword}>
              <div className="login-field">
                <input
                  type="password"
                  className="login-input"
                  placeholder="Nueva contraseña"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              <div className="login-field">
                <input
                  type="password"
                  className="login-input"
                  placeholder="Confirmar nueva contraseña"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              {error && <div className="login-error">{error}</div>}
              {notice && <div className="login-notice">{notice}</div>}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? "Actualizando..." : "CAMBIAR CONTRASEÑA"}
              </button>
            </form>

            <button
              type="button"
              className="recovery-back"
              onClick={backToLogin}
            >
              ← Volver al inicio de sesión
            </button>
          </>
        )}

        <footer className="login-footer">
          SG INVEST · Silver Coin (SC) · Simulación educativa
        </footer>
      </section>
    </main>
  );
            }
