import { Cabecalho } from "@/components/Cabecalho";
import { Rodape } from "@/components/Rodape";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { getConfiguracao } from "@/lib/conteudo";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const site = await getConfiguracao();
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
