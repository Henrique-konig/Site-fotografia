export function CabecalhoPagina({ rotulo, titulo, children }: { rotulo: string; titulo: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="relative isolate overflow-hidden border-b border-white/10">
      <div className="absolute -top-40 -right-32 -z-10 size-[460px] rounded-full bg-violeta/15 blur-3xl" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 md:px-8 md:pt-24 md:pb-14">
        <p className="rotulo entra text-violeta">{rotulo}</p>
        <h1 className="entra entra-2 mt-3 text-[clamp(2.5rem,8vw,5.5rem)]">{titulo}</h1>
        {children && <div className="entra entra-3 mt-5 max-w-xl text-lg text-bruma">{children}</div>}
      </div>
    </header>
  );
}
