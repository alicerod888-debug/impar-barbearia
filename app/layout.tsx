import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getEnv } from "@/lib/server/db";
import { Providers } from "@/components/Providers";

const siteUrl = getEnv("SITE_URL") ?? "http://localhost:3001";
const title = "Ímpar Barbearia | Barbearia masculina em Itaberaba, BA";
const description = "Corte masculino, degradê, barba e acabamento em Itaberaba, BA. Ímpar Barbearia: avaliação 4,9 no Google. Agende seu horário online.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Ímpar Barbearia" },
  description,
  keywords: ["barbearia em Itaberaba", "barbearia masculina em Itaberaba BA", "corte masculino em Itaberaba", "barba e cabelo em Itaberaba"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "pt_BR", url: "/", siteName: "Ímpar Barbearia", title, description, images: [{ url: "/og.png", width: 1200, height: 630, alt: "Ímpar Barbearia — Itaberaba, BA" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#080808", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Figtree:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">Ir para o conteúdo</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
