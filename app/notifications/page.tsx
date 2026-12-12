"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

type NotificationData = {
  id: string;
  sender_id: string;
  sender_name: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
};

export default function NotificationsPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [userId, setUserId] = useState("");
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadNotifications = async (uid: string) => {
    // Traemos TODAS las solicitudes recibidas, ordenadas por fecha
    const { data: reqs } = await supabase
      .from("sg_friend_requests")
      .select("id, sender_id, status, created_at")
      .eq("receiver_id", uid)
      .order("created_at", { ascending: false });

    if (reqs && reqs.length > 0) {
      const senderIds = reqs.map(r => r.sender_id);
      const { data: profiles } = await supabase
        .from("sg_profiles")
        .select("id, username")
        .in("id", senderIds);

      if (profiles) {
        const formatted = reqs.map(req => {
          const profile = profiles.find(p => p.id === req.sender_id);
          return {
            id: req.id,
            sender_id: req.sender_id,
            sender_name: profile?.username || "Usuario",
            status: req.status as "pending" | "accepted" | "rejected",
            created_at: req.created_at
          };
        });
        setNotifications(formatted);
      }
    } else {
      setNotifications([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    async function init() {
      const { data } = await supabase.auth.getSession();
      if (!data.session?.user) { router.replace("/login"); return; }
      setUserId(data.session.user.id);
      await loadNotifications(data.session.user.id);
    }
    init();
  }, [router]);

  const handleAction = async (requestId: string, action: "accepted" | "rejected") => {
    // 1. Actualizamos en Supabase
    await supabase
      .from("sg_friend_requests")
      .update({ status: action })
      .eq("id", requestId);

    // 2. Actualizamos la interfaz localmente para que baje a la sección de leídas
    setNotifications(prev => prev.map(n => 
      n.id === requestId ? { ...n, status: action } : n
    ));

    setMessage(action === "accepted" ? "¡Solicitud aceptada!" : "Solicitud rechazada.");
    setTimeout(() => setMessage(""), 3000);
  };

  const deleteNotification = async (id: string) => {
    await supabase.from("sg_friend_requests").delete().eq("id", id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const deleteAllNotifications = async () => {
    if (!confirm("¿Estás seguro de que quieres borrar todo el buzón?")) return;
    await supabase.from("sg_friend_requests").delete().eq("receiver_id", userId);
    setNotifications([]);
  };

  if (loading) return <SkeletonLoader />;

  // Separamos las pendientes de las que ya se procesaron
  const pendingNotifs = notifications.filter(n => n.status === "pending");
  const readNotifs = notifications.filter(n => n.status !== "pending");

  const renderNotificationCard = (req: NotificationData, isRead: boolean) => (
    <div key={req.id} style={{ 
      display: "flex", alignItems: "center", justifyContent: "space-between", gap: 15, padding: 20, borderRadius: 20, 
      background: isDark ? (isRead ? "#141E2C" : "#192333") : (isRead ? "#F8FAFC" : "#fff"), 
      border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0",
      opacity: isRead ? 0.7 : 1,
      transition: "all 0.3s"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
        <div style={{ width: 45, height: 45, borderRadius: "50%", background: isRead ? (isDark ? "#334155" : "#CBD5E1") : "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 18 }}>
          {req.sender_name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>{req.sender_name}</h4>
          <span style={{ fontSize: 12, color: isDark ? "#A9B8CC" : "#64748b" }}>
            {isRead ? `Solicitud ${req.status === 'accepted' ? 'aceptada' : 'rechazada'}` : "Te ha enviado una solicitud"}
          </span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {!isRead ? (
          <>
            <button onClick={() => handleAction(req.id, "accepted")} style={{ padding: "8px 14px", borderRadius: 10, border: "none", background: "#10B981", color: "#fff", fontSize: 12, fontWeight: 900, cursor: "pointer" }}>Aceptar</button>
            <button onClick={() => handleAction(req.id, "rejected")} style={{ padding: "8px 14px", borderRadius: 10, border: "none", background: isDark ? "#3D1C22" : "#FEE2E2", color: isDark ? "#FF8F9A" : "#DC2626", fontSize: 12, fontWeight: 900, cursor: "pointer" }}>Rechazar</button>
          </>
        ) : (
          <span style={{ fontSize: 12, fontWeight: 900, color: req.status === "accepted" ? "#10B981" : "#DC2626", marginRight: 10 }}>
            {req.status === "accepted" ? "ACEPTADA" : "RECHAZADA"}
          </span>
        )}

        {/* BOTÓN DE BASURA INDIVIDUAL */}
        <button onClick={() => deleteNotification(req.id)} title="Eliminar notificación" style={{ background: "transparent", border: "none", cursor: "pointer", display: "grid", placeItems: "center", color: isDark ? "#64748b" : "#94a3b8", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#EF4444"} onMouseLeave={(e) => e.currentTarget.style.color = isDark ? "#64748b" : "#94a3b8"}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      </div>
    </div>
  );

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
          <button onClick={() => router.push("/dashboard")} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20, background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", color: isDark ? "#E8EEF8" : "#0751d8", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
            <span style={{ fontSize: 18 }}>←</span> Volver al Home
          </button>

          {notifications.length > 0 && (
            <button onClick={deleteAllNotifications} style={{ background: "transparent", border: "none", color: "#EF4444", fontSize: 13, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              Borrar todo
            </button>
          )}
        </div>

        <header style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#092b68" }}>Buzón</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, margin: "6px 0 0" }}>Gestiona tus notificaciones y solicitudes.</p>
        </header>

        {message && (
          <div style={{ padding: 14, marginBottom: 20, borderRadius: 14, fontSize: 13, fontWeight: 700, background: isDark ? "#142D22" : "#ECFDF5", border: isDark ? "1px solid #1D4A37" : "1px solid #A7F3D0", color: isDark ? "#35C997" : "#059669" }}>
            {message}
          </div>
        )}

        {notifications.length === 0 && (
          <div style={{ background: isDark ? "#192333" : "#fff", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", borderRadius: 25, padding: 40, textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 15 }}>📭</div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>Buzón vacío</h3>
            <p style={{ margin: "8px 0 0 0", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13 }}>No tienes notificaciones.</p>
          </div>
        )}

        {/* SECCIÓN PENDIENTES */}
        {pendingNotifs.length > 0 && (
          <div style={{ marginBottom: 30 }}>
            <h3 style={{ fontSize: 14, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 15, textTransform: "uppercase", letterSpacing: 1 }}>Nuevas</h3>
            <div style={{ display: "grid", gap: 15 }}>
              {pendingNotifs.map(req => renderNotificationCard(req, false))}
            </div>
          </div>
        )}

        {/* SECCIÓN LEÍDAS / PROCESADAS */}
        {readNotifs.length > 0 && (
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 15, textTransform: "uppercase", letterSpacing: 1 }}>Historial</h3>
            <div style={{ display: "grid", gap: 15 }}>
              {readNotifs.map(req => renderNotificationCard(req, true))}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
