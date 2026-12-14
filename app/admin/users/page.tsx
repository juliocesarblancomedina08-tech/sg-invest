"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { useTheme } from "../../theme-provider";
import SkeletonLoader from "../../components/SkeletonLoader";

const ADMIN_EMAILS = ["haksdelfree156@gmail.com", "juliocesarblancomedina08@gmail.com"];

type UserProfile = {
  id: string;
  username: string;
  email: string;
  public_id: string;
  avatar_url: string | null;
};

export default function AdminUsersPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  
  // Estados para el modal
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  
  // Estados para modificar saldo
  const [actionAmount, setActionAmount] = useState("");
  const [actionWallet, setActionWallet] = useState("main");
  const [actionReason, setActionReason] = useState("Ajuste de Admin");
  const [actionType, setActionType] = useState<"add" | "deduct">("add"); // NUEVO
  const [processingAction, setProcessingAction] = useState(false);

  useEffect(() => {
    async function fetchUsers() {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user || !user.email || !ADMIN_EMAILS.includes(user.email.toLowerCase())) {
        router.replace("/dashboard");
        return;
      }

      const { data, error } = await supabase.rpc("admin_get_all_users");
      
      if (error) {
        console.error("Error cargando usuarios:", error);
        setErrorMsg(`Error de Supabase: ${error.message}`);
      } else if (data) {
        setUsers(data);
        setErrorMsg("");
      }
      
      setLoading(false);
    }
    fetchUsers();
  }, [router]);

  const openUserDetails = async (user: UserProfile) => {
    setSelectedUser(user);
    setLoadingDetails(true);
    setUserDetails(null);
    setActionAmount("");
    setActionType("add");

    const { data, error } = await supabase.rpc("admin_get_user_details", { p_user_id: user.id });
    
    if (error) {
      alert(`Error al cargar detalles: ${error.message}`);
    } else if (data) {
      setUserDetails(data);
    }
    setLoadingDetails(false);
  };

  const handleModifyBalance = async () => {
    if (!selectedUser) return;
    
    const cleanAmount = Math.abs(Number(actionAmount));
    if (!actionAmount || isNaN(cleanAmount) || cleanAmount <= 0) {
      alert("Introduce una cantidad válida mayor a 0.");
      return;
    }

    setProcessingAction(true);

    // Si es descontar, lo enviamos en negativo a la función SQL
    const finalAmount = actionType === "add" ? cleanAmount : -cleanAmount;
    
    const { data, error } = await supabase.rpc("admin_modify_balance", {
      p_user_id: selectedUser.id,
      p_wallet_type: actionWallet,
      p_amount: finalAmount,
      p_reason: actionReason || "Ajuste manual del administrador"
    });

    if (!error && data?.success) {
      alert(`Saldo ${actionType === "add" ? "agregado" : "descontado"} con éxito.`);
      openUserDetails(selectedUser);
    } else {
      alert(`Error al modificar el saldo: ${error?.message || "Desconocido"}`);
    }
    setProcessingAction(false);
  };

  const filteredUsers = users.filter(u => 
    u.username?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.public_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <SkeletonLoader />;

  return (
    <main style={{ minHeight: "100vh", padding: "25px 18px 40px", background: isDark ? "radial-gradient(ellipse at 80% 0%, rgba(200,50,50,0.15), transparent 40%), linear-gradient(145deg, #101722, #151F2D)" : "radial-gradient(ellipse at 80% 0%, rgba(255,150,150,0.3), transparent 40%), linear-gradient(145deg, #eaf5ff, #dcecff)", color: isDark ? "#E8EEF8" : "#102d5c", fontFamily: "Arial, sans-serif" }}>
      
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
          <Link href="/admin" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 20, background: isDark ? "rgba(32,45,64,0.8)" : "rgba(255,255,255,0.8)", border: isDark ? "1px solid #394A62" : "1px solid #9AC2FF", color: isDark ? "#E8EEF8" : "#0751d8", textDecoration: "none", fontWeight: 700, fontSize: 13 }}>
            <span style={{ fontSize: 18 }}>←</span> Volver al Panel
          </Link>
        </div>

        <header style={{ marginBottom: 30 }}>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 900, letterSpacing: -1 }}>Gestión de Usuarios</h1>
          <p style={{ color: isDark ? "#A9B8CC" : "#526d94", fontSize: 14, marginTop: 8 }}>Busca, administra saldos y revisa movimientos.</p>
        </header>

        {errorMsg && (
          <div style={{ padding: 15, background: "rgba(239, 68, 68, 0.1)", border: "1px solid #EF4444", borderRadius: 15, color: "#EF4444", fontWeight: 700, marginBottom: 20 }}>
            {errorMsg}
          </div>
        )}

        <div style={{ marginBottom: 25 }}>
          <input 
            type="text" 
            placeholder="Buscar por nombre, correo o ID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: "100%", padding: 16, borderRadius: 16, border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1", background: isDark ? "#111B29" : "#F8FAFC", color: isDark ? "#fff" : "#102d5c", outline: "none", fontSize: 15, fontWeight: 600 }}
          />
        </div>

        {filteredUsers.length === 0 && !errorMsg && (
          <p style={{ textAlign: "center", color: isDark ? "#A9B8CC" : "#64748b", marginTop: 30 }}>No se encontraron usuarios o la lista está vacía.</p>
        )}

        <div style={{ display: "grid", gap: 10 }}>
          {filteredUsers.map((u) => (
            <div 
              key={u.id} 
              onClick={() => openUserDetails(u)}
              style={{ display: "flex", alignItems: "center", gap: 15, padding: 18, background: isDark ? "#192333" : "#ffffff", borderRadius: 20, border: isDark ? "1px solid #303D50" : "1px solid #E2E8F0", cursor: "pointer" }}
            >
              <div style={{ width: 50, height: 50, borderRadius: "50%", background: "linear-gradient(135deg, #3B82F6, #1D4ED8)", color: "#fff", display: "grid", placeItems: "center", fontSize: 20, fontWeight: 900, overflow: "hidden" }}>
                {u.avatar_url ? <img src={u.avatar_url} alt="A" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : u.username?.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: 0, fontSize: 16, fontWeight: 900 }}>{u.username}</h4>
                <span style={{ fontSize: 12, color: isDark ? "#A9B8CC" : "#64748b" }}>{u.email}</span>
              </div>
              <div style={{ background: isDark ? "rgba(255,255,255,0.1)" : "#F1F5F9", padding: "6px 12px", borderRadius: 10, fontSize: 12, fontWeight: 800 }}>
                {u.public_id}
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* MODAL DE GESTIÓN DE USUARIO */}
      {selectedUser && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(5px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div style={{ background: isDark ? "#192333" : "#ffffff", borderRadius: 30, width: "100%", maxWidth: 600, maxHeight: "90vh", overflowY: "auto", padding: 30, position: "relative" }}>
            
            <button onClick={() => setSelectedUser(null)} style={{ position: "absolute", top: 20, right: 20, background: isDark ? "rgba(255,255,255,0.1)" : "#F1F5F9", border: "none", width: 36, height: 36, borderRadius: "50%", color: isDark ? "#fff" : "#333", fontSize: 20, cursor: "pointer" }}>✕</button>

            <h2 style={{ margin: "0 0 20px 0", fontSize: 24, fontWeight: 900 }}>Gestionar: {selectedUser.username}</h2>
            
            {loadingDetails ? (
              <p style={{ textAlign: "center", padding: 40 }}>Cargando datos del usuario...</p>
            ) : userDetails && (
              <>
                <h3 style={{ fontSize: 14, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 10 }}>SALDOS ACTUALES</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 25 }}>
                  {userDetails.wallets?.map((w: any) => (
                    <div key={w.wallet_type} style={{ background: isDark ? "#111B29" : "#F8FAFC", padding: 15, borderRadius: 15, border: isDark ? "1px solid #39485E" : "1px solid #E2E8F0" }}>
                      <span style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", color: isDark ? "#A9B8CC" : "#64748b" }}>{w.wallet_type}</span>
                      <div style={{ fontSize: 20, fontWeight: 900, color: "#10B981" }}>{Number(w.balance).toFixed(2)} SC</div>
                    </div>
                  ))}
                </div>

                <h3 style={{ fontSize: 14, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 10 }}>MODIFICAR SALDO</h3>
                <div style={{ background: isDark ? "#111B29" : "#F8FAFC", padding: 20, borderRadius: 20, border: isDark ? "1px solid #39485E" : "1px solid #E2E8F0", marginBottom: 25 }}>
                  <div style={{ display: "grid", gap: 15 }}>
                    
                    {/* NUEVO SELECTOR: AGREGAR O DESCONTAR */}
                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Tipo de operación</label>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <button
                          type="button"
                          onClick={() => setActionType("add")}
                          style={{
                            padding: "12px",
                            borderRadius: 12,
                            border: actionType === "add" ? "2px solid #10B981" : (isDark ? "1px solid #39485E" : "1px solid #CBD5E1"),
                            background: actionType === "add" ? "rgba(16, 185, 129, 0.15)" : "transparent",
                            color: actionType === "add" ? "#10B981" : (isDark ? "#A9B8CC" : "#64748b"),
                            fontWeight: 900,
                            fontSize: 13,
                            cursor: "pointer"
                          }}
                        >
                          ＋ Agregar crédito
                        </button>
                        <button
                          type="button"
                          onClick={() => setActionType("deduct")}
                          style={{
                            padding: "12px",
                            borderRadius: 12,
                            border: actionType === "deduct" ? "2px solid #EF4444" : (isDark ? "1px solid #39485E" : "1px solid #CBD5E1"),
                            background: actionType === "deduct" ? "rgba(239, 68, 68, 0.15)" : "transparent",
                            color: actionType === "deduct" ? "#EF4444" : (isDark ? "#A9B8CC" : "#64748b"),
                            fontWeight: 900,
                            fontSize: 13,
                            cursor: "pointer"
                          }}
                        >
                          － Descontar crédito
                        </button>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 5 }}>Billetera</label>
                      <select value={actionWallet} onChange={(e) => setActionWallet(e.target.value)} style={{ width: "100%", padding: 12, borderRadius: 10, border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1", background: isDark ? "#192333" : "#fff", color: isDark ? "#fff" : "#102d5c", fontWeight: 700 }}>
                        <option value="main">Billetera Principal</option>
                        <option value="trading">Billetera Trading</option>
                        <option value="automatic">Inversión Automática</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 5 }}>Cantidad (Solo números positivos)</label>
                      <input 
                        type="number" 
                        min="0"
                        step="any"
                        placeholder="Ej: 50" 
                        value={actionAmount} 
                        onChange={(e) => setActionAmount(e.target.value)} 
                        style={{ width: "100%", padding: 12, borderRadius: 10, border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1", background: isDark ? "#192333" : "#fff", color: isDark ? "#fff" : "#102d5c", fontWeight: 700 }} 
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 5 }}>Motivo</label>
                      <input type="text" value={actionReason} onChange={(e) => setActionReason(e.target.value)} style={{ width: "100%", padding: 12, borderRadius: 10, border: isDark ? "1px solid #39485E" : "1px solid #CBD5E1", background: isDark ? "#192333" : "#fff", color: isDark ? "#fff" : "#102d5c", fontWeight: 700 }} />
                    </div>

                    <button 
                      onClick={handleModifyBalance} 
                      disabled={processingAction} 
                      style={{ 
                        width: "100%", 
                        padding: 15, 
                        borderRadius: 12, 
                        border: "none", 
                        background: actionType === "add" ? "linear-gradient(135deg, #10B981, #047857)" : "linear-gradient(135deg, #EF4444, #991B1B)", 
                        color: "#fff", 
                        fontWeight: 900, 
                        fontSize: 15, 
                        cursor: processingAction ? "not-allowed" : "pointer" 
                      }}
                    >
                      {processingAction ? "Procesando..." : actionType === "add" ? "Aplicar: Agregar Crédito" : "Aplicar: Descontar Crédito"}
                    </button>
                  </div>
                </div>

                <h3 style={{ fontSize: 14, fontWeight: 900, color: isDark ? "#A9B8CC" : "#64748b", marginBottom: 10 }}>ÚLTIMOS MOVIMIENTOS</h3>
                <div style={{ display: "grid", gap: 8 }}>
                  {userDetails.transactions?.length === 0 ? (
                    <p style={{ fontSize: 13, color: isDark ? "#A9B8CC" : "#64748b" }}>No hay movimientos registrados.</p>
                  ) : (
                    userDetails.transactions?.map((t: any) => (
                      <div key={t.id} style={{ display: "flex", justifyContent: "space-between", padding: 12, background: isDark ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderRadius: 10 }}>
                        <div>
                          <span style={{ display: "block", fontSize: 13, fontWeight: 700 }}>{t.description}</span>
                          <span style={{ fontSize: 11, color: isDark ? "#A9B8CC" : "#64748b" }}>{new Date(t.created_at).toLocaleString()}</span>
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 900, color: t.amount >= 0 ? "#10B981" : "#EF4444" }}>
                          {t.amount > 0 ? "+" : ""}{Number(t.amount).toFixed(2)} SC
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </main>
  );
    }
