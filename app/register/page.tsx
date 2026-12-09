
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
  const [success, setSuccess] = useState("");

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Completa todos los campos.");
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
          email: email.trim(),
          password,
          options: {
            data: {
              username: username.trim()
            }
          }
        });

      if (registerError) {
        setError(registerError.message);
        return;
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
        return;
      }

      setSuccess(
        "Tu registro fue recibido. Revisa tu correo electrónico para confirmar la cuenta antes de iniciar sesión."
      );
    } catch {
      setError("No se pudo completar el registro. Inténtalo nuevamente.");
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
          <div className="mb-7">
            <span className="sg-badge">Únete a SG INVEST</span>

            <h2 className="text-3xl font-black text-slate-900 mt-4">
              Crear cuenta
            </h2>

            <p className="text-slate-500 mt-2 text-sm">
              Regístrate para acceder a tu espacio personal.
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
              {loading ? "Creando cuenta..." : "Crear mi cuenta"}
            </button>
          </form>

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
