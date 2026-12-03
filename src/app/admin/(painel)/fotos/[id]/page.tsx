import { notFound } from "next/navigation";
import { FormFoto } from "@/components/admin/FormFoto";
import { db } from "@/lib/db";
import { exigirAdmin } from "@/lib/sessao";

export default async function EditarFoto({ params, searchParams }: PageProps<"/admin/fotos/[id]">) {
  await exigirAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [f, categorias, torneios] = await Promise.all([
    db.foto.findUnique({ where: { id } }),
    db.categoria.findMany({ orderBy: { ordem: "asc" }, select: { id: true, nome: true } }),
    db.torneio.findMany({ orderBy: { data: "desc" }, select: { id: true, nome: true } }),
  ]);
  if (!f) notFound();
  return (
    <>
      <h1 className="mb-6 text-2xl">Editar foto</h1>
      {sp.bloqueado && (
        <p role="alert" className="mb-6 rounded-lg bg-destaque/15 p-3 font-semibold text-destaque-escuro">
          Não publicada: aparece menor identificável e a autorização não foi confirmada.
        </p>
      )}
      <FormFoto f={f} categorias={categorias} torneios={torneios} />
    </>
  );
}
