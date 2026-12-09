
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SG INVEST | Silver Coin",
    template: "%s | SG INVEST"
  },
  description:
    "SG INVEST es un ecosistema digital con herramientas, estadísticas, tareas y Silver Coin (SC).",
  applicationName: "SG INVEST",
  keywords: [
    "SG INVEST",
    "Silver Coin",
    "SC",
    "ecosistema digital"
  ],
  appleWebApp: {
    capable: true,
    title: "SG INVEST",
    statusBarStyle: "default"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1762d5"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
