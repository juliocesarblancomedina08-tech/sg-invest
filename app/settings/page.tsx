"use client";

import { useEffect, useRef, useState, CSSProperties, ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";

export default function SettingsPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  
  const fileInput = useRef<HTMLInputElement>(null);

  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingName, setSavingName] = useState(false);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      const user = data.user;

      setUserId(user.id);
      setEmail(user.email || "");
      setUsername(
        user.user_metadata?.username ||
        user.email?.split("@")[0] ||
        "Usuario"
      );
      setAvatarUrl(user.user_metadata?.avatar_url || "");

      setLoading(false);
    }

    loadAccount();

    return () => {
      active = false;
    };
  }, [router]);

  function showMessage(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(""), 3500);
  }

  // COMPRIMIR IMAGEN ANTES DE SUBIRLA
  async function compressImage(file: File): Promise<Blob> {
    const image = await createImageBitmap(file);

    const maxSize = 400;
    const scale = Math.min(
      maxSize / image.width,
      maxSize / image.height,
      1
    );

    const width = Math.round(image.width * scale);
    const height = Math.round(image.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      image.close();
      throw new Error("No se pudo procesar la imagen.");
    }

    context.drawImage(image, 0, 0, width, height);
    image.close();

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("No se pudo comprimir la imagen."));
        },
        "image/jpeg",
        0.75
      );
    });

    return blob;
  }

  // CAMBIAR FOTO DE PERFIL
  async function changePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    if (!file.type.startsWith("image/")) {
      setError("Selecciona un archivo de imagen válido.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("La imagen original no puede superar los 5 MB.");
      event.target.value = "";
      return;
    }

    setUploadingPhoto(true);

    try {
      const compressed = await compressImage(file);
      const filePath = `${userId}/${Date.now()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, compressed, {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const newAvatarUrl = publicData.publicUrl;

      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("No se pudo verificar tu cuenta.");
      }

      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          ...userData.user.user_metadata,
          avatar_url: newAvatarUrl,
        },
      });

      if (updateError) throw updateError;

      setAvatarUrl(newAvatarUrl);
      showMessage("Foto de perfil actualizada correctamente.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar la foto.");
    } finally {
      setUploadingPhoto(false);
      event.target.value = "";
    }
  }

  // CAMBIAR NOMBRE
  async function updateUsername(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const cleanName = username.trim();

    if (cleanName.length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      return;
    }

    setSavingName(true);

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      setSavingName(false);
      setError("No se pudo verificar tu cuenta.");
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        ...userData.user.user_metadata,
        username: cleanName,
      },
    });

    setSavingName(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setUsername(cleanName);
    showMessage("Nombre actualizado correctamente.");
  }

  // CAMBIAR CONTRASEÑA
  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Completa todos los campos.");
      return;
    }

    if (newPassword.length < 8) {
      setError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las nuevas contraseñas no coinciden.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("La nueva contraseña debe ser diferente a la actual.");
      return;
    }

    setSavingPassword(true);

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password: currentPassword,
      });

      if (loginError) {
        setError("La contraseña actual es incorrecta.");
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);
      showMessage("Contraseña actualizada correctamente.");
    } catch {
      setError("No se pudo cambiar la contraseña.");
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <main style={styles(isDark).center}>
        <div style={{ color: isDark ? "#8BB8FF" : "#1762d5", fontWeight: 800, fontSize: 18 }}>Cargando perfil...</div>
      </main>
    );
  }

  const s = styles(isDark);

  return (
    <main style={s.page}>
      <div style={s.wrapper}>
        <header style={s.header}>
          <Link href="/profile" style={s.back} className="sg-hover-btn">
            <span style={{ fontSize: 22, marginBottom: 2 }}>←</span>
            Volver al perfil
          </Link>

          <h1 style={s.title}>Editar perfil</h1>
          <p style={s.subtitle}>
            Personaliza tu cuenta de SG INVEST.
          </p>
        </header>

        {message && <div style={s.success}>{message}</div>}
        {error && <div style={s.error}>{error}</div>}

        {/* FOTO DE PERFIL */}
        <section style={s.card}>
          <h2 style={s.cardTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#168aff"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
              <circle cx="12" cy="13" r="4"></circle>
            </svg>
            Foto de perfil
          </h2>

          <div style={s.avatarContainer}>
            <div style={s.avatar}>
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt="Foto de perfil"
                  style={s.avatarImage}
                />
              ) : (
                username.charAt(0).toUpperCase()
              )}
            </div>

            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              onChange={changePhoto}
              style={{ display: "none" }}
            />

            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploadingPhoto}
              style={s.photoButton}
              className="sg-hover-btn"
            >
              {uploadingPhoto ? "Subiendo foto..." : "Cambiar foto"}
            </button>

            <p style={s.helper}>
              JPG, PNG o cualquier imagen compatible. Máximo 5 MB antes
              de la compresión automática.
            </p>
          </div>
        </section>

        {/* NOMBRE DE USUARIO */}
        <section style={s.card}>
          <h2 style={s.cardTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#168aff"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            Información personal
          </h2>

          <form onSubmit={updateUsername}>
            <label style={s.label}>Nombre de usuario</label>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Tu nombre de usuario"
              style={s.input}
              maxLength={30}
              minLength={3}
              required
            />
            <button type="submit" disabled={savingName} style={s.button} className="sg-hover-btn">
              {savingName ? "Guardando..." : "Guardar nombre"}
            </button>
          </form>
        </section>

        {/* SEGURIDAD */}
        <section style={s.card}>
          <h2 style={s.cardTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#168aff"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            Seguridad
          </h2>

          {!showPasswordForm ? (
            <>
              <p style={s.securityText}>
                Puedes actualizar tu contraseña cuando lo necesites.
                Para confirmar el cambio tendrás que introducir tu
                contraseña actual.
              </p>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMessage("");
                  setShowPasswordForm(true);
                }}
                style={s.button}
                className="sg-hover-btn"
              >
                Cambiar contraseña
              </button>
            </>
          ) : (
            <form onSubmit={updatePassword}>
              <label style={s.label}>Contraseña actual</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Introduce tu contraseña actual"
                style={s.input}
                autoComplete="current-password"
                required
              />

              <label style={s.label}>Nueva contraseña</label>
              <input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Mínimo 8 caracteres"
                style={s.input}
                minLength={8}
                autoComplete="new-password"
                required
              />

              <label style={s.label}>Confirmar nueva contraseña</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repite la nueva contraseña"
                style={s.input}
                minLength={8}
                autoComplete="new-password"
                required
              />

              <button type="submit" disabled={savingPassword} style={s.button} className="sg-hover-btn">
                {savingPassword ? "Actualizando..." : "Guardar contraseña"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm(false);
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                  setError("");
                }}
                style={s.cancelButton}
                className="sg-hover-cancel"
              >
                Cancelar
              </button>
            </form>
          )}
        </section>

        <footer style={s.footer}>
          SG INVEST · Silver Coin (SC)
        </footer>
      </div>

      <style jsx>{`
        .sg-hover-btn { transition: all 0.3s ease; }
        .sg-hover-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(23,98,213,0.35), inset 0 1px 0 rgba(255,255,255,0.4) !important;
          filter: brightness(1.05);
        }
        .sg-hover-cancel:hover {
          filter: brightness(1.2);
        }
        input:focus {
          border-color: ${isDark ? "#5795f5" : "#168aff"} !important;
          box-shadow: 0 0 0 3px ${isDark ? "rgba(87,149,245,0.2)" : "rgba(22,138,255,0.15)"} !important;
          background: ${isDark ? "#1A2538" : "#ffffff"} !important;
        }
      `}</style>
    </main>
  );
}

// FUNCIÓN DE ESTILOS DINÁMICOS
const styles = (isDark: boolean): Record<string, CSSProperties> => ({
  page: {
    minHeight: "100vh",
    padding: "25px 18px 40px",
    background: isDark
      ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(60,100,180,0.10), transparent 40%), linear-gradient(145deg, #101722, #151F2D 48%, #101722)"
      : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), radial-gradient(ellipse at 10% 70%, rgba(119,190,255,0.2), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
    color: isDark ? "#E8EEF8" : "#102d5c",
    fontFamily: "Arial, Helvetica, sans-serif",
    overflow: "hidden",
  },
  center: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: isDark ? "#101722" : "linear-gradient(145deg, #eaf5ff, #dcecff 48%, #f7faff)",
  },
  wrapper: {
    width: "100%",
    maxWidth: 520,
    margin: "0 auto",
  },
  header: {
    textAlign: "center",
    marginBottom: 25,
  },
  back: {
    display: "inline-flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 22px",
    borderRadius: 30,
    background: "linear-gradient(135deg, #168aff, #0751d8 65%, #063caa)",
    color: "#ffffff",
    textDecoration: "none",
    fontWeight: 900,
    fontSize: 14,
    border: "2px solid rgba(255,255,255,0.8)",
    boxShadow: "0 9px 22px rgba(16,91,220,0.4), inset 0 2px 4px rgba(255,255,255,0.5)",
    marginBottom: 28,
  },
  title: {
    color: isDark ? "#E8EEF8" : "#092b68",
    fontSize: 32,
    fontWeight: 900,
    margin: 0,
    letterSpacing: -1,
  },
  subtitle: {
    color: isDark ? "#A9B8CC" : "#526d94",
    marginTop: 6,
    fontSize: 14,
    fontWeight: 500,
  },
  card: {
    background: isDark ? "#192333" : "#ffffff",
    border: isDark ? "1px solid #303D50" : "1px solid rgba(190,215,250,0.75)",
    borderRadius: 25,
    padding: 24,
    marginBottom: 20,
    boxShadow: isDark ? "0 12px 25px rgba(0,0,0,0.18)" : "0 12px 25px rgba(30,85,160,0.10), inset 0 1px 0 #FFFFFF",
  },
  cardTitle: {
    color: isDark ? "#E8EEF8" : "#092b68",
    fontSize: 18,
    fontWeight: 900,
    marginTop: 0,
    marginBottom: 20,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  avatarContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
  },
  avatar: {
    width: 125,
    height: 125,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #168aff, #063caa)",
    color: "#ffffff",
    display: "grid",
    placeItems: "center",
    fontSize: 52,
    fontWeight: 900,
    overflow: "hidden",
    border: isDark ? "4px solid #34445B" : "4px solid #ffffff",
    boxShadow: isDark ? "0 10px 25px rgba(0,0,0,0.2)" : "0 10px 25px rgba(16,91,220,0.3), inset 0 -2px 6px rgba(0,0,0,0.1)",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  photoButton: {
    marginTop: 16,
    padding: "12px 24px",
    border: isDark ? "2px solid #39485E" : "2px solid #9AC2FF",
    borderRadius: 30,
    background: isDark ? "linear-gradient(180deg, #202D40, #172233)" : "linear-gradient(180deg, #FFFFFF, #EAF3FF)",
    color: isDark ? "#8BB8FF" : "#0751d8",
    fontSize: 14,
    fontWeight: 900,
    cursor: "pointer",
    boxShadow: isDark ? "none" : "0 4px 10px rgba(16,91,220,0.1), inset 0 2px 3px #FFFFFF",
  },
  helper: {
    color: isDark ? "#8291A8" : "#64748b",
    fontSize: 12,
    lineHeight: 1.5,
    maxWidth: 290,
    margin: "12px 0 0",
    fontWeight: 500,
  },
  label: {
    display: "block",
    color: isDark ? "#A9B8CC" : "#475569",
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "15px",
    border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1",
    borderRadius: 14,
    background: isDark ? "#111B29" : "#F8FAFC",
    color: isDark ? "#E8EEF8" : "#102d5c",
    outline: "none",
    fontSize: 15,
    marginBottom: 8,
    transition: "all 0.2s ease",
  },
  button: {
    width: "100%",
    padding: 16,
    border: "none",
    borderRadius: 14,
    background: "linear-gradient(135deg, #168aff, #0751d8)",
    color: "#ffffff",
    fontWeight: 900,
    fontSize: 15,
    marginTop: 17,
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(16,91,220,0.3), inset 0 2px 3px rgba(255,255,255,0.3)",
  },
  cancelButton: {
    width: "100%",
    padding: 15,
    border: isDark ? "2px solid #303D50" : "2px solid #E2E8F0",
    borderRadius: 14,
    background: "transparent",
    color: isDark ? "#A9B8CC" : "#64748b",
    fontWeight: 800,
    fontSize: 14,
    marginTop: 12,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  securityText: {
    color: isDark ? "#A9B8CC" : "#64748b",
    fontSize: 13,
    lineHeight: 1.6,
    margin: 0,
    fontWeight: 500,
  },
  success: {
    background: isDark ? "#142D22" : "#ECFDF5",
    color: isDark ? "#35C997" : "#059669",
    border: isDark ? "1px solid #1D4A37" : "1px solid #A7F3D0",
    padding: 15,
    borderRadius: 14,
    marginBottom: 20,
    fontSize: 14,
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  error: {
    background: isDark ? "#331C1F" : "#FEF2F2",
    color: isDark ? "#FF8F9A" : "#DC2626",
    border: isDark ? "1px solid #4D262B" : "1px solid #FECACA",
    padding: 15,
    borderRadius: 14,
    marginBottom: 20,
    fontSize: 14,
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  footer: {
    textAlign: "center",
    color: isDark ? "#8291A8" : "#94a3b8",
    fontSize: 12,
    marginTop: 25,
    fontWeight: 600,
  },
});
