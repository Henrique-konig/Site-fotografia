import Link from "next/link";

const links = [
  { href: "/portfolio", rotulo: "Portfólio" },
  { href: "/torneios", rotulo: "Torneios" },
  { href: "/sobre", rotulo: "Sobre" },
];

export function Cabecalho({ nome }: { nome: string }) {
  return (
    <header className="border-b border-linha">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:flex focus:min-h-11 focus:items-center focus:bg-papel focus:px-4">
        Pular para o conteúdo
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 md:px-8">
        <Link href="/" className="titulo flex min-h-11 items-center text-lg">
          {nome}
        </Link>
        <Link href="/orcamento" className="btn btn-principal md:order-last">
          Orçamento
        </Link>
        <nav aria-label="Principal" className="-mx-2 w-full md:mx-0 md:ml-auto md:w-auto">
          <ul className="flex gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="flex min-h-11 items-center rounded px-2 font-semibold text-cinza hover:text-tinta"
                >
                  {l.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
