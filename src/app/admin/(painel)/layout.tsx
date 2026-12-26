import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { sair } from "../acoes";
import { exigirAdmin } from "@/lib/sessao";

export const metadata: Metadata = { title: "Painel", robots: { index: false, follow: false } };

const menu = [
  { href: "/admin/torneios", rotulo: "Eventos" },
  { href: "/admin/fotos", rotulo: "Fotos" },
  { href: "/admin/categorias", rotulo: "Categorias" },
  { href: "/admin/configuracao", rotulo: "Dados do site" },
];

export default function PainelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="border-b border-linha bg-grafite">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-4 px-4 py-2">
          <Link href="/admin" className="titulo flex min-h-11 items-center gap-2">
            <Image src="/logo.webp" alt="" width={32} height={32} unoptimized className="size-8 rounded-full" />
            Painel
          </Link>
          <nav aria-label="Painel" className="order-last -mx-2 w-full overflow-x-auto sm:order-none sm:mx-0 sm:w-auto">
            <ul className="flex justify-between sm:justify-start sm:gap-1">
              {menu.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className="flex min-h-11 items-center rounded px-1.5 text-[clamp(0.8125rem,4vw,1rem)] font-semibold whitespace-nowrap sm:px-2 text-cinza hover:text-tinta">
                    {m.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/" className="flex min-h-11 items-center px-2 text-sm text-cinza hover:text-tinta">Ver site</Link>
            <form action={sair}>
              <button type="submit" className="flex min-h-11 items-center px-2 text-sm font-semibold hover:text-destaque">Sair</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <Suspense fallback={<p className="text-cinza">Carregando…</p>}>
          <Protegido>{children}</Protegido>
        </Suspense>
      </main>
    </>
  );
}

async function Protegido({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  return children;
}
