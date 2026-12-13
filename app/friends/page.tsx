"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../theme-provider";
import SkeletonLoader from "../components/SkeletonLoader";
import { AvatarFrame, NameFrame } from "../components/Frames";

type FriendResult = {
  id: string;
  username: string;
  public_id: string;
  avatar_url: string | null;
  equipped_badge_code: string | null;
  avatar_frame: string | null;
  name_frame: string | null;
};

type FriendProfile = {
  id: string;
  username: string;
  avatar_url: string | null;
  equipped_badge_code: string | null;
  avatar_frame: string | null;
  name_frame: string | null;
  badge_info?: { name: string; icon: string };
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
      const { data: profiles } = await supabase
        .from("sg_profiles")
        .select("id, username, avatar_url, equipped_badge_code, avatar_frame, name_frame")
        .in("id", friendIds);
      
      if (profiles) {
        const badgeCodes = profiles.map(p => p.equipped_badge_code).filter(Boolean);
        let badgesData: any[] = [];
        if (badgeCodes.length > 0) {
          const { data: badges } = await supabase.from("sg_badges").select("code, name, icon").in("code", badgeCodes);
          if (badges) badgesData = badges;
        }

        const formatted: FriendProfile[] = profiles.map(p => ({
          ...p,
          badge_info: badgesData.find(b => b.code === p.equipped_badge_code)
        }));
        setMyFriends(formatted);
      }
    } else {
      setMyFriends([]);
    }
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setSearchResult(null);
    setMessage("");
    setRequestStatus("none");

    const { data, error } = await supabase
      .from("sg_profiles")
      .select("id, username, public_id, avatar_url, equipped_badge_code, avatar_frame, name_frame")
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

    await supabase.from("sg_friend_requests").delete().eq("sender_id", userId).eq("receiver_id", searchResult.id);

    const { error } = await supabase.from("sg_friend_requests").insert({
      sender_id: userId,
      receiver_id: searchResult.id,
      status: "pending"
    });

    if (error) {
      setMessage("Error al enviar solicitud.");
    } else {
      setMessage("¡Solicitud enviada con éxito!");
      setRequestStatus("sent");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  if (!ready) return <SkeletonLoader />;

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(35,95,180,0.16), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(74,160,255,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      
      <div style={{ maxWidth: 650, margin: "0 auto" }}>
        
        <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 11, padding: "12px 22px", borderRadius: 30, background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#ffffff", textDecoration: "none", fontWeight: 900, fontSize: 15, border: "2px solid rgba(255,255,255,0.8)", marginBottom: 30 }}>
          <span style={{ fontSize: 22 }}>←</span> Volver al inicio
        </Link>

        <header style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, color: isDark ? "#E8EEF8" : "#092b68" }}>Comunidad</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, margin: "6px 0 0" }}>Busca amigos o comparte tu código.</p>
        </header>

        <form onSubmit={handleSearch} style={{ display: "flex", gap: 10, marginBottom: 25 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", background: isDark ? "rgba(25,35,51,0.8)" : "#ffffff", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", borderRadius: 16, padding: "0 15px" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#8BB8FF" : "#168aff"} strokeWidth="2.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" placeholder="Buscar por ID" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value.toUpperCase())} style={{ width: "100%", height: 52, border: "none", background: "transparent", color: isDark ? "#fff" : "#102d5c", fontSize: 14, fontWeight: 700, outline: "none", paddingLeft: 10 }} />
          </div>
          <button type="submit" disabled={searching} style={{ padding: "0 24px", borderRadius: 16, border: "none", background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", fontWeight: 900, fontSize: 14, cursor: "pointer" }}>
            {searching ? "..." : "BUSCAR"}
          </button>
        </form>

        {message && <div style={{ padding: 15, background: isDark ? "#331C1F" : "#FEF2F2", color: isDark ? "#FF8F9A" : "#DC2626", borderRadius: 14, fontSize: 13, fontWeight: 600, marginBottom: 20 }}>{message}</div>}

        {searchResult && (
          <div style={{ background: isDark ? "#192333" : "#ffffff", borderRadius: 25, padding: 24, marginBottom: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 900, margin: "0 0 15px 0" }}>Resultado de búsqueda</h3>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "15px", background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderRadius: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
                
                <AvatarFrame level={searchResult.avatar_frame as any}>
                  <div style={{ width: 45, height: 45, background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 18 }}>
                    {searchResult.avatar_url ? <img src={searchResult.avatar_url} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : searchResult.username?.charAt(0).toUpperCase()}
                  </div>
                </AvatarFrame>

                <div>
                  <NameFrame level={searchResult.name_frame as any}>{searchResult.username}</NameFrame>
                  {searchResult.equipped_badge_code && (
                     <span style={{ display: "block", fontSize: 11, color: "#D97706", fontWeight: 700, marginTop: 5 }}>Insignia equipada</span>
                  )}
                </div>
              </div>
              
              {requestStatus === "none" && (
                <button onClick={sendFriendRequest} style={{ padding: "10px 16px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #10B981, #047857)", color: "#fff", fontSize: 12, fontWeight: 900, cursor: "pointer" }}>AÑADIR</button>
              )}
              {requestStatus === "sent" && <span style={{ fontSize: 12, fontWeight: 700, color: "#F59E0B" }}>Pendiente</span>}
              {requestStatus === "received" && <span style={{ fontSize: 12, fontWeight: 700, color: "#10B981" }}>Te envió sol.</span>}
              {requestStatus === "friends" && <span style={{ fontSize: 12, fontWeight: 700, color: "#168aff" }}>Amigos</span>}
            </div>
          </div>
        )}

        <div style={{ background: isDark ? "#192333" : "#ffffff", borderRadius: 25, padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, margin: "0 0 15px 0" }}>Mis Amigos</h3>
          
          {myFriends.length === 0 ? (
            <div style={{ padding: "30px 20px", textAlign: "center" }}>
              <p style={{ color: isDark ? "#A9B8CC" : "#64748b", fontSize: 13 }}>Aún no tienes amigos.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {myFriends.map(friend => (
                <div key={friend.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 15px", background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderRadius: 16 }}>
                  
                  {/* AVATAR MAS GRANDE PARA QUE EL MARCO NO SE CORTE */}
                  <div style={{ width: 60, height: 60, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <AvatarFrame level={friend.avatar_frame as any}>
                      <div style={{ width: 46, height: 46, background: "linear-gradient(135deg, #168aff, #0751d8)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 18 }}>
                        {friend.avatar_url ? <img src={friend.avatar_url} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : friend.username?.charAt(0).toUpperCase()}
                      </div>
                    </AvatarFrame>
                  </div>

                  <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                    {/* NOMBRE ESCALADO PARA QUE ENCAJE SIN ROMPERSE */}
                    <div style={{ transform: "scale(0.85)", transformOrigin: "left center" }}>
                      <NameFrame level={friend.name_frame as any}>{friend.username}</NameFrame>
                    </div>
                    {friend.badge_info && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, color: "#D97706", fontWeight: 700 }}>
                        {friend.badge_info.icon} {friend.badge_info.name}
                      </span>
                    )}
                  </div>

                  <Link href={`/users/${friend.id}`} style={{ color: "#168aff", fontWeight: 900, fontSize: 12, textDecoration: "none", flexShrink: 0 }}>Ver perfil →</Link>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
    }
