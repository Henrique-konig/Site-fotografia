import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif } from "next/font/google";
import { getConfiguracao } from "@/lib/conteudo";
import { SITE_URL } from "@/lib/url";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
});

export const viewport: Viewport = { themeColor: "#050505" };

export async function generateMetadata(): Promise<Metadata> {
  const site = await getConfiguracao();
  const descricao = `Ensaios, eventos, retratos e coberturas esportivas sob encomenda em ${site.cidade}. Veja o portfólio ou peça um orçamento.`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${site.nome} — Fotografia profissional`, template: `%s · ${site.nome}` },
    description: descricao,
    appleWebApp: { capable: true, title: "MatheusFotos", statusBarStyle: "black" },
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: site.nome,
      description: descricao,
      images: site.heroUrl ? [{ url: site.heroUrl, width: site.heroLargura ?? undefined, height: site.heroAltura ?? undefined, alt: site.heroAlt }] : [{ url: "/logo-512.png", width: 512, height: 512, alt: site.nome }],
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${instrument.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
