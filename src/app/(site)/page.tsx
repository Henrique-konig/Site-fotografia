import Link from "next/link";

// Placeholder da etapa base. A página inicial completa vem na etapa de páginas públicas.
export default function Inicio() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
      <h1 className="text-3xl">Seu jogo, registrado.</h1>
      <p className="mt-4 max-w-prose text-lg text-cinza">
        Fotos de torneios de futebol e ensaios sob encomenda.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/orcamento" className="btn btn-principal">Pedir orçamento</Link>
        <Link href="/torneios" className="btn btn-secundario">Achar meu torneio</Link>
      </div>
    </section>
  );
}
