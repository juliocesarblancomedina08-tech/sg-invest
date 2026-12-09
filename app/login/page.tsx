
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
          email: email.trim(),
          password
        });

      if (loginError) {
        setError("No se pudo iniciar sesión. Revisa tu correo y contraseña.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Ocurrió un error. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="sg-container min-h-screen flex items-center justify-center px-5 py-12">
      <section className="w-full max-w-md sg-animate">
        <Link
          href="/"
          className="inline-flex items-center gap-3 mb-8"
        >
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
            <span className="sg-badge">
              Bienvenido de nuevo
            </span>

            <h2 className="text-3xl font-black text-slate-900 mt-4">
              Iniciar sesión
            </h2>

            <p className="text-slate-500 mt-2 text-sm">
              Accede a tu cuenta de SG INVEST.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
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
                placeholder="Tu contraseña"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="sg-button w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Iniciando sesión..." : "Entrar a SG INVEST"}
            </button>
          </form>

          <div className="sg-divider my-7" />

          <p className="text-center text-sm text-slate-500">
            ¿Todavía no tienes una cuenta?
          </p>

          <Link
            href="/register"
            className="block text-center text-blue-600 font-bold mt-2 hover:text-blue-800"
          >
            Crear una cuenta
          </Link>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          SG INVEST · Silver Coin (SC)
        </p>
      </section>
    </main>
  );
}
