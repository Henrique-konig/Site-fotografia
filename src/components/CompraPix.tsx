"use client";

import { useEffect, useRef, useState } from "react";
import { formatarReais, payloadPix } from "@/lib/pix";
import { linkWhatsApp } from "@/lib/whatsapp";

export type Venda = {
  precoCentavos: number;
  pix: { chave: string; nome: string; cidade: string };
  whatsapp: string;
  torneio: string;
};
export type FotoEscolhida = { id: string; rotulo: string };

// Painel de pagamento: QR + "copia e cola" do Pix do fotógrafo e botão que abre o WhatsApp com o pedido pronto.
// O site NÃO confirma o pagamento: o fotógrafo confere no banco e libera o Drive.
export function CompraPix({ venda, fotos, pedido, onFechar }: { venda: Venda; fotos: FotoEscolhida[]; pedido: string; onFechar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  const total = fotos.length * venda.precoCentavos;
  const codigoPix = payloadPix({ chave: venda.pix.chave, nome: venda.pix.nome, cidade: venda.pix.cidade, valorCentavos: total, txid: pedido });
  const mensagem =
    `Olá! Paguei por Pix. Pedido ${pedido}.\n` +
    `Torneio: ${venda.torneio}\n` +
    `Fotos (${fotos.length}): ${fotos.map((f) => f.rotulo).join(", ")}\n` +
    `Total: ${formatarReais(total)}\n` +
    `Vou anexar o comprovante aqui.`;

  useEffect(() => {
    dialogo.current?.showModal();
  }, []);

  useEffect(() => {
    let vivo = true;
    import("qrcode").then((Q) => Q.toDataURL(codigoPix, { margin: 1, width: 260 })).then((u) => vivo && setQr(u)).catch(() => vivo && setQr(null));
    return () => {
      vivo = false;
    };
  }, [codigoPix]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigoPix);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      document.getElementById("pix-copia")?.focus();
      (document.getElementById("pix-copia") as HTMLTextAreaElement | null)?.select();
    }
  }

  return (
    <dialog
      ref={dialogo}
      aria-labelledby="compra-titulo"
      onClose={onFechar}
      onClick={(e) => e.target === e.currentTarget && onFechar()}
      className="m-auto max-h-[92dvh] w-[min(94vw,34rem)] overflow-y-auto rounded-3xl border border-white/10 bg-carvao p-6 text-osso backdrop:bg-noite/80 backdrop:backdrop-blur-sm md:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id="compra-titulo" className="text-xl">Pagar {formatarReais(total)} por Pix</h2>
        <button type="button" onClick={onFechar} className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-2xl hover:bg-white/10" aria-label="Fechar">✕</button>
      </div>
      <p className="mt-1 text-sm text-bruma">
        {fotos.length} foto(s) × {formatarReais(venda.precoCentavos)} · Pedido <strong className="text-osso">{pedido}</strong>
      </p>

      <ol className="mt-6 space-y-6">
        <li>
          <p className="rotulo text-violeta">1 · Pague</p>
          <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- QR gerado no navegador (data URL) */}
            {qr ? <img src={qr} alt="QR Code do Pix" width={160} height={160} className="size-40 shrink-0 rounded-xl bg-white p-1" /> : <div className="size-40 shrink-0 animate-pulse rounded-xl bg-grafite" aria-hidden="true" />}
            <div className="w-full min-w-0">
              <label htmlFor="pix-copia" className="text-sm font-semibold">Pix copia e cola</label>
              <textarea id="pix-copia" readOnly rows={3} value={codigoPix} className="mt-1 block w-full resize-none rounded-xl border border-white/15 bg-grafite p-3 font-mono text-xs break-all" />
              <button type="button" onClick={copiar} className="btn btn-principal mt-2 w-full">{copiado ? "Copiado ✓" : "Copiar código Pix"}</button>
              <p className="sr-only" aria-live="polite">{copiado ? "Código Pix copiado" : ""}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-bruma">
            Recebedor: <strong className="text-osso">{venda.pix.nome}</strong>. Confira o nome e o valor no seu banco antes de confirmar.
          </p>
        </li>
        <li>
          <p className="rotulo text-violeta">2 · Mande o comprovante</p>
          <a href={linkWhatsApp(venda.whatsapp, mensagem)} className="btn btn-grande mt-3 w-full border-2 border-osso/70 hover:bg-osso hover:text-noite" rel="noopener" target="_blank">
            Enviar comprovante no WhatsApp<span className="sr-only"> (abre em nova aba)</span>
          </a>
          <p className="mt-3 text-sm text-bruma">
            O WhatsApp abre com o seu pedido escrito: é só anexar o comprovante e enviar. Depois que o pagamento for conferido, as fotos são enviadas por link do Drive. Não é automático, depende da resposta no WhatsApp.
          </p>
        </li>
      </ol>
    </dialog>
  );
}
