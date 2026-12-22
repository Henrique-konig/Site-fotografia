import { Cabecalho } from "@/components/Cabecalho";
import { Rodape } from "@/components/Rodape";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { Efeitos } from "@/components/Efeitos";
import { JsonLd } from "@/components/JsonLd";
import { getConfiguracao } from "@/lib/conteudo";
import { SITE_URL } from "@/lib/url";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const site = await getConfiguracao();
  // Negócio local (schema.org). Sem endereço físico: atende na região informada.
  const negocio = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.nome,
    description: "Fotografia profissional: ensaios, eventos, retratos e coberturas esportivas.",
    url: SITE_URL,
    logo: `${SITE_URL}/logo-512.png`,
    areaServed: site.cidade,
    image: site.heroUrl || `${SITE_URL}/logo-512.png`,
    ...(site.whatsapp && { telephone: `+${site.whatsapp}` }),
    ...(site.instagram && { sameAs: [`https://instagram.com/${site.instagram}`] }),
  };
  return (
    <>
      <JsonLd dados={negocio} />
      <Efeitos />
      <Cabecalho nome={site.nome} />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Rodape nome={site.nome} instagram={site.instagram} />
      <BotaoWhatsApp numero={site.whatsapp} />
    </>
  );
}
