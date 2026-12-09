
import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        textAlign: "center",
        background:
          "radial-gradient(circle at 20% 20%, #dceaff, transparent 40%), linear-gradient(135deg, #f8fbff, #eaf3ff)",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 430,
          padding: 35,
          borderRadius: 25,
          background: "#ffffff",
          boxShadow: "0 20px 60px rgba(30, 90, 170, 0.12)"
        }}
      >
        <div
          style={{
            width: 75,
            height: 75,
            borderRadius: 23,
            background: "linear-gradient(135deg, #1762d5, #55a5ff)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            fontSize: 36,
            fontWeight: 900,
            margin: "0 auto 22px"
          }}
        >
          S
        </div>

        <div
          style={{
            color: "#1762d5",
            fontSize: 76,
            fontWeight: 900,
            lineHeight: 1
          }}
        >
          404
        </div>

        <h1 style={{ color: "#173d78", fontSize: 25 }}>
          Página no encontrada
        </h1>

        <p style={{ color: "#71819a", lineHeight: 1.7 }}>
          La página que buscas no existe o ha cambiado de dirección.
          Regresa al panel principal de SG INVEST.
        </p>

        <Link
          href="/dashboard"
          style={{
            display: "block",
            marginTop: 25,
            padding: 15,
            borderRadius: 13,
            background: "linear-gradient(135deg, #1762d5, #3989ed)",
            color: "#fff",
            textDecoration: "none",
            fontWeight: 800
          }}
        >
          Volver a SG INVEST
        </Link>

        <p style={{ color: "#9aa8bb", fontSize: 12, marginTop: 25 }}>
          SG INVEST · Silver Coin (SC)
        </p>
      </div>
    </main>
  );
}
