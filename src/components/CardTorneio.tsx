import Image from "next/image";
import Link from "next/link";
import type { TorneioPublico } from "@/lib/conteudo";
import { dataExtenso, dataISO } from "@/lib/formato";

export function CardTorneio({ t, preload = false, nivel = 3 }: { t: TorneioPublico; preload?: boolean; nivel?: 2 | 3 }) {
  const Titulo = nivel === 2 ? "h2" : "h3";
  return (
    <Link href={`/torneios/${t.slug}`} className="group block rounded-lg focus-visible:outline-offset-4">
      <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-linha">
        {t.capaUrl ? (
          <Image
            src={t.capaUrl}
            alt=""
            fill
            preload={preload}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="titulo absolute inset-0 flex items-center justify-center p-4 text-center text-cinza">
            {t.nome}
          </span>
        )}
      </div>
      <Titulo className="mt-3 text-lg group-hover:text-destaque">{t.nome}</Titulo>
      <p className="mt-1 text-sm text-cinza">
        {t.cidade} · <time dateTime={dataISO(t.data)}>{dataExtenso(t.data)}</time>
      </p>
      <p className="mt-1 text-sm font-semibold">{t.linkVenda ? "Fotos à venda" : "Fotos em breve"}</p>
    </Link>
  );
}
