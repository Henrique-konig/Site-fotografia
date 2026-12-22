"use client";

import { useEffect, useState } from "react";

// Barra "selecionar todas / excluir selecionadas". Os checkboxes da lista apontam para cá com form="lote".
const caixas = () => [...document.querySelectorAll<HTMLInputElement>('input[form="lote"][name="id"]')];

export function BarraLote({ acao, total }: { acao: (fd: FormData) => Promise<void>; total: number }) {
  const [n, setN] = useState(0);
  // Os checkboxes ficam fora deste form no HTML: escuta a mudança no documento.
  useEffect(() => {
    const contar = () => setN(caixas().filter((c) => c.checked).length);
    document.addEventListener("change", contar);
    return () => document.removeEventListener("change", contar);
  }, []);
  return (
    <form
      id="lote"
      action={acao}
      onSubmit={(e) => {
        if (!confirm(`Excluir ${n} foto(s)? O arquivo também é apagado do Cloudinary. Não dá para desfazer.`)) e.preventDefault();
      }}
      className="mt-6 flex flex-wrap items-center gap-3"
    >
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
        <input
          type="checkbox"
          className="size-5 accent-violeta"
          checked={n > 0 && n === total}
          onChange={(e) => caixas().forEach((c) => (c.checked = e.target.checked))}
        />
        Selecionar todas desta página
      </label>
      <button type="submit" disabled={n === 0} className="btn border-2 border-destaque text-destaque hover:bg-destaque hover:text-noite disabled:opacity-40">
        Excluir selecionadas ({n})
      </button>
    </form>
  );
}
