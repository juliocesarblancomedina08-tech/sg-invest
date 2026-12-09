
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function SettingsPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAccount() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      setEmail(data.user.email || "");
      setUsername(data.user.user_metadata?.username || "");
      setLoading(false);
    }

    loadAccount();
  }, [router]);

  async function updateUsername(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanName = username.trim();

    if (cleanName.length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      return;
    }

    setSavingName(true);

    const { error } = await supabase.auth.updateUser({
      data: { username: cleanName }
    });

    setSavingName(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Nombre de usuario actualizado correctamente.");
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setSavingPassword(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    setSavingPassword(false);

    if (error) {
      setError(error.message);
      return;
    }

    setNewPassword("");
    setConfirmPassword("");
    setMessage("Contraseña actualizada correctamente.");
  }

  if (loading) {
    return (
      <main className="sg-container" style={styles.center}>
        <div className="sg-card">Cargando ajustes...</div>
      </main>
    );
  }

  return (
    <main className="sg-container" style={styles.page}>
      <div style={styles.wrapper}>
        <header style={styles.header}>
          <Link href="/profile" style={styles.back}>
            ← Volver al perfil
          </Link>

          <div style={styles.logo}>S</div>
          <h1 style={styles.title}>Ajustes</h1>
          <p style={styles.subtitle}>
            Administra la información de tu cuenta SG INVEST.
          </p>
        </header>

        {message && (
          <div style={styles.success}>{message}</div>
        )}

        {error && (
          <div style={styles.error}>{error}</div>
        )}

        <section className="sg-card" style={styles.card}>
          <h2 style={styles.cardTitle}>Información de la cuenta</h2>

          <label style={styles.label}>Correo electrónico</label>
          <input
            value={email}
            disabled
            style={styles.input}
          />

          <form onSubmit={updateUsername}>
            <label style={styles.label}>Nombre de usuario</label>

            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Tu nombre de usuario"
              style={styles.input}
              maxLength={30}
            />

            <button
              type="submit"
              disabled={savingName}
              style={styles.button}
            >
              {savingName ? "Guardando..." : "Guardar nombre"}
            </button>
          </form>
        </section>

        <section className="sg-card" style={styles.card}>
          <h2 style={styles.cardTitle}>Seguridad</h2>

          <form onSubmit={updatePassword}>
            <label style={styles.label}>Nueva contraseña</label>

            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              style={styles.input}
              minLength={8}
              autoComplete="new-password"
            />

            <label style={styles.label}>Confirmar contraseña</label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la contraseña"
              style={styles.input}
              minLength={8}
              autoComplete="new-password"
            />

            <button
              type="submit"
              disabled={savingPassword}
              style={styles.button}
            >
              {savingPassword ? "Actualizando..." : "Cambiar contraseña"}
            </button>
          </form>
        </section>

        <Link href="/dashboard" style={styles.dashboardLink}>
          Ir al panel principal →
        </Link>

        <p style={styles.footer}>
          SG INVEST · Silver Coin (SC)
        </p>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "35px 16px"
  },
  center: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },
  wrapper: {
    width: "100%",
    maxWidth: 520,
    margin: "0 auto"
  },
  header: {
    textAlign: "center",
    marginBottom: 28
  },
  back: {
    display: "block",
    textAlign: "left",
    color: "#1762d5",
    textDecoration: "none",
    marginBottom: 24,
    fontWeight: 700
  },
  logo: {
    width: 58,
    height: 58,
    borderRadius: 19,
    background: "linear-gradient(135deg, #1762d5, #55a5ff)",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontSize: 29,
    fontWeight: 900,
    margin: "0 auto 15px",
    boxShadow: "0 10px 28px rgba(23,98,213,.25)"
  },
  title: {
    color: "#12366e",
    fontSize: 30,
    fontWeight: 900,
    margin: 0
  },
  subtitle: {
    color: "#71819a",
    marginTop: 8
  },
  card: {
    padding: 22,
    marginBottom: 18
  },
  cardTitle: {
    color: "#173d78",
    fontSize: 19,
    fontWeight: 800,
    marginTop: 0,
    marginBottom: 20
  },
  label: {
    display: "block",
    color: "#52647f",
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 8,
    marginTop: 15
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 14px",
    border: "1px solid #dce7f7",
    borderRadius: 12,
    background: "#f8fbff",
    color: "#17345f",
    outline: "none",
    fontSize: 15,
    marginBottom: 8
  },
  button: {
    width: "100%",
    padding: 14,
    border: 0,
    borderRadius: 12,
    background: "linear-gradient(135deg, #1762d5, #3989ed)",
    color: "#fff",
    fontWeight: 800,
    fontSize: 15,
    marginTop: 16,
    cursor: "pointer"
  },
  success: {
    background: "#e9f8ef",
    color: "#187344",
    border: "1px solid #bce8cc",
    padding: 13,
    borderRadius: 12,
    marginBottom: 16
  },
  error: {
    background: "#fff0f0",
    color: "#b42318",
    border: "1px solid #ffd0d0",
    padding: 13,
    borderRadius: 12,
    marginBottom: 16
  },
  dashboardLink: {
    display: "block",
    textAlign: "center",
    color: "#1762d5",
    textDecoration: "none",
    fontWeight: 800,
    padding: 18
  },
  footer: {
    textAlign: "center",
    color: "#8795aa",
    fontSize: 12,
    marginTop: 15
  }
};
