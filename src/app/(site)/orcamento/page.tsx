import type { Metadata } from "next";
import { FormOrcamento } from "@/components/FormOrcamento";
import { getCategorias, getConfiguracao } from "@/lib/conteudo";

export const metadata: Metadata = {
  title: "Pedir orçamento",
  description: "Peça um orçamento pelo WhatsApp em menos de um minuto.",
  alternates: { canonical: "/orcamento" },
};

export default async function Orcamento() {
  const [site, categorias] = await Promise.all([getConfiguracao(), getCategorias()]);
  const tipos = [...categorias.map((c) => c.nome), "Outro"];
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="text-3xl">Pedir orçamento</h1>
      <p className="mt-3 mb-10 text-lg text-cinza">Preencha o básico. A conversa continua no WhatsApp.</p>
      <FormOrcamento whatsapp={site.whatsapp} tipos={tipos} />
    </div>
  );
}
