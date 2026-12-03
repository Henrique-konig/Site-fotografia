import Link from "next/link";
import { notFound } from "next/navigation";
import { FormTorneio } from "@/components/admin/FormTorneio";
import { db } from "@/lib/db";
import { dataISO } from "@/lib/formato";
import { exigirAdmin } from "@/lib/sessao";

export default async function EditarTorneio({ params, searchParams }: PageProps<"/admin/torneios/[id]">) {
  await exigirAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const t = await db.torneio.findUnique({ where: { id }, include: { _count: { select: { fotos: true } } } });
  if (!t) notFound();
  return (
    <>
      <h1 className="text-2xl">Editar torneio</h1>
      {sp.salvo && <p role="status" className="mt-4 rounded-lg bg-green-100 p-3 font-semibold text-green-900">Torneio salvo.</p>}
      {sp.bloqueado && (
        <p role="alert" className="mt-4 rounded-lg bg-orange-100 p-3 font-semibold text-destaque-escuro">
          Não publicado: a capa mostra menor identificável sem autorização confirmada.
        </p>
      )}
      <div className="my-6 flex flex-wrap gap-2">
        <Link href={`/admin/fotos/nova?torneio=${t.id}`} className="btn btn-secundario">+ Adicionar foto a este torneio</Link>
        <Link href={`/admin/fotos?torneio=${t.id}`} className="btn btn-secundario">Ver as {t._count.fotos} fotos</Link>
        {t.publicado && <Link href={`/torneios/${t.slug}`} className="btn btn-secundario">Ver no site ↗</Link>}
      </div>
      <FormTorneio t={{ ...t, data: dataISO(t.data) }} />
    </>
  );
}
