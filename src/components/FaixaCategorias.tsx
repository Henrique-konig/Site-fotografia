import { BotaoPausaFaixa } from "@/components/BotaoPausaFaixa";

// Faixa rolante com os nomes das categorias. Decorativa (aria-hidden); o botão de pausar
// fica acessível: movimento automático precisa poder ser parado (WCAG 2.2.2).
export function FaixaCategorias({ nomes }: { nomes: string[] }) {
  const sequencia = Array.from({ length: 4 }, () => nomes).flat();
  return (
    <div className="relative border-y border-violeta bg-violeta text-noite" data-faixa data-pausada="false">
      <div className="faixa-mascara overflow-hidden py-3" aria-hidden="true">
        <div className="faixa-trilha flex w-max animate-faixa">
          {[0, 1].map((i) => (
            <ul key={i} className="flex shrink-0">
              {sequencia.map((n, j) => (
                <li key={j} className="titulo flex items-center text-lg uppercase md:text-2xl">
                  <span className="px-6">{n}</span>
                  <span className="text-xl">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <BotaoPausaFaixa />
    </div>
  );
}
