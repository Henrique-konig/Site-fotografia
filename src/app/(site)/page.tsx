import Image from "next/image";
import Link from "next/link";
import { CardTorneio } from "@/components/CardTorneio";
import { Galeria } from "@/components/Galeria";
import { getCategorias, getConfiguracao, getDestaques, getUltimosTorneios } from "@/lib/conteudo";
import { linkWhatsApp } from "@/lib/whatsapp";

export default async function Inicio() {
  const [site, categorias, torneios, destaques] = await Promise.all([
    getConfiguracao(),
    getCategorias(),
    getUltimosTorneios(3),
    getDestaques(6),
  ]);

  return (
    <>
      <section className="relative isolate flex min-h-[70svh] items-end overflow-hidden bg-tinta text-papel">
        {site.heroUrl && (
          <Image
            src={site.heroUrl}
            alt={site.heroAlt}
            fill
            preload
            sizes="100vw"
            className="-z-10 object-cover"
          />
        )}
        {/* Gradiente garante contraste do texto sobre qualquer foto */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-tinta via-tinta/50 to-transparent" />
        <div className="mx-auto w-full max-w-6xl px-4 pt-32 pb-12 md:px-8 md:pb-16">
          <h1 className="max-w-3xl text-3xl">Seu jogo, registrado.</h1>
          <p className="mt-4 max-w-xl text-lg text-papel/90">
            Fotos de torneios de futebol e ensaios sob encomenda em {site.cidade}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/orcamento" className="btn btn-principal">Pedir orçamento</Link>
            <Link href="/torneios" className="btn border-2 border-papel hover:bg-papel hover:text-tinta">
              Achar meu torneio
            </Link>
          </div>
        </div>
      </section>

      {categorias.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 md:px-8" aria-labelledby="servicos">
          <h2 id="servicos" className="text-2xl">O que eu fotografo</h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {categorias.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/portfolio?categoria=${c.slug}`}
                  className="titulo flex min-h-24 items-end rounded-lg border-2 border-linha p-4 text-lg transition-colors hover:border-tinta"
                >
                  {c.nome}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8" aria-labelledby="ultimos">
        <div className="flex items-end justify-between gap-4">
          <h2 id="ultimos" className="text-2xl">Últimos torneios</h2>
          <Link href="/torneios" className="flex min-h-11 items-center font-semibold text-destaque hover:underline">
            Ver todos →
          </Link>
        </div>
        {torneios.length ? (
          <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {torneios.map((t) => (
              <li key={t.id}><CardTorneio t={t} /></li>
            ))}
          </ul>
        ) : (
          <p className="mt-8 text-cinza">Nenhum torneio publicado ainda.</p>
        )}
      </section>

      {destaques.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 md:px-8" aria-labelledby="destaques">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 id="destaques" className="text-2xl">Destaques</h2>
            <Link href="/portfolio" className="flex min-h-11 items-center font-semibold text-destaque hover:underline">
              Portfólio →
            </Link>
          </div>
          <Galeria fotos={destaques} />
        </section>
      )}

      <section className="bg-tinta text-papel">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 md:flex-row md:items-center md:justify-between md:px-8">
          <h2 className="text-2xl">Tem jogo, festa ou ensaio chegando?</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/orcamento" className="btn btn-principal">Pedir orçamento</Link>
            <a href={linkWhatsApp(site.whatsapp, "Olá! Vim pelo site.")} className="btn border-2 border-papel hover:bg-papel hover:text-tinta" rel="noopener">
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
