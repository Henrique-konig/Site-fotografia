import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/portfolio", rotulo: "Portfólio" },
  { href: "/eventos", rotulo: "Eventos" },
  { href: "/sobre", rotulo: "Sobre" },
];

export function Cabecalho({ nome }: { nome: string }) {
  return (
    <header className="z-30 border-b border-white/10 bg-noite/80 backdrop-blur-md md:sticky md:top-0">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:flex focus:min-h-11 focus:items-center focus:bg-violeta focus:px-4 focus:text-noite"
      >
        Pular para o conteúdo
      </a>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 px-4 md:gap-x-6 py-2 md:px-8">
        <Link href="/" className="titulo flex min-h-11 min-w-0 flex-1 items-center gap-2.5 text-sm leading-tight md:flex-none md:text-lg">
          <Image src="/logo.webp" alt="" width={44} height={44} unoptimized priority className="size-11 shrink-0 rounded-full" />
          <span className="min-w-0 break-words">{nome}</span>
        </Link>
        <Link href="/orcamento" className="btn btn-principal shrink-0 md:order-last">
          Orçamento
        </Link>
        <nav aria-label="Principal" className="-mx-2 w-full md:mx-0 md:ml-auto md:w-auto">
          <ul className="flex gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-11 items-center rounded-full px-3 font-semibold text-bruma transition-colors hover:text-osso">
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
