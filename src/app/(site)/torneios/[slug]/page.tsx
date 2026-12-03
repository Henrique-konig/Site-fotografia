import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Galeria } from "@/components/Galeria";
import { JsonLd } from "@/components/JsonLd";
import { LinhasDeCampo } from "@/components/LinhasDeCampo";
import { getConfiguracao, getSlugsTorneios, getTorneio } from "@/lib/conteudo";
import { marcar, urlCloudinary } from "@/lib/marca-dagua";
import { formatarReais } from "@/lib/pix";
import { dataExtenso, dataISO } from "@/lib/formato";

export async function generateStaticParams() {
  const slugs = await getSlugsTorneios();
  // Cache Components exige ao menos um parâmetro; com banco vazio, usa um que dá 404.
  return slugs.length ? slugs.map(({ slug }) => ({ slug })) : [{ slug: "sem-torneios" }];
}

export async function generateMetadata({ params }: PageProps<"/torneios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [t, site] = await Promise.all([getTorneio(slug), getConfiguracao()]);
  if (!t) return { title: "Torneio não encontrado" };
  const descricao = `Fotos: ${t.nome} — ${t.cidade}, ${dataExtenso(t.data)}.`;
  return {
    title: t.nome,
    description: descricao,
    alternates: { canonical: `/torneios/${t.slug}` },
    openGraph: { title: t.nome, description: descricao, images: t.capaUrl ? [urlCloudinary(marcar(t.capaUrl, site.nome), 1200)] : undefined },
  };
}

export default function PaginaTorneio({ params }: PageProps<"/torneios/[slug]">) {
  // params dentro de Suspense: torneios novos (fora do build) renderizam sem bloquear a página.
  return (
    <Suspense fallback={<div className="h-[60svh] animate-pulse bg-carvao" aria-hidden="true" />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: PageProps<"/torneios/[slug]">["params"] }) {
  const { slug } = await params;
  const [t, site] = await Promise.all([getTorneio(slug), getConfiguracao()]);
  if (!t) notFound();

  // Venda por Pix só liga com tudo configurado (chave, preço, WhatsApp) e marcada no torneio.
  const vendaAtiva = t.vendaPix && !!site.pixChave && site.precoFotoCentavos > 0 && !!site.whatsapp && t.fotos.length > 0;
  const venda = vendaAtiva
    ? { precoCentavos: site.precoFotoCentavos, pix: { chave: site.pixChave, nome: site.pixNome, cidade: site.pixCidade }, whatsapp: site.whatsapp, torneio: t.nome }
    : undefined;

  const evento = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: t.nome,
    startDate: dataISO(t.data),
    location: { "@type": "Place", name: t.local ?? t.cidade, address: t.cidade },
    ...(t.capaUrl && { image: urlCloudinary(marcar(t.capaUrl, site.nome), 1200) }),
  };
  return (
    <article>
      <JsonLd dados={evento} />
      <header className="relative isolate overflow-hidden">
        {t.capaUrl ? (
          <Image src={marcar(t.capaUrl, site.nome)} alt="" fill preload sizes="100vw" className="-z-10 object-cover" />
        ) : (
          <>
            <div className="absolute inset-0 -z-10 bg-gradient-to-br from-ameixa to-noite" />
            <LinhasDeCampo className="absolute inset-0 -z-10 size-full text-white/[0.08]" />
          </>
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-noite via-noite/60 to-noite/20" />
        <div className="mx-auto max-w-7xl px-4 pt-24 pb-12 md:px-8 md:pt-44 md:pb-16">
          <Link href="/torneios" className="flex min-h-11 w-fit items-center text-sm font-bold text-osso/80 hover:text-violeta">
            ← Todos os torneios
          </Link>
          <time dateTime={dataISO(t.data)} className="mt-3 inline-block rounded-full bg-violeta px-4 py-1.5 text-sm font-bold text-noite">
            {dataExtenso(t.data)}
          </time>
          <h1 className="mt-4 max-w-4xl text-[clamp(2.25rem,7vw,5.5rem)]">{t.nome}</h1>
          <p className="mt-4 text-lg text-osso/85">
            {t.local ? `${t.local} · ` : ""}
            {t.cidade}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {venda && (
              <a href="#amostras" className="btn btn-principal btn-grande">
                Escolher fotos e comprar · {formatarReais(venda.precoCentavos)} cada
              </a>
            )}
            {t.linkVenda ? (
              <a href={t.linkVenda} className={`btn btn-grande ${venda ? "border-2 border-osso/60 hover:bg-osso hover:text-noite" : "btn-principal"}`} rel="noopener" target="_blank">
                {venda ? "Ou comprar na loja online ↗" : "Ver e comprar fotos ↗"}
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            ) : !venda ? (
              <p className="inline-flex min-h-14 items-center rounded-full border-2 border-osso/50 px-7 text-lg font-bold">
                Fotos em breve
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20" aria-labelledby="amostras">
        <p className="rotulo text-violeta">Prévia</p>
        <h2 id="amostras" className="mt-3 mb-10 text-2xl">{vendaAtiva ? "Escolha suas fotos" : "Amostras"}</h2>
        {t.fotos.length ? (
          <>
          {venda && (
            <p className="mb-6 max-w-2xl text-bruma">
              Toque no círculo ✓ de cada foto para selecionar ({formatarReais(venda.precoCentavos)} por foto). No fim, pague por Pix e mande o comprovante no WhatsApp: as fotos sem marca d’água chegam por link do Drive.
            </p>
          )}
          <Galeria fotos={t.fotos.map((f) => ({ ...f, url: marcar(f.url, site.nome) }))} venda={venda} />
          </>
        ) : (
          <p className="rounded-2xl border border-dashed border-white/20 p-8 text-bruma">As amostras deste torneio ainda não foram publicadas.</p>
        )}
        {t.linkVenda && t.fotos.length > 0 && (
          <a href={t.linkVenda} className="btn btn-principal btn-grande mt-12" rel="noopener" target="_blank">
            Ver todas e comprar ↗<span className="sr-only">(abre em nova aba)</span>
          </a>
        )}
      </section>
    </article>
  );
}
