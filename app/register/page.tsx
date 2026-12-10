
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function RegisterPage() {
  const router = useRouter();

  const [step, setStep] = useState<"register" | "verify">("register");

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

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
      const { data, error: registerError } =
        await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              username: username.trim()
            },
            shouldCreateUser: true
          }
        });

      if (registerError) {
        setError(registerError.message);
        return;
      }

      if (data.session) {
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      setStep("verify");
      setSuccess(
        "Te enviamos un código de verificación a tu correo electrónico."
      );
    } catch {
      setError("No se pudo completar el registro. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(code.trim())) {
      setError("Introduce el código de 6 dígitos.");
      return;
    }

    setLoading(true);

    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: code.trim(),
        type: "signup"
      });

      if (verifyError) {
        setError("El código es incorrecto o ha caducado. Compruébalo e inténtalo nuevamente.");
        return;
      }

      setSuccess("¡Correo verificado! Tu cuenta está lista.");

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("No se pudo verificar el correo. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  async function resendCode() {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase()
      });

      if (resendError) {
        setError(resendError.message);
        return;
      }

      setSuccess("Hemos enviado un nuevo código a tu correo.");
    } catch {
      setError("No se pudo reenviar el código.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="sg-container min-h-screen flex items-center justify-center px-5 py-12">
      <section className="w-full max-w-md sg-animate">
        <Link href="/" className="inline-flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-black shadow-lg shadow-blue-200">
            S
          </div>

          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-900">
              SG INVEST
            </h1>
            <p className="text-xs text-blue-600 font-semibold">
              SILVER COIN · SC
            </p>
          </div>
        </Link>

        <div className="sg-card p-7 sm:p-9">
          {step === "register" ? (
            <>
              <div className="mb-7">
                <span className="sg-badge">Únete a SG INVEST</span>

                <h2 className="text-3xl font-black text-slate-900 mt-4">
                  Crear cuenta
                </h2>

                <p className="text-slate-500 mt-2 text-sm">
                  Regístrate y verifica tu correo electrónico.
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Nombre de usuario
                  </label>

                  <input
                    type="text"
                    className="sg-input w-full"
                    placeholder="Tu nombre de usuario"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    maxLength={30}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Correo electrónico
                  </label>

                  <input
                    type="email"
                    className="sg-input w-full"
                    placeholder="tu correo electrónico"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Contraseña
                  </label>

                  <input
                    type="password"
                    className="sg-input w-full"
                    placeholder="Mínimo 8 caracteres"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Confirmar contraseña
                  </label>

                  <input
                    type="password"
                    className="sg-input w-full"
                    placeholder="Repite tu contraseña"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                    {success}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="sg-button w-full disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? "Enviando código..." : "Crear cuenta y enviar código"}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-7">
                <span className="sg-badge">Verificación de correo</span>

                <h2 className="text-3xl font-black text-slate-900 mt-4">
                  Confirma tu correo
                </h2>

                <p className="text-slate-500 mt-2 text-sm">
                  Introduce el código de 6 dígitos que enviamos a:
                </p>

                <p className="text-blue-700 font-bold mt-2 break-all">
                  {email}
                </p>
              </div>

              <form onSubmit={handleVerify} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Código de verificación
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    className="sg-input w-full text-center tracking-[0.5em] text-xl font-bold"
                    placeholder="000000"
                    value={code}
                    onChange={(event) =>
                      setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    maxLength={6}
                    required
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                    {success}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="sg-button w-full disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? "Verificando..." : "Verificar correo"}
                </button>
              </form>

              <button
                type="button"
                onClick={resendCode}
                disabled={loading}
                className="w-full text-blue-600 font-bold text-sm mt-5 disabled:opacity-50"
              >
                Reenviar código
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("register");
                  setCode("");
                  setError("");
                  setSuccess("");
                }}
                className="w-full text-slate-500 text-sm mt-4"
              >
                Volver al registro
              </button>
            </>
          )}

          <div className="sg-divider my-7" />

          <p className="text-center text-sm text-slate-500">
            ¿Ya tienes una cuenta?
          </p>

          <Link
            href="/login"
            className="block text-center text-blue-600 font-bold mt-2 hover:text-blue-800"
          >
            Iniciar sesión
          </Link>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          SG INVEST · Silver Coin (SC)
        </p>
      </section>
    </main>
  );
}
