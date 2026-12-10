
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
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center px-5 py-10 bg-[#06132b] text-white">

      {/* Fondo azul tecnológico */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#06132b] via-[#0b2450] to-[#07152f]" />

      <div className="absolute w-80 h-80 rounded-full bg-blue-600/20 blur-[120px] -top-24 -left-24" />
      <div className="absolute w-80 h-80 rounded-full bg-cyan-400/15 blur-[120px] -bottom-24 -right-24" />

      <section className="relative z-10 w-full max-w-md">

        {/* ENCABEZADO */}
        <div className="text-center mb-8">

          <p className="text-cyan-300 text-xs font-black tracking-[4px] mb-7">
            INICIO DE SESIÓN
          </p>

          {/* LOGOTIPO */}
          <div className="w-28 h-28 mx-auto mb-5 rounded-[25px] bg-gradient-to-br from-[#3989ff] via-[#1762d5] to-[#10449e] border border-blue-300/40 shadow-[0_0_40px_rgba(30,120,255,0.35)] flex items-center justify-center p-3">

            <img
              src="/sg-invest-logo.png"
              alt="Logo SG INVEST"
              className="w-full h-full object-contain"
            />

          </div>

          <h1 className="text-4xl font-black tracking-[4px] text-white">
            SG-INVEST
          </h1>

          <p className="text-cyan-300 text-xs font-semibold tracking-[3px] mt-3">
            SILVER COIN · SC
          </p>

          <p className="text-blue-100/75 text-sm mt-5">
            Bienvenido de nuevo. Accede a tu cuenta.
          </p>

        </div>

        {/* FORMULARIO */}
        <div className="rounded-[25px] border border-blue-300/20 bg-[#0b2042]/90 backdrop-blur-xl p-6 sm:p-9 shadow-2xl shadow-black/40">

          <form onSubmit={handleLogin} className="space-y-6">

            <div>
              <label className="block text-sm font-bold text-blue-100 mb-2">
                Correo electrónico
              </label>

              <input
                type="email"
                className="w-full rounded-xl border border-blue-300/20 bg-[#06152f] px-4 py-4 text-white placeholder-blue-200/40 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                placeholder="Tu correo electrónico"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-100 mb-2">
                Contraseña
              </label>

              <input
                type="password"
                className="w-full rounded-xl border border-blue-300/20 bg-[#06152f] px-4 py-4 text-white placeholder-blue-200/40 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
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
              className="w-full rounded-xl py-4 font-black tracking-wider text-white bg-gradient-to-r from-[#1762d5] via-[#087cff] to-[#00bfc9] shadow-lg shadow-blue-500/25 transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "INICIANDO SESIÓN..." : "ENTRAR A SG INVEST"}
            </button>

          </form>

          <div className="flex items-center gap-4 my-7">
            <div className="flex-1 h-px bg-blue-200/15" />
            <span className="text-xs text-blue-200/50">O</span>
            <div className="flex-1 h-px bg-blue-200/15" />
          </div>

          <p className="text-center text-sm text-blue-100/75">
            ¿Todavía no tienes una cuenta?
          </p>

          <Link
            href="/registro"
            className="block text-center font-black text-cyan-300 mt-3 hover:text-white transition"
          >
            CREAR UNA CUENTA →
          </Link>

        </div>

        {/* PIE */}
        <div className="text-center mt-7">

          <Link
            href="/"
            className="text-sm text-blue-200/70 hover:text-cyan-300 transition"
          >
            ← Volver al inicio
          </Link>

          <p className="text-[10px] text-blue-200/40 mt-5">
            SG INVEST · Silver Coin (SC) · Simulación educativa
          </p>

        </div>

      </section>
    </main>
  );
}
