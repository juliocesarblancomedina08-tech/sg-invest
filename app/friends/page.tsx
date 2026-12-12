"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";

type FriendResult = {
  id: string;
  username: string;
  public_id: string;
  avatar_url: string | null; // AGREGADO: Para mostrar la foto en la búsqueda
  equipped_badge_code: string | null;
};

type FriendProfile = {
  id: string;
  username: string;
  avatar_url: string | null;
};

export default function FriendsPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [userId, setUserId] = useState("");
  const [ready, setReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<FriendResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState("");
  const [badgeInfo, setBadgeInfo] = useState<{ name: string; icon: string } | null>(null);
  
  const [myFriends, setMyFriends] = useState<FriendProfile[]>([]);
  const [requestStatus, setRequestStatus] = useState<"none" | "sent" | "received" | "friends">("none");

  useEffect(() => {
    let active = true;
    async function loadUser() {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      const user = data.session?.user;
      if (!user) { router.replace("/login"); return; }
      setUserId(user.id);
      await loadFriends(user.id);
      setReady(true);
    }
    loadUser();
    return () => { active = false; };
  }, [router]);

  const loadFriends = async (uid: string) => {
    const { data: sent } = await supabase.from("sg_friend_requests").select("receiver_id").eq("sender_id", uid).eq("status", "accepted");
    const { data: received } = await supabase.from("sg_friend_requests").select("sender_id").eq("receiver_id", uid).eq("status", "accepted");

    const friendIds = [
      ...(sent || []).map(r => r.receiver_id),
      ...(received || []).map(r => r.sender_id)
    ];

    if (friendIds.length > 0) {
      const { data: profiles } = await supabase.from("sg_profiles").select("id, username, avatar_url").in("id", friendIds);
      if (profiles) setMyFriends(profiles);
    } else {
      setMyFriends([]);
    }
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setSearchResult(null);
    setBadgeInfo(null);
    setMessage("");
    setRequestStatus("none");

    // AGREGADO: avatar_url en la consulta
    const { data, error } = await supabase
      .from("sg_profiles")
      .select("id, username, public_id, avatar_url, equipped_badge_code")
      .eq("public_id", searchQuery.trim().toUpperCase())
      .single();

    if (error || !data) {
      setMessage("No se encontró ningún usuario con ese ID.");
      setSearching(false);
      return;
    }

    if (data.id === userId) {
      setMessage("Ese ID te pertenece a ti.");
      setSearching(false);
      return;
    }

    setSearchResult(data);

    if (data.equipped_badge_code) {
      const { data: badgeData } = await supabase.from("sg_badges").select("name, icon").eq("code", data.equipped_badge_code).single();
      if (badgeData) setBadgeInfo(badgeData);
    }

    const { data: existingReq } = await supabase
      .from("sg_friend_requests")
      .select("status, sender_id")
      .or(`and(sender_id.eq.${userId},receiver_id.eq.${data.id}),and(sender_id.eq.${data.id},receiver_id.eq.${userId})`)
      .maybeSingle();

    if (existingReq) {
      if (existingReq.status === "accepted") setRequestStatus("friends");
      else if (existingReq.status === "pending") {
        setRequestStatus(existingReq.sender_id === userId ? "sent" : "received");
      }
    }

    setSearching(false);
  };

  const sendFriendRequest = async () => {
    if (!searchResult || !userId) return;
    setMessage("Enviando solicitud...");

    await supabase
      .from("sg_friend_requests")
      .delete()
      .eq("sender_id", userId)
      .eq("receiver_id", searchResult.id);

    const { error } = await supabase.from("sg_friend_requests").insert({
      sender_id: userId,
      receiver_id: searchResult.id,
      status: "pending"
    });

    if (error) {
      console.error("Error de Supabase:", error);
      setMessage("Error al enviar solicitud. Revisa la consola.");
    } else {
      setMessage("¡Solicitud enviada con éxito!");
      setRequestStatus("sent");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  if (!ready) return <SkeletonLoader />;

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      
      <style>{`
        @keyframes friendBadgePulse {
          0% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.3); }
          50% { box-shadow: 0 0 10px 3px rgba(255, 215, 0, 0.15); }
          100% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0); }
        }
        .badge-glow { animation: friendBadgePulse 2.5s infinite; display: inline-flex; align-items: center; gap: 4px; background: rgba(255, 215, 0, 0.1); border: 1px solid rgba(255, 215, 0, 0.5); padding: 2px 8px; border-radius: 12px; color: #D97706; }
      `}</style>

      <div style={{ maxWidth: 650, margin: "0 auto" }}>
        
        <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 11, padding: "12px 22px", borderRadius: 30, background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#ffffff", textDecoration: "none", fontWeight: 900, fontSize: 15, border: "2px solid rgba(255,255,255,0.8)", boxShadow: "0 9px 22px rgba(16,91,220,0.4)", marginBottom: 30 }}>
          <span style={{ fontSize: 22 }}>←</span> Volver al inicio
        </Link>

        <header style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#092b68" }}>Comunidad</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, margin: "6px 0 0" }}>Busca amigos o comparte tu código.</p>
        </header>

        <form onSubmit={handleSearch} style={{ display: "flex", gap: 10, marginBottom: 25 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", background: isDark ? "rgba(25,35,51,0.8)" : "#ffffff", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", borderRadius: 16, padding: "0 15px", boxShadow: "0 4px 10px rgba(0,0,0,0.1)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#168aff"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" placeholder="Buscar por ID (Ej: SG-XXXXXX)" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value.toUpperCase())} style={{ width: "100%", height: 52, border: "none", background: "transparent", color: isDark ? "#fff" : "#102d5c", fontSize: 14, fontWeight: 700, outline: "none", paddingLeft: 10 }} />
          </div>
          <button type="submit" disabled={searching} style={{ padding: "0 24px", borderRadius: 16, border: "none", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", fontWeight: 900, fontSize: 14, cursor: searching ? "not-allowed" : "pointer", opacity: searching ? 0.7 : 1 }}>
            {searching ? "..." : "BUSCAR"}
          </button>
        </form>

        {message && <div style={{ padding: 15, background: isDark ? "#331C1F" : "#FEF2F2", border: isDark ? "1px solid #4D262B" : "1px solid #FECACA", color: isDark ? "#FF8F9A" : "#DC2626", borderRadius: 14, fontSize: 13, fontWeight: 600, marginBottom: 20 }}>{message}</div>}

        {searchResult && (
          <div style={{ background: isDark ? "#192333" : "#ffffff", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", borderRadius: 25, padding: 24, marginBottom: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: "0 0 15px 0" }}>Resultado de búsqueda</h3>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "15px", background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderRadius: 16, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
                {/* CORRECCIÓN: Avatar en el resultado de búsqueda */}
                <div style={{ width: 45, height: 45, borderRadius: "50%", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 18, overflow: "hidden" }}>
                  {searchResult.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={searchResult.avatar_url} alt={searchResult.username} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    searchResult.username?.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>{searchResult.username}</h4>
                  {badgeInfo && <span className="badge-glow" style={{ fontSize: 11, fontWeight: 700 }}>{badgeInfo.icon} {badgeInfo.name}</span>}
                  {!badgeInfo && <span style={{ fontSize: 11, color: isDark ? "#A9B8CC" : "#64748b" }}>Sin insignia equipada</span>}
                </div>
              </div>
              
              {requestStatus === "none" && (
                <button onClick={sendFriendRequest} style={{ padding: "10px 16px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #10B981, #047857)", color: "#fff", fontSize: 12, fontWeight: 900, cursor: "pointer", boxShadow: "0 4px 10px rgba(16,185,129,0.3)" }}>AÑADIR</button>
              )}
              {requestStatus === "sent" && <span style={{ fontSize: 12, fontWeight: 700, color: "#F59E0B" }}>Pendiente</span>}
              {requestStatus === "received" && <span style={{ fontSize: 12, fontWeight: 700, color: "#10B981" }}>Te envió sol.</span>}
              {requestStatus === "friends" && <span style={{ fontSize: 12, fontWeight: 700, color: "#168aff" }}>Amigos</span>}
            </div>
          </div>
        )}

        <div style={{ background: isDark ? "#192333" : "#ffffff", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", borderRadius: 25, padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: "0 0 15px 0" }}>Mis Amigos</h3>
          
          {myFriends.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "30px 20px", textAlign: "center" }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", background: isDark ? "rgba(22,138,255,0.1)" : "#F0F6FF", display: "grid", placeItems: "center", marginBottom: 20 }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#168aff"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
              </div>
              <h4 style={{ margin: "0 0 8px 0", fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#102d5c" }}>Aún no tienes amigos</h4>
              <p style={{ margin: 0, color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13 }}>Busca a alguien por su ID y envíale una solicitud.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {myFriends.map(friend => (
                <div key={friend.id} style={{ display: "flex", alignItems: "center", gap: 15, padding: "12px 15px", background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderRadius: 16, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0" }}>
                  {/* CORRECCIÓN: Avatar real en la lista de amigos */}
                  <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 16, overflow: "hidden" }}>
                    {friend.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={friend.avatar_url} alt={friend.username} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      friend.username?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span style={{ flex: 1, fontSize: 14, fontWeight: 800, color: isDark ? "#E8EEF8" : "#102d5c" }}>{friend.username}</span>
                  <Link href={`/users/${friend.id}`} style={{ color: "#168aff", fontWeight: 900, fontSize: 12, textDecoration: "none" }}>Ver perfil →</Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ background: isDark ? "#192333" : "#ffffff", border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", borderRadius: 25, padding: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: isDark ? "#E8EEF8" : "#092b68", margin: 0 }}>Tu código de invitación</h3>
          <div style={{ padding: "20px", borderRadius: 18, background: isDark ? "#111B29" : "#F0F6FF", border: isDark ? "2px dashed #39485E" : "2px dashed #9AC2FF", color: isDark ? "#8BB8FF" : "#0751d8", textAlign: "center", fontSize: 26, fontWeight: 900, letterSpacing: 3, marginTop: 18 }}>
            {userId ? `SG${userId.replace(/-/g, "").slice(0, 8).toUpperCase()}` : "CARGANDO..."}
          </div>
          <button onClick={() => { navigator.clipboard.writeText(`SG${userId.replace(/-/g, "").slice(0, 8).toUpperCase()}`); setMessage("Código copiado"); setTimeout(() => setMessage(""), 3000); }} style={{ width: "100%", marginTop: 20, padding: 16, border: "none", borderRadius: 16, background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#ffffff", fontSize: 15, fontWeight: 900, cursor: "pointer" }}>Copiar código</button>
        </div>

      </div>
    </main>
  );
                                              }
