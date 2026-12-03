"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FotoPublica } from "@/lib/conteudo";

// Grade em colunas (usa largura/altura reais: sem salto de layout) + lightbox em <dialog>.
export function Galeria({ fotos }: { fotos: FotoPublica[] }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const inicioToque = useRef<number | null>(null);

  const ir = useCallback(
    (passo: number) => setAberta((i) => (i === null ? i : (i + passo + fotos.length) % fotos.length)),
    [fotos.length],
  );

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (aberta !== null && !d.open) d.showModal();
    if (aberta === null && d.open) d.close();
  }, [aberta]);

  if (fotos.length === 0) return null;
  const atual = aberta === null ? null : fotos[aberta];

  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3 md:gap-4">
        {fotos.map((f, i) => (
          <li key={f.id} className="mb-3 break-inside-avoid md:mb-4">
            <button
              type="button"
              onClick={() => setAberta(i)}
              className="group block w-full overflow-hidden rounded-xl"
              aria-label={`Ampliar: ${f.alt}`}
            >
              <Image
                src={f.url}
                alt={f.alt}
                width={f.largura}
                height={f.altura}
                sizes="(min-width: 1152px) 370px, (min-width: 768px) 33vw, 50vw"
                className="h-auto w-full bg-grafite transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogo}
        aria-label="Visualizador de fotos"
        onClose={() => setAberta(null)}
        onClick={(e) => e.target === e.currentTarget && setAberta(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") ir(1);
          if (e.key === "ArrowLeft") ir(-1);
        }}
        onPointerDown={(e) => (inicioToque.current = e.clientX)}
        onPointerUp={(e) => {
          if (inicioToque.current === null) return;
          const dx = e.clientX - inicioToque.current;
          inicioToque.current = null;
          if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-noite/95 p-0 text-osso backdrop:bg-noite/80 backdrop:backdrop-blur-sm"
      >
        {atual && (
          <div className="relative flex h-full flex-col">
            <div className="flex items-center justify-between p-2">
              <p className="px-2 text-sm tabular-nums" aria-live="polite">
                {aberta! + 1} / {fotos.length}
              </p>
              <button
                type="button"
                onClick={() => setAberta(null)}
                className="flex size-11 items-center justify-center rounded-full text-2xl hover:bg-white/10"
                aria-label="Fechar"
                autoFocus
              >
                ✕
              </button>
            </div>
            <div className="relative flex-1 touch-pan-y select-none">
              <Image key={atual.id} src={atual.url} alt={atual.alt} fill sizes="100vw" draggable={false} className="object-contain" />
            </div>
            {fotos.length > 1 && (
              <div className="flex justify-between p-2">
                <button type="button" onClick={() => ir(-1)} className="btn border border-white/20 hover:bg-white/10" aria-label="Foto anterior">
                  ← Anterior
                </button>
                <button type="button" onClick={() => ir(1)} className="btn border border-white/20 hover:bg-white/10" aria-label="Próxima foto">
                  Próxima →
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
