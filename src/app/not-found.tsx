import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <main className="mx-auto flex max-w-xl flex-1 flex-col items-start justify-center gap-6 px-4 py-24">
      <p className="titulo text-3xl text-destaque">404</p>
      <h1 className="text-2xl">Essa página saiu de campo.</h1>
      <p className="text-cinza">O endereço pode ter mudado. Tente achar o torneio pela lista.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/torneios" className="btn btn-principal">Ver torneios</Link>
        <Link href="/" className="btn btn-secundario">Início</Link>
      </div>
    </main>
  );
}
