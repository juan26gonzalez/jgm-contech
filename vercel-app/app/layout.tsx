import type { Metadata, Viewport } from "next";
import { AppPreferencesProvider } from "../lib/i18n";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#0B1F3A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "JGM ConTech | Gerencia BIM 5D",
  description:
    "JGM ConTech — Dirección técnica y financiera de obra civil en tiempo real. Plataforma ejecutiva BIM 3D/4D/5D (ISO 19650, OpenBIM IFC, MS Project 4D, Earned Value Management & Supabase Cloud).",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon.svg?v=3", type: "image/svg+xml" },
      { url: "/favicon.png?v=3", sizes: "64x64", type: "image/png" },
      { url: "/icon-192.png?v=3", sizes: "192x192", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.png?v=3", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png?v=3", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "JGM BIM 5D",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="font-sans bg-slate-50 text-slate-900 min-h-screen antialiased">
        <AppPreferencesProvider>{children}</AppPreferencesProvider>
      </body>
    </html>
  );
}
