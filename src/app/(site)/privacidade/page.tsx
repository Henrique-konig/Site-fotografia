import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { getConfiguracao } from "@/lib/conteudo";
import { linkWhatsApp } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Privacidade e uso de imagem",
  alternates: { canonical: "/privacidade" },
};

export default async function Privacidade() {
  const site = await getConfiguracao();
  const pedido = linkWhatsApp(site.whatsapp, "Olá! Quero pedir a remoção de uma foto do site. Link da foto ou do torneio: ");

  const bloco = "rounded-2xl border border-white/10 bg-carvao p-6 md:p-8";
  return (
    <>
      <CabecalhoPagina rotulo="Privacidade" titulo={<>Uso de <em className="font-serif font-normal text-violeta">imagem</em></>} />
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-14 text-lg leading-relaxed md:py-20">
        <section className={bloco}>
          <h2 className="text-xl">Quais fotos aparecem aqui</h2>
          <p className="mt-3 text-bruma">
            Publico amostras de ensaios, eventos e coberturas esportivas para mostrar meu trabalho e ajudar você a achar as suas
            fotos. Fotos em que aparece criança ou adolescente identificável só são publicadas com autorização do
            responsável.
          </p>
        </section>
        <section className={bloco}>
          <h2 className="text-xl">Venda das fotos</h2>
          <p className="mt-3 text-bruma">
            As fotos completas são vendidas numa plataforma externa. Este site não guarda dados de pagamento nem cria contas.
          </p>
        </section>
        <section className={bloco}>
          <h2 className="text-xl">Dados que você informa</h2>
          <p className="mt-3 text-bruma">
            O formulário de orçamento não salva nada neste site: ele só abre o WhatsApp com a mensagem pronta para você enviar.
          </p>
        </section>
        <section className={`${bloco} border-violeta/40`}>
          <h2 className="text-xl">Quero tirar uma foto do site</h2>
          <p className="mt-3 text-bruma">
            Se você (ou seu filho ou filha) aparece numa foto e quer que ela saia do site, me mande o link da página. Retiro
            assim que confirmar o pedido.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={pedido} className="btn btn-principal" rel="noopener">Pedir remoção pelo WhatsApp</a>
            {site.emailRemocao ? (
              <a href={`mailto:${site.emailRemocao}?subject=Remo%C3%A7%C3%A3o%20de%20foto`} className="btn btn-secundario">
                Pedir por e-mail
              </a>
            ) : (
              <span className="inline-flex min-h-11 items-center text-bruma">E-mail [PENDENTE]</span>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
