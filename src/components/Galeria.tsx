"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { CompraPix, type Venda } from "@/components/CompraPix";
import type { FotoPublica } from "@/lib/conteudo";
import { formatarReais } from "@/lib/pix";

const LOTE = 60; // quantas fotos entram na grade por vez

const rotuloFoto = (f: FotoPublica, i: number) => f.codigo || `foto nº ${i + 1}`;

// Grade em colunas (usa largura/altura reais: sem salto de layout) + lightbox em <dialog>.
// Com `venda`, cada foto pode ser selecionada e o cliente paga por Pix (ver CompraPix).
export function Galeria({ fotos, venda }: { fotos: FotoPublica[]; venda?: Venda }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [visiveis, setVisiveis] = useState(LOTE);
  const [pedido, setPedido] = useState<string | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const inicioToque = useRef<number | null>(null);

  const ir = useCallback(
    (passo: number) => setAberta((i) => (i === null ? i : (i + passo + fotos.length) % fotos.length)),
    [fotos.length],
  );
  const alternar = (id: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (aberta !== null && !d.open) d.showModal();
    if (aberta === null && d.open) d.close();
  }, [aberta]);

  if (fotos.length === 0) return null;
  const atual = aberta === null ? null : fotos[aberta];
  const escolhidas = fotos.flatMap((f, i) => (sel.has(f.id) ? [{ id: f.id, rotulo: rotuloFoto(f, i) }] : []));

  // Desanima salvar/arrastar; não é proteção de verdade (print sempre existe). Quem protege é a marca d'água.
  const semMenu = (e: React.MouseEvent) => e.preventDefault();

  return (
    <>
      <ul onContextMenu={semMenu} className="sem-salvar columns-2 gap-3 md:columns-3 md:gap-4">
        {fotos.slice(0, visiveis).map((f, i) => {
          const marcada = sel.has(f.id);
          return (
            <li key={f.id} className="relative mb-3 break-inside-avoid md:mb-4">
              <button
                type="button"
                onClick={() => setAberta(i)}
                className={`group block w-full overflow-hidden rounded-xl ${marcada ? "ring-4 ring-violeta" : ""}`}
                aria-label={`Ampliar: ${f.alt}`}
              >
                <Image
                  src={f.url}
                  alt={f.alt}
                  width={f.largura}
                  height={f.altura}
                  draggable={false}
                  sizes="(min-width: 1152px) 370px, (min-width: 768px) 33vw, 50vw"
                  className="h-auto w-full bg-grafite transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </button>
              {venda && (
                <>
                  <button
                    type="button"
                    onClick={() => alternar(f.id)}
                    aria-pressed={marcada}
                    aria-label={`${marcada ? "Remover da compra" : "Selecionar para comprar"}: ${rotuloFoto(f, i)}`}
                    className={`absolute top-1 left-1 flex size-11 items-center justify-center rounded-full border-2 text-lg font-bold transition-colors ${marcada ? "border-violeta bg-violeta text-noite" : "border-white/70 bg-noite/60 text-transparent hover:border-violeta"}`}
                  >
                    ✓
                  </button>
                  <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-noite/75 px-2 py-0.5 text-xs font-semibold">{rotuloFoto(f, i)}</span>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {visiveis < fotos.length && (
        <div className="mt-8 text-center">
          <p className="mb-3 text-sm text-bruma">Mostrando {visiveis} de {fotos.length} fotos</p>
          <button type="button" onClick={() => setVisiveis((v) => v + LOTE)} className="btn btn-secundario btn-grande">Mostrar mais fotos</button>
        </div>
      )}

      {venda && escolhidas.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3 pr-20 md:pr-24">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-violeta/50 bg-carvao/95 p-3 shadow-2xl backdrop-blur">
            <p className="px-2 font-bold" aria-live="polite">
              {escolhidas.length} foto(s) · {formatarReais(escolhidas.length * venda.precoCentavos)}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setSel(new Set())} className="btn border border-white/20 hover:bg-white/10">Limpar</button>
              <button type="button" onClick={() => setPedido(Math.random().toString(36).slice(2, 8).toUpperCase())} className="btn btn-principal">Comprar com Pix</button>
            </div>
          </div>
        </div>
      )}
      {venda && pedido && escolhidas.length > 0 && <CompraPix venda={venda} fotos={escolhidas} pedido={pedido} onFechar={() => setPedido(null)} />}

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
                {venda && <span className="ml-3 font-semibold">{rotuloFoto(atual, aberta!)}</span>}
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
            <div onContextMenu={semMenu} className="sem-salvar relative flex-1 touch-pan-y">
              <Image key={atual.id} src={atual.url} alt={atual.alt} fill sizes="100vw" draggable={false} className="object-contain" />
            </div>
            <div className="flex items-center justify-between gap-2 p-2">
              {fotos.length > 1 ? (
                <button type="button" onClick={() => ir(-1)} className="btn border border-white/20 hover:bg-white/10" aria-label="Foto anterior">
                  ← Anterior
                </button>
              ) : <span />}
              {venda && (
                <button
                  type="button"
                  onClick={() => alternar(atual.id)}
                  aria-pressed={sel.has(atual.id)}
                  className={`btn ${sel.has(atual.id) ? "btn-principal" : "border border-violeta text-violeta hover:bg-violeta hover:text-noite"}`}
                >
                  {sel.has(atual.id) ? "✓ Selecionada" : "Selecionar"}
                </button>
              )}
              {fotos.length > 1 ? (
                <button type="button" onClick={() => ir(1)} className="btn border border-white/20 hover:bg-white/10" aria-label="Próxima foto">
                  Próxima →
                </button>
              ) : <span />}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
