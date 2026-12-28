import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TM S.A. | Toyota Misiones — Showroom Interactivo Hilux 2027",
  description:
    "Concesionario Oficial Toyota en Posadas y Eldorado, Misiones. Explorá la nueva Toyota Hilux 2027 en 3D interactivo, elegí tu pintura oficial y cotizá por WhatsApp.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0C0E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="font-[family-name:var(--font-inter)] bg-[#0B0C0E] text-[#F5F6F8] antialiased">
        {children}
      </body>
    </html>
  );
}
