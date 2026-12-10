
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
    <main className="min-h-screen relative overflow-hidden flex items-center justify-center px-5 py-10 bg-[#06132b] text-white">

      {/* Fondo tecnológico */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{
          backgroundImage: "url('/forex-background.jpg')",
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-[#06132b]/80 via-[#06132b]/90 to-[#100d35]/95" />

      <div className="absolute w-72 h-72 rounded-full bg-cyan-500/20 blur-[110px] -top-20 -left-24" />
      <div className="absolute w-72 h-72 rounded-full bg-purple-600/20 blur-[110px] -bottom-20 -right-24" />

      <section className="relative z-10 w-full max-w-md">

        {/* Encabezado */}
        <div className="text-center mb-7">

          <p className="text-cyan-300 text-xs font-bold tracking-[4px] mb-6">
            INICIO DE SESIÓN
          </p>

          {/* Espacio para el logotipo */}
          <div className="w-28 h-28 mx-auto mb-4 rounded-3xl border border-cyan-300/30 bg-[#071b3c]/80 backdrop-blur-xl shadow-[0_0_35px_rgba(0,220,255,0.15)] flex items-center justify-center overflow-hidden p-3">

            <img
              src="/sg-invest-logo.png"
              alt="Logotipo SG INVEST"
              className="w-full h-full object-contain"
            />

          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-[4px]">
            SG-INVEST
          </h1>

          <p className="text-cyan-200/70 text-xs tracking-[3px] mt-2">
            SILVER COIN · SC
          </p>

          <p className="text-slate-300 text-sm mt-5">
            Bienvenido de nuevo. Accede a tu cuenta.
          </p>

        </div>

        {/* Formulario */}
        <div className="rounded-3xl border border-cyan-300/20 bg-[#071a38]/90 backdrop-blur-xl p-6 sm:p-9 shadow-2xl shadow-black/30">

          <form onSubmit={handleLogin} className="space-y-6">

            <div>
              <label className="block text-sm font-semibold text-cyan-100 mb-2">
                Correo electrónico
              </label>

              <input
                type="email"
                className="w-full h-13 rounded-xl border border-cyan-300/20 bg-[#03132d] px-4 py-4 text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                placeholder="Tu correo electrónico"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-100 mb-2">
                Contraseña
              </label>

              <input
                type="password"
                className="w-full rounded-xl border border-cyan-300/20 bg-[#03132d] px-4 py-4 text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                placeholder="Tu contraseña"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl py-4 font-black tracking-wider text-[#04162b] bg-gradient-to-r from-cyan-400 to-blue-400 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "INICIANDO SESIÓN..." : "ENTRAR A SG INVEST"}
            </button>

          </form>

          <div className="flex items-center gap-4 my-7">
            <div className="flex-1 h-px bg-cyan-200/15" />
            <span className="text-xs text-slate-500">O</span>
            <div className="flex-1 h-px bg-cyan-200/15" />
          </div>

          <p className="text-center text-sm text-slate-300">
            ¿Todavía no tienes una cuenta?
          </p>

          <Link
            href="/registro"
            className="block text-center font-bold text-cyan-300 mt-3 hover:text-white transition"
          >
            CREAR UNA CUENTA →
          </Link>

        </div>

        {/* Pie */}
        <div className="text-center mt-7">
          <Link
            href="/"
            className="text-sm text-cyan-200/70 hover:text-white transition"
          >
            ← Volver al inicio
          </Link>

          <p className="text-[10px] text-slate-500 mt-5">
            SG INVEST · Silver Coin (SC) · Simulación educativa
          </p>
        </div>

      </section>
    </main>
  );
}
