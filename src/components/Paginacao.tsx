import Link from "next/link";

export function Paginacao({
  pagina,
  paginas,
  href,
}: {
  pagina: number;
  paginas: number;
  href: (p: number) => string;
}) {
  if (paginas <= 1) return null;
  const item = "flex min-h-11 min-w-11 items-center justify-center rounded-full px-4 font-semibold";
  return (
    <nav aria-label="Páginas" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {pagina > 1 && (
        <Link href={href(pagina - 1)} className={`${item} border border-current/25 transition-colors hover:bg-current/10`} rel="prev">
          ← Anterior
        </Link>
      )}
      <span className={`${item} opacity-70`} aria-current="page">
        Página {pagina} de {paginas}
      </span>
      {pagina < paginas && (
        <Link href={href(pagina + 1)} className={`${item} border border-current/25 transition-colors hover:bg-current/10`} rel="next">
          Próxima →
        </Link>
      )}
    </nav>
  );
}
