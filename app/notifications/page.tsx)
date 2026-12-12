"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

type RequestData = {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar: string | null;
};

export default function NotificationsPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [userId, setUserId] = useState("");
  const [requests, setRequests] = useState<RequestData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async (uid: string) => {
    // 1. Obtener solicitudes pendientes
    const { data: reqs } = await supabase
      .from("sg_friend_requests")
      .select("id, sender_id")
      .eq("receiver_id", uid)
      .eq("status", "pending");

    if (reqs && reqs.length > 0) {
      // 2. Obtener los perfiles de los que envían
      const senderIds = reqs.map(r => r.sender_id);
      const { data: profiles } = await supabase
        .from("sg_profiles")
        .select("id, username, avatar_url")
        .in("id", senderIds);

      if (profiles) {
        const formatted = reqs.map(req => {
          const profile = profiles.find(p => p.id === req.sender_id);
          return {
            id: req.id,
            sender_id: req.sender_id,
            sender_name: profile?.username || "Usuario",
            sender_avatar: profile?.avatar_url || null
          };
        });
        setRequests(formatted);
      }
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
    await supabase
      .from("sg_friend_requests")
      .update({ status: action })
      .eq("id", requestId);

    // Recargar la lista
    loadNotifications(userId);
  };

  if (loading) return <SkeletonLoader />;

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        
        <button onClick={() => router.back()} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20, background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", color: isDark ? "#E8EEF8" : "#0751d8", fontWeight: 700, fontSize: 13, cursor: "pointer", marginBottom: 30 }}>
          <span style={{ fontSize: 18 }}>←</span> Volver
        </button>

        <header style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#092b68" }}>Notificaciones</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, margin: "6px 0 0" }}>Tus solicitudes de amistad pendientes.</p>
        </header>

        <div style={{ display: "grid", gap: 15 }}>
          {requests.length === 0 ? (
            <div style={{ background: isDark ? "#192333" : "#fff", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", borderRadius: 25, padding: 40, textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 15 }}>🔔</div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>Estás al día</h3>
              <p style={{ margin: "8px 0 0 0", color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13 }}>No tienes notificaciones nuevas.</p>
            </div>
          ) : (
            requests.map(req => (
              <div key={req.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 15, padding: 20, borderRadius: 20, background: isDark ? "#192333" : "#fff", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
                  <div style={{ width: 45, height: 45, borderRadius: "50%", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 18 }}>
                    {req.sender_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>{req.sender_name}</h4>
                    <span style={{ fontSize: 12, color: isDark ? "#A9B8CC" : "#64748b" }}>Te ha enviado una solicitud</span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => handleAction(req.id, "accepted")} style={{ padding: "8px 14px", borderRadius: 10, border: "none", background: "#10B981", color: "#fff", fontSize: 12, fontWeight: 900, cursor: "pointer" }}>Aceptar</button>
                  <button onClick={() => handleAction(req.id, "rejected")} style={{ padding: "8px 14px", borderRadius: 10, border: "none", background: isDark ? "#3D1C22" : "#FEE2E2", color: isDark ? "#FF8F9A" : "#DC2626", fontSize: 12, fontWeight: 900, cursor: "pointer" }}>Rechazar</button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </main>
  );
}
