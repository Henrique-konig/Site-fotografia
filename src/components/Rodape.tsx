import Image from "next/image";
import Link from "next/link";
import { BotaoInstalar } from "@/components/BotaoInstalar";

export function Rodape({ nome, instagram }: { nome: string; instagram: string }) {
  const link = "flex min-h-11 items-center rounded-full px-3 text-bruma transition-colors hover:text-osso";
  return (
    // pb-28 no celular: espaço para o botão flutuante não cobrir os links
    <footer className="relative mt-24 overflow-hidden border-t border-white/10 pb-28 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
        <svg viewBox={`0 0 ${Math.max(600, nome.length * 92)} 150`} className="w-full" aria-hidden="true" focusable="false">
          <text x="0" y="125" fill="rgb(255 255 255 / 0.07)" fontSize="130" fontWeight="800" style={{ fontFamily: "var(--font-sans)", fontStretch: "125%" }}>
            {nome}
          </text>
        </svg>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
          <p className="flex items-center gap-3 text-bruma">
            <Image src="/logo.webp" alt="" width={40} height={40} unoptimized className="size-10 rounded-full" />
            © {nome}
          </p>
          <ul className="-mx-3 flex flex-wrap">
            <li>
              {instagram ? (
                <a href={`https://instagram.com/${instagram}`} className={link} rel="noopener">Instagram</a>
              ) : (
                <span className={link}>Instagram [PENDENTE]</span>
              )}
            </li>
            <li><Link href="/privacidade" className={link}>Privacidade e uso de imagem</Link></li>
            <li><BotaoInstalar className={link} /></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
