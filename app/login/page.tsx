
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import styles from "./login.module.css";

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
    <main className={styles.page}>
      <div className={styles.background} />
      <div className={styles.overlay} />
      <div className={styles.glowCyan} />
      <div className={styles.glowPurple} />

      <section className={styles.wrapper}>
        <div className={styles.card}>
          <div className={styles.topLight} />

          <header className={styles.brand}>
            {/* ESPACIO RESERVADO PARA EL LOGOTIPO */}
            <div className={styles.logoPlaceholder}>
              {/* Aquí irá la imagen del logo */}
            </div>

            <h1>SG-INVEST</h1>

            <div className={styles.brandSubtitle}>
              <span />
              <p>SILVER COIN · SC</p>
              <span />
            </div>
          </header>

          <div className={styles.sectionTitle}>
            <span />
            <h2>
              INICIO DE <strong>SESIÓN</strong>
            </h2>
            <span />
          </div>

          <form onSubmit={handleLogin} className={styles.form}>
            <div className={styles.inputGroup}>
              <span className={styles.inputIcon}>✉</span>
              <input
                type="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <span className={styles.inputIcon}>🔒</span>
              <input
                type="password"
                placeholder="Tu contraseña"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className={styles.error}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={styles.loginButton}
            >
              <span className={styles.buttonIcon}>⇥</span>
              {loading ? "INICIANDO SESIÓN..." : "Entrar a SG INVEST"}
            </button>
          </form>

          <div className={styles.registerSeparator}>
            <span />
            <p>¿Todavía no tienes una cuenta?</p>
            <span />
          </div>

          <Link href="/registro" className={styles.registerButton}>
            Crear una cuenta
          </Link>

          <p className={styles.footer}>
            SG INVEST · Silver Coin (SC) · Simulación educativa
          </p>
        </div>

        <Link href="/" className={styles.backLink}>
          ← Volver al inicio
        </Link>
      </section>
    </main>
  );
}
