import Link from "next/link";
import { alternarTorneio, excluirTorneio } from "../../acoes";
import { BotaoExcluir } from "@/components/admin/form";
import { db } from "@/lib/db";
import { dataExtenso } from "@/lib/formato";
import { exigirAdmin } from "@/lib/sessao";

export default async function ListaTorneios() {
  await exigirAdmin();
  const torneios = await db.torneio.findMany({ orderBy: { data: "desc" }, include: { _count: { select: { fotos: true } } } });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl">Torneios</h1>
        <Link href="/admin/torneios/novo" className="btn btn-principal">+ Novo torneio</Link>
      </div>
      {torneios.length === 0 && <p className="mt-8 text-cinza">Nenhum torneio ainda. Comece em “Novo torneio”.</p>}
      <ul className="mt-6 space-y-3">
        {torneios.map((t) => (
          <li key={t.id} className="rounded-lg border-2 border-linha bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg">{t.nome}</h2>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${t.publicado ? "bg-green-100 text-green-900" : "bg-linha text-cinza"}`}>
                {t.publicado ? "Publicado" : "Rascunho"}
              </span>
            </div>
            <p className="mt-1 text-sm text-cinza">
              {t.cidade} · {dataExtenso(t.data)} · {t._count.fotos} fotos · {t.linkVenda ? "com link de venda" : "sem link de venda"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/admin/torneios/${t.id}`} className="btn btn-secundario">Editar</Link>
              <Link href={`/admin/fotos/nova?torneio=${t.id}`} className="btn btn-secundario">+ Foto</Link>
              <form action={alternarTorneio}>
                <input type="hidden" name="id" value={t.id} />
                <button type="submit" className="btn btn-secundario">{t.publicado ? "Despublicar" : "Publicar"}</button>
              </form>
              <BotaoExcluir acao={excluirTorneio} id={t.id} pergunta={`Excluir “${t.nome}”? As fotos dele continuam no painel, sem torneio.`} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
