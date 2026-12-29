"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type RegisterStep = "register" | "verify";

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<RegisterStep>("register");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [readyToContinue, setReadyToContinue] = useState(false);

  // Leer el enlace de invitación sin usar useSearchParams.
  // Esto evita el error de Suspense durante el build de Next.js.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref")?.trim() || "";

    if (ref) {
      setReferralCode(ref);
    }
  }, []);

  // Completar la invitación usando el UUID real del invitador.
  async function acceptInvitation(inviterId: string) {
    if (!inviterId) return null;

    const { error } = await supabase.rpc("sg_accept_invitation", {
      p_inviter_id: inviterId,
    });

    if (error) {
      console.error("Error al aceptar invitación:", error);
      return error;
    }

    sessionStorage.removeItem("sg_pending_referral");
    return null;
  }

  function goToDashboard() {
    sessionStorage.removeItem("sg_pending_referral");
    router.replace("/dashboard");
    router.refresh();
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setNotice("");
    setReadyToContinue(false);

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanUsername || !cleanEmail || !password || !confirmPassword) {
      setError("Completa todos los campos.");
      return;
    }

    if (Array.from(cleanUsername).length > 11) {
      setError("El nombre de usuario debe tener máximo 11 caracteres.");
      return;
    }

    if (/[\u0000-\u001F\u007F♧◇♡♤■□●○•°☆]/u.test(cleanUsername)) {
      setError("El nombre contiene caracteres no permitidos.");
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
      // Comprobar que el nombre exacto no esté ocupado.
      const { data: existingUsername, error: usernameError } =
        await supabase
          .from("sg_profiles")
          .select("id")
          .eq("username", cleanUsername)
          .maybeSingle();

      if (usernameError) {
        setError("No se pudo comprobar el nombre de usuario.");
        return;
      }

      if (existingUsername) {
        setError("Ese nombre de usuario ya está ocupado.");
        return;
      }

      // Obtener el UUID del invitador mediante su public_id.
      let inviterId = "";

      if (referralCode) {
        const { data: inviter, error: inviterError } = await supabase
          .from("sg_profiles")
          .select("id")
          .eq("public_id", referralCode)
          .maybeSingle();

        if (inviterError || !inviter) {
          setError("El enlace de invitación no es válido.");
          return;
        }

        inviterId = inviter.id;

        // Guardamos el UUID para recuperarlo después del OTP.
        sessionStorage.setItem("sg_pending_referral", inviterId);
      }

      const { data, error: registerError } =
        await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              username: cleanUsername,
              full_name: cleanUsername,
              referral_code: referralCode || null,
            },
          },
        });

      if (registerError) {
        setError(registerError.message);
        return;
      }

      // Si Supabase inicia sesión inmediatamente.
      if (data.session) {
        if (inviterId) {
          const invitationError = await acceptInvitation(inviterId);

          if (invitationError) {
            setReadyToContinue(true);
            setError(
              "Tu cuenta fue creada, pero no se pudo completar la invitación. Puedes continuar y revisarlo después."
            );
            return;
          }
        }

        goToDashboard();
        return;
      }

      setEmail(cleanEmail);
      setStep("verify");
      setNotice(
        "Hemos enviado un código de 6 dígitos a tu correo electrónico. Revisa también la carpeta de spam."
      );
    } catch (err) {
      console.error("Error en el registro:", err);
      setError("Ocurrió un error al crear tu cuenta. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setNotice("");
    setReadyToContinue(false);

    if (!/^\d{6}$/.test(code)) {
      setError("Introduce el código de verificación de 6 dígitos.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: verifyError } =
        await supabase.auth.verifyOtp({
          email: email.trim().toLowerCase(),
          token: code,
          type: "signup",
        });

      if (verifyError) {
        setError(
          "El código no es válido o ha caducado. Comprueba el código o solicita uno nuevo."
        );
        return;
      }

      if (!data.session) {
        setError(
          "El correo fue verificado, pero no se pudo iniciar la sesión. Intenta iniciar sesión."
        );
        return;
      }

      // Recuperar el UUID del usuario que envió la invitación.
      const savedReferral =
        sessionStorage.getItem("sg_pending_referral") || "";

      // Mantener también el código original en los metadatos.
      if (referralCode) {
        const { error: metadataError } =
          await supabase.auth.updateUser({
            data: {
              referral_code: referralCode,
            },
          });

        if (metadataError) {
          console.error(
            "No se pudo guardar el código de invitación:",
            metadataError
          );
        }
      }

      // Crear la amistad automáticamente.
      if (savedReferral) {
        const invitationError = await acceptInvitation(savedReferral);

        if (invitationError) {
          setReadyToContinue(true);
          setError(
            "Tu correo fue verificado y tu cuenta está activa, pero no se pudo completar la amistad automáticamente. Puedes continuar al panel."
          );
          return;
        }
      }

      goToDashboard();
    } catch (err) {
      console.error("Error al verificar:", err);
      setError("No se pudo verificar el código. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendCode() {
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
      });

      if (resendError) {
        setError(
          "No se pudo reenviar el código. Espera un momento e inténtalo nuevamente."
        );
        return;
      }

      setCode("");
      setNotice("Hemos enviado un nuevo código a tu correo electrónico.");
    } catch {
      setError("Ocurrió un error al reenviar el código.");
    } finally {
      setLoading(false);
    }
  }

  function backToRegister() {
    setStep("register");
    setCode("");
    setError("");
    setNotice("");
  }

  const EyeOpen = () => (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

  const EyeClosed = () => (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

  return (
    <main className="register-page">
      <style>{`
        * { box-sizing: border-box; }

        html, body {
          margin: 0;
          width: 100%;
          min-height: 100%;
        }

        .register-page {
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

        .register-page::before {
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

        .register-glow {
          position: fixed;
          width: 230px;
          height: 230px;
          border-radius: 50%;
          filter: blur(90px);
          pointer-events: none;
        }

        .register-glow-one {
          background: #00d9ee;
          top: -130px;
          left: -100px;
        }

        .register-glow-two {
          background: #8300ff;
          bottom: -140px;
          right: -100px;
        }

        .register-card {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 440px;
          margin: auto;
          padding: 20px 25px 17px;
          border: 1px solid rgba(55, 210, 255, .8);
          border-radius: 25px;
          background: linear-gradient(145deg, rgba(3, 40, 82, .94), rgba(3, 17, 54, .97));
          box-shadow:
            0 0 25px rgba(0, 200, 255, .20),
            0 0 65px rgba(0, 90, 255, .14),
            inset 0 0 30px rgba(0, 160, 255, .08);
        }

        .register-brand { text-align: center; }

        .register-logo-space {
          width: 76px;
          height: 76px;
          margin: 0 auto 7px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .register-logo {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 0 12px rgba(0, 220, 255, .35));
        }

        .register-brand h1 {
          margin: 3px 0;
          font-size: 30px;
          font-weight: 900;
          letter-spacing: 1px;
          color: #fff;
        }

        .register-brand p {
          margin: 0;
          color: #63eaff;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 4px;
        }

        .register-title {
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

        .register-title::before,
        .register-title::after {
          content: "";
          height: 2px;
          flex: 1;
          background: linear-gradient(90deg, transparent, #00e5ff);
        }

        .register-title::after {
          background: linear-gradient(90deg, #00e5ff, transparent);
        }

        .register-title span { color: #00e5e5; }

        .register-field {
          margin-bottom: 14px;
          position: relative;
        }

        .register-input {
          display: block;
          width: 100%;
          height: 54px;
          padding: 0 45px 0 17px;
          border: 1px solid #35baff;
          border-radius: 15px;
          outline: none;
          background: rgba(0, 20, 58, .8);
          color: white;
          font-size: 15px;
          box-shadow: inset 0 0 12px rgba(0, 130, 255, .08);
        }

        .register-input::placeholder { color: #a9bddb; }

        .register-input:focus {
          border-color: #00f0ed;
          box-shadow: 0 0 0 3px rgba(0, 225, 235, .13);
        }

        .register-eye {
          position: absolute;
          right: 15px;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          color: #62eaff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
        }

        .register-error,
        .register-notice {
          padding: 11px;
          margin: 12px 0;
          border-radius: 10px;
          font-size: 12px;
          text-align: center;
          line-height: 1.5;
        }

        .register-error {
          border: 1px solid rgba(255, 90, 110, .6);
          background: rgba(150, 20, 45, .2);
          color: #ffc4cd;
        }

        .register-notice {
          border: 1px solid rgba(0, 225, 220, .45);
          background: rgba(0, 180, 200, .12);
          color: #b9faff;
        }

        .register-submit {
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

        .register-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 0 28px rgba(0, 220, 255, .5);
        }

        .register-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .register-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 22px 0 13px;
          color: #e2edff;
          font-size: 13px;
          white-space: nowrap;
        }

        .register-divider::before,
        .register-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, #28caff);
        }

        .register-divider::after {
          background: linear-gradient(90deg, #28caff, transparent);
        }

        .register-login {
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

        .register-footer {
          margin-top: 17px;
          color: #b9cce8;
          font-size: 10px;
          text-align: center;
          line-height: 1.5;
        }

        @media (max-width: 480px) {
          .register-page { padding: 10px 13px; }

          .register-card {
            padding: 16px 17px 13px;
            border-radius: 21px;
          }

          .register-logo-space {
            width: 65px;
            height: 65px;
            margin-bottom: 5px;
          }

          .register-brand h1 { font-size: 26px; }

          .register-brand p {
            font-size: 9px;
            letter-spacing: 3px;
          }

          .register-title {
            margin: 19px 0 16px;
            font-size: 19px;
            gap: 8px;
          }

          .register-input {
            height: 49px;
            font-size: 14px;
          }

          .register-field { margin-bottom: 11px; }

          .register-submit {
            min-height: 51px;
            font-size: 14px;
          }

          .register-divider {
            margin: 17px 0 11px;
            font-size: 12px;
          }

          .register-login {
            min-height: 43px;
            font-size: 13px;
          }

          .register-footer {
            margin-top: 12px;
            font-size: 9px;
          }
        }

        @media (max-height: 650px) {
          .register-page { align-items: flex-start; }

          .register-card {
            padding-top: 10px;
            padding-bottom: 9px;
          }

          .register-logo-space {
            width: 48px;
            height: 48px;
          }

          .register-brand h1 { font-size: 23px; }

          .register-title { margin: 12px 0; }

          .register-input { height: 43px; }

          .register-field { margin-bottom: 8px; }

          .register-divider { margin: 12px 0 8px; }

          .register-footer { margin-top: 8px; }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            transition: none !important;
          }
        }
      `}</style>

      <div className="register-glow register-glow-one" />
      <div className="register-glow register-glow-two" />

      <section className="register-card">
        <header className="register-brand">
          <div className="register-logo-space">
            <img
              src="/sg-invest-logo.png"
              alt="Logotipo SG INVEST"
              className="register-logo"
            />
          </div>

          <h1>SG-INVEST</h1>
          <p>SILVER COIN · SC</p>
        </header>

        {step === "register" && (
          <>
            <h2 className="register-title">
              CREAR <span>CUENTA</span>
            </h2>

            {referralCode && (
              <div className="register-notice">
                Has llegado mediante un enlace de invitación de SG INVEST.
              </div>
            )}

            <form onSubmit={handleRegister}>
              <div className="register-field">
                <input
                  type="text"
                  className="register-input"
                  placeholder="Nombre de usuario"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  maxLength={11}
                  required
                />
              </div>

              <div className="register-field">
                <input
                  type="email"
                  className="register-input"
                  placeholder="Correo electrónico"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="register-field">
                <input
                  type={showPassword ? "text" : "password"}
                  className="register-input"
                  placeholder="Contraseña (mínimo 8 caracteres)"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="register-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                >
                  {showPassword ? <EyeOpen /> : <EyeClosed />}
                </button>
              </div>

              <div className="register-field">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  className="register-input"
                  placeholder="Confirmar contraseña"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="register-eye"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                >
                  {showConfirmPassword ? <EyeOpen /> : <EyeClosed />}
                </button>
              </div>

              {error && <div className="register-error">{error}</div>}
              {notice && <div className="register-notice">{notice}</div>}

              {readyToContinue ? (
                <button
                  type="button"
                  className="register-submit"
                  onClick={goToDashboard}
                >
                  CONTINUAR AL PANEL
                </button>
              ) : (
                <button
                  type="submit"
                  className="register-submit"
                  disabled={loading}
                >
                  {loading ? "Enviando código..." : "CREAR MI CUENTA"}
                </button>
              )}
            </form>
          </>
        )}

        {step === "verify" && (
          <>
            <h2 className="register-title">
              VERIFICAR <span>CORREO</span>
            </h2>

            <p
              style={{
                color: "#b9cce8",
                fontSize: 13,
                lineHeight: 1.6,
                textAlign: "center",
                marginBottom: 20,
              }}
            >
              Hemos enviado un código de 6 dígitos a:
              <br />
              <strong style={{ color: "#63eaff" }}>{email}</strong>
            </p>

            <form onSubmit={handleVerify}>
              <div className="register-field">
                <input
                  type="text"
                  inputMode="numeric"
                  className="register-input"
                  placeholder="Código de 6 dígitos"
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  maxLength={6}
                  autoComplete="one-time-code"
                  required
                  style={{
                    textAlign: "center",
                    letterSpacing: 9,
                    fontSize: 22,
                    paddingLeft: 17,
                  }}
                />
              </div>

              {error && <div className="register-error">{error}</div>}
              {notice && <div className="register-notice">{notice}</div>}

              {readyToContinue ? (
                <button
                  type="button"
                  className="register-submit"
                  onClick={goToDashboard}
                >
                  CONTINUAR AL PANEL
                </button>
              ) : (
                <>
                  <button
                    type="submit"
                    className="register-submit"
                    disabled={loading}
                  >
                    {loading
                      ? "Verificando..."
                      : "VERIFICAR Y ACTIVAR CUENTA"}
                  </button>

                  <button
                    type="button"
                    className="register-submit"
                    onClick={handleResendCode}
                    disabled={loading}
                    style={{
                      background: "rgba(0, 30, 75, .8)",
                      marginTop: 12,
                    }}
                  >
                    REENVIAR CÓDIGO
                  </button>
                </>
              )}
            </form>

            <button
              type="button"
              className="register-login"
              onClick={backToRegister}
              style={{
                width: "80%",
                marginTop: 14,
                cursor: "pointer",
              }}
            >
              ← Volver al registro
            </button>
          </>
        )}

        {step === "register" && (
          <>
            <div className="register-divider">
              ¿Ya tienes una cuenta?
            </div>

            <Link href="/login" className="register-login">
              ← Volver al inicio de sesión
            </Link>
          </>
        )}

        <footer className="register-footer">
          SG INVEST · Silver Coin (SC) · Simulación educativa
        </footer>
      </section>
    </main>
  );
}
