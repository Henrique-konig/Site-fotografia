import Link from "next/link";

export function Rodape({ nome, instagram }: { nome: string; instagram: string }) {
  return (
    // pb-24 no celular: espaço para o botão flutuante não cobrir o rodapé
    <footer className="mt-auto border-t border-linha pb-24 md:pb-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 pt-8 text-sm text-cinza md:px-8">
        <p>© {nome}</p>
        <ul className="flex gap-2">
          <li>
            {instagram ? (
              <a href={`https://instagram.com/${instagram}`} className="flex min-h-11 items-center px-2 hover:text-tinta" rel="noopener">
                Instagram
              </a>
            ) : (
              <span className="flex min-h-11 items-center px-2">Instagram [PENDENTE]</span>
            )}
          </li>
          <li>
            <Link href="/privacidade" className="flex min-h-11 items-center px-2 hover:text-tinta">
              Privacidade e uso de imagem
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
