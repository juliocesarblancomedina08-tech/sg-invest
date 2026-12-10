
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
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-8 bg-[#020d29] text-white">

      {/* FONDO */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/forex-background.jpg')",
        }}
      />

      {/* Oscurecimiento del fondo */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#00122e]/80 via-[#001039]/75 to-[#09002f]/90" />

      {/* Luces decorativas */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-cyan-400/25 blur-[120px]" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-purple-600/30 blur-[120px]" />

      {/* CONTENIDO */}
      <section className="relative z-10 w-full max-w-[540px]">

        <div className="relative overflow-hidden rounded-[30px] border border-cyan-300/70 bg-gradient-to-br from-[#07376a]/90 via-[#061c49]/95 to-[#07143d]/95 backdrop-blur-2xl p-6 sm:p-10 shadow-[0_0_45px_rgba(0,180,255,0.28)]">

          {/* Brillo superior */}
          <div className="absolute top-0 left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />

          {/* LOGOTIPO: ESPACIO RESERVADO */}
          <div className="relative z-10 flex flex-col items-center text-center">

            <div className="w-[88px] h-[88px] sm:w-[100px] sm:h-[100px] rounded-[25px] border-2 border-cyan-300/80 bg-[#031638]/40 shadow-[0_0_25px_rgba(0,210,255,0.35)] flex items-center justify-center">
              {/* Espacio vacío para colocar el logotipo */}
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl font-black tracking-[3px] text-white">
              SG-INVEST
            </h1>

            <div className="flex items-center justify-center gap-3 mt-2 w-full">
              <div className="h-[2px] flex-1 max-w-16 bg-gradient-to-r from-transparent to-cyan-400" />

              <p className="text-cyan-300 text-xs sm:text-sm font-black tracking-[4px]">
                SILVER COIN · SC
              </p>

              <div className="h-[2px] flex-1 max-w-16 bg-gradient-to-l from-transparent to-cyan-400" />
            </div>

            {/* TÍTULO */}
            <div className="flex items-center justify-center gap-3 mt-9 mb-6 w-full">
              <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent to-cyan-400" />

              <h2 className="text-xl sm:text-3xl font-black whitespace-nowrap">
                INICIO DE <span className="text-cyan-300">SESIÓN</span>
              </h2>

              <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent to-cyan-400" />
            </div>

          </div>

          {/* FORMULARIO */}
          <form onSubmit={handleLogin} className="relative z-10 space-y-5">

            {/* CORREO */}
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-cyan-100 text-2xl pointer-events-none">
                ✉
              </span>

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Correo electrónico"
                autoComplete="email"
                required
                className="w-full h-[68px] rounded-[17px] border-2 border-cyan-300/80 bg-[#031638]/65 pl-14 pr-4 text-white text-base sm:text-lg placeholder:text-blue-100/70 outline-none transition focus:border-cyan-200 focus:shadow-[0_0_20px_rgba(0,220,255,0.25)]"
              />
            </div>

            {/* CONTRASEÑA */}
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-cyan-100 text-2xl pointer-events-none">
                🔒
              </span>

              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Tu contraseña"
                autoComplete="current-password"
                required
                className="w-full h-[68px] rounded-[17px] border-2 border-cyan-300/80 bg-[#031638]/65 pl-14 pr-4 text-white text-base sm:text-lg placeholder:text-blue-100/70 outline-none transition focus:border-cyan-200 focus:shadow-[0_0_20px_rgba(0,220,255,0.25)]"
              />
            </div>

            {/* ERROR */}
            {error && (
              <div className="rounded-xl border border-red-400/50 bg-red-500/15 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {/* BOTÓN ENTRAR */}
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[70px] rounded-[18px] mt-2 flex items-center justify-center gap-4 text-white text-base sm:text-xl font-black bg-gradient-to-r from-cyan-400 via-blue-500 to-blue-600 border border-cyan-200/70 shadow-[0_0_25px_rgba(0,190,255,0.45)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-2xl">⇥</span>
              {loading ? "INICIANDO SESIÓN..." : "Entrar a SG INVEST"}
            </button>

          </form>

          {/* SEPARADOR */}
          <div className="relative z-10 flex items-center gap-4 my-8">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-cyan-400/80" />

            <span className="text-sm text-white font-medium whitespace-nowrap">
              ¿Todavía no tienes una cuenta?
            </span>

            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-cyan-400/80" />
          </div>

          {/* REGISTRO */}
          <Link
            href="/registro"
            className="relative z-10 w-full min-h-[58px] rounded-full border-2 border-cyan-400 bg-[#031638]/70 flex items-center justify-center text-white text-base sm:text-lg font-bold shadow-[0_0_18px_rgba(0,220,255,0.16)] transition hover:bg-cyan-400/15 hover:shadow-[0_0_25px_rgba(0,220,255,0.3)]"
          >
            Crear una cuenta
          </Link>

          {/* PIE */}
          <p className="relative z-10 text-center text-xs sm:text-sm text-blue-100/80 mt-7">
            SG INVEST · Silver Coin (SC) · Simulación educativa
          </p>

        </div>

        {/* VOLVER */}
        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-sm text-cyan-200 hover:text-white transition"
          >
            ← Volver al inicio
          </Link>
        </div>

      </section>
    </main>
  );
}
