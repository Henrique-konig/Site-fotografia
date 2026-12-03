import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { FormOrcamento } from "@/components/FormOrcamento";
import { getCategorias, getConfiguracao } from "@/lib/conteudo";

export const metadata: Metadata = {
  title: "Pedir orçamento",
  description: "Peça um orçamento pelo WhatsApp em menos de um minuto.",
  alternates: { canonical: "/orcamento" },
};

export default async function Orcamento() {
  const [site, categorias] = await Promise.all([getConfiguracao(), getCategorias()]);
  // Sem categorias cadastradas no /admin, usa uma lista padrão para o formulário não ficar vazio.
  const base = categorias.length ? categorias.map((c) => c.nome) : ["Ensaio", "Evento", "Retrato", "Esportes", "Aniversário"];
  const tipos = [...base, "Outro"];
  return (
    <>
      <CabecalhoPagina rotulo="Orçamento" titulo={<>Vamos <em className="font-serif font-normal text-violeta">conversar?</em></>}>
        Preencha o básico. A conversa continua no WhatsApp.
      </CabecalhoPagina>
      <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
        <div className="rounded-3xl border border-white/10 bg-carvao p-6 md:p-10">
          <FormOrcamento whatsapp={site.whatsapp} tipos={tipos} />
        </div>
      </div>
    </>
  );
}
