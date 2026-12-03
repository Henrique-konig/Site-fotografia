import Link from "next/link";
import { db } from "@/lib/db";
import { exigirAdmin } from "@/lib/sessao";

export default async function Painel() {
  await exigirAdmin();
  const [torneios, fotos, rascunhos, pendentesMenor] = await Promise.all([
    db.torneio.count(),
    db.foto.count(),
    db.foto.count({ where: { publicada: false } }),
    db.foto.count({ where: { menorIdentificavel: true, autorizacaoConfirmada: false } }),
  ]);
  return (
    <>
      <h1 className="text-2xl">O que você quer fazer?</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href="/admin/torneios/novo" className="btn btn-principal">+ Novo torneio</Link>
        <Link href="/admin/fotos/nova" className="btn btn-secundario">+ Adicionar foto</Link>
      </div>
      <ul className="mt-8 grid gap-3 sm:grid-cols-3">
        <li className="rounded-lg border-2 border-linha p-4"><p className="titulo text-2xl">{torneios}</p><p className="text-cinza">torneios</p></li>
        <li className="rounded-lg border-2 border-linha p-4"><p className="titulo text-2xl">{fotos}</p><p className="text-cinza">fotos ({rascunhos} não publicadas)</p></li>
        <li className="rounded-lg border-2 border-linha p-4"><p className="titulo text-2xl">{pendentesMenor}</p><p className="text-cinza">fotos com menor aguardando autorização</p></li>
      </ul>
    </>
  );
}
