import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Escritor de novelas — Narratólogo + Manual de estilo v1.9",
  description:
    "Estudio de creación de novelas impulsado por el agente Narratólogo (McKee, Egri, Todorov, Genette, Propp, Barthes, Vogler, Truby) y el Manual de estilo de Moris Polanco (v1.9 · La escritura que conmueve).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="min-h-screen bg-pergamino font-sans text-tinta antialiased">
        {children}
      </body>
    </html>
  );
}
