
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type WalletType = "main" | "trading" | "automatic";

type Wallet = {
  wallet_type: WalletType;
  balance: number | string;
};

const walletNames: Record<WalletType, string> = {
  main: "Billetera principal",
  trading: "Billetera trading",
  automatic: "Inversión automática",
};

const walletIcons: Record<WalletType, string> = {
  main: "💎",
  trading: "📈",
  automatic: "🤖",
};

function formatSC(value: number) {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(value);
}

export default function WalletsPage() {
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [fromWallet, setFromWallet] = useState<WalletType>("main");
  const [toWallet, setToWallet] = useState<WalletType>("trading");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [transferring, setTransferring] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadWallets = useCallback(async (id: string) => {
    const { data, error } = await supabase
      .from("sg_wallets")
      .select("wallet_type, balance")
      .eq("user_id", id);

    if (error) {
      setError("No se pudieron cargar las billeteras.");
      return;
    }

    setWallets((data || []) as Wallet[]);
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error || !data.session?.user) {
        router.replace("/login");
        return;
      }

      const id = data.session.user.id;
      setUserId(id);
      await loadWallets(id);

      if (active) setLoading(false);
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, loadWallets]);

  const getBalance = (type: WalletType) => {
    const wallet = wallets.find((item) => item.wallet_type === type);
    return Number(wallet?.balance || 0);
  };

  const handleTransfer = async () => {
    setError("");
    setSuccess("");

    const numericAmount = Number(amount);

    if (!userId) {
      setError("Debes iniciar sesión.");
      return;
    }

    if (fromWallet === toWallet) {
      setError("Selecciona dos billeteras diferentes.");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Introduce una cantidad válida.");
      return;
    }

    if (numericAmount > getBalance(fromWallet)) {
      setError("No tienes suficiente saldo en la billetera de origen.");
      return;
    }

    setTransferring(true);

    const { data, error: transferError } = await supabase.rpc(
      "sg_transfer_wallet",
      {
        p_from_wallet: fromWallet,
        p_to_wallet: toWallet,
        p_amount: numericAmount,
      }
    );

    setTransferring(false);

    if (transferError || data?.error) {
      setError(
        data?.error || transferError?.message || "No se pudo completar la transferencia."
      );
      return;
    }

    setAmount("");
    setSuccess("Transferencia realizada correctamente.");
    await loadWallets(userId);
  };

  if (loading) {
    return (
      <main className="wallet-loading">
        <div className="wallet-spinner" />
        <p>CARGANDO BILLETERAS...</p>
      </main>
    );
  }

  return (
    <main className="wallet-page">
      <div className="wallet-container">
        <header className="wallet-header">
          <Link href="/dashboard" className="wallet-back">
            ← Volver
          </Link>

          <div>
            <span className="wallet-eyebrow">SG INVEST</span>
            <h1>Mis billeteras</h1>
            <p>Administra tus saldos de demostración.</p>
          </div>
        </header>

        <section className="wallet-grid">
          {(["main", "trading", "automatic"] as WalletType[]).map((type) => (
            <article className="wallet-card" key={type}>
              <div className="wallet-card-top">
                <span className="wallet-icon">{walletIcons[type]}</span>
                <span className="wallet-status">ACTIVA</span>
              </div>

              <h2>{walletNames[type]}</h2>

              <strong>{formatSC(getBalance(type))} SC</strong>

              <span className="wallet-card-caption">
                Saldo ficticio de demostración
              </span>
            </article>
          ))}
        </section>

        <section className="transfer-card">
          <div className="transfer-heading">
            <span>↔</span>
            <div>
              <h2>Transferir SC</h2>
              <p>Mueve saldo entre tus propias billeteras.</p>
            </div>
          </div>

          <div className="transfer-field">
            <label htmlFor="fromWallet">Desde</label>
            <select
              id="fromWallet"
              value={fromWallet}
              onChange={(event) =>
                setFromWallet(event.target.value as WalletType)
              }
            >
              {(["main", "trading", "automatic"] as WalletType[]).map(
                (type) => (
                  <option value={type} key={type}>
                    {walletNames[type]} — {formatSC(getBalance(type))} SC
                  </option>
                )
              )}
            </select>
          </div>

          <div className="transfer-field">
            <label htmlFor="toWallet">Hacia</label>
            <select
              id="toWallet"
              value={toWallet}
              onChange={(event) =>
                setToWallet(event.target.value as WalletType)
              }
            >
              {(["main", "trading", "automatic"] as WalletType[]).map(
                (type) => (
                  <option value={type} key={type}>
                    {walletNames[type]}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="transfer-field">
            <label htmlFor="amount">Cantidad de SC</label>
            <input
              id="amount"
              type="number"
              min="0"
              step="0.000001"
              placeholder="Ejemplo: 10"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <span className="available-balance">
              Disponible: {formatSC(getBalance(fromWallet))} SC
            </span>
          </div>

          <div className="transfer-preview">
            <span>Saldo restante estimado</span>
            <strong>
              {formatSC(
                Math.max(0, getBalance(fromWallet) - (Number(amount) || 0))
              )}{" "}
              SC
            </strong>
          </div>

          {error && <div className="wallet-message error">{error}</div>}
          {success && (
            <div className="wallet-message success">{success}</div>
          )}

          <button
            className="transfer-button"
            onClick={handleTransfer}
            disabled={transferring}
          >
            {transferring ? "PROCESANDO..." : "CONFIRMAR TRANSFERENCIA"}
          </button>

          <p className="wallet-disclaimer">
            Las transferencias solo mueven créditos ficticios dentro de esta
            demostración. No representan dinero real.
          </p>
        </section>
      </div>

      <style jsx>{`
        .wallet-page {
          min-height: 100vh;
          padding: 30px 18px 60px;
          color: #f8fafc;
          background:
            radial-gradient(ellipse at 10% 0%, #163d70 0%, transparent 42%),
            radial-gradient(ellipse at 100% 50%, #102d52 0%, transparent 38%),
            #07111f;
        }

        .wallet-container {
          width: 100%;
          max-width: 900px;
          margin: 0 auto;
        }

        .wallet-header {
          margin-bottom: 28px;
        }

        .wallet-back {
          display: inline-block;
          margin-bottom: 24px;
          color: #9cc9ff;
          text-decoration: none;
          font-weight: 700;
        }

        .wallet-eyebrow {
          color: #60a5fa;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .wallet-header h1 {
          margin: 8px 0;
          font-size: clamp(30px, 6vw, 42px);
          font-weight: 900;
        }

        .wallet-header p,
        .transfer-heading p {
          color: #94a3b8;
          margin: 0;
        }

        .wallet-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .wallet-card,
        .transfer-card {
          border: 1px solid #294563;
          border-radius: 22px;
          background: linear-gradient(145deg, #142a43, #0d1b2d);
          box-shadow: 0 18px 45px #0003;
        }

        .wallet-card {
          padding: 20px;
          min-width: 0;
        }

        .wallet-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .wallet-icon {
          font-size: 27px;
        }

        .wallet-status {
          color: #86efac;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .wallet-card h2 {
          margin: 17px 0 10px;
          font-size: 14px;
          color: #cbd5e1;
        }

        .wallet-card strong {
          display: block;
          overflow-wrap: anywhere;
          color: #fff;
          font-size: clamp(19px, 3vw, 25px);
          font-weight: 900;
        }

        .wallet-card-caption {
          display: block;
          margin-top: 9px;
          color: #8195aa;
          font-size: 10px;
        }

        .transfer-card {
          max-width: 580px;
          margin: 25px auto 0;
          padding: 24px;
        }

        .transfer-heading {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 24px;
        }

        .transfer-heading > span {
          display: grid;
          place-items: center;
          width: 45px;
          height: 45px;
          border-radius: 14px;
          color: #bfdbfe;
          background: #1e40af55;
          font-size: 26px;
        }

        .transfer-heading h2 {
          margin: 0 0 5px;
          font-size: 21px;
        }

        .transfer-heading p {
          font-size: 12px;
        }

        .transfer-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-bottom: 18px;
        }

        .transfer-field label {
          color: #dbeafe;
          font-size: 13px;
          font-weight: 800;
        }

        .transfer-field select,
        .transfer-field input {
          width: 100%;
          min-height: 49px;
          padding: 0 14px;
          border: 1px solid #35516e;
          border-radius: 12px;
          outline: none;
          background: #091729;
          color: #fff;
          font-size: 14px;
        }

        .transfer-field select:focus,
        .transfer-field input:focus {
          border-color: #60a5fa;
        }

        .available-balance {
          color: #94a3b8;
          font-size: 11px;
        }

        .transfer-preview {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 16px;
          margin: 20px 0;
          border-radius: 13px;
          background: #081728;
          color: #a8bad0;
          font-size: 12px;
        }

        .transfer-preview strong {
          color: #93c5fd;
          font-size: 15px;
        }

        .wallet-message {
          padding: 12px;
          border-radius: 10px;
          margin-bottom: 15px;
          font-size: 13px;
        }

        .error {
          color: #fecaca;
          background: #7f1d1d55;
        }

        .success {
          color: #bbf7d0;
          background: #14532d66;
        }

        .transfer-button {
          width: 100%;
          min-height: 52px;
          border: 0;
          border-radius: 13px;
          color: #07111f;
          background: linear-gradient(100deg, #60a5fa, #38bdf8);
          font-weight: 900;
          letter-spacing: 0.5px;
          cursor: pointer;
        }

        .transfer-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .wallet-disclaimer {
          margin: 16px 0 0;
          color: #8195aa;
          font-size: 11px;
          line-height: 1.6;
          text-align: center;
        }

        .wallet-loading {
          min-height: 100vh;
          display: grid;
          place-content: center;
          justify-items: center;
          gap: 14px;
          color: #bfdbfe;
          background: #07111f;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .wallet-spinner {
          width: 35px;
          height: 35px;
          border: 3px solid #294563;
          border-top-color: #60a5fa;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 650px) {
          .wallet-grid {
            grid-template-columns: 1fr;
          }

          .wallet-card {
            padding: 19px;
          }

          .transfer-card {
            padding: 19px;
          }
        }
      `}</style>
    </main>
  );
}
