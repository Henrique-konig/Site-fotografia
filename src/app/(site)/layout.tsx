import { Cabecalho } from "@/components/Cabecalho";
import { Rodape } from "@/components/Rodape";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { SITE_PADRAO } from "@/lib/site";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  const site = SITE_PADRAO;
  return (
    <>
      <Cabecalho nome={site.nome} />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Rodape nome={site.nome} instagram={site.instagram} />
      <BotaoWhatsApp numero={site.whatsapp} />
    </>
  );
}
