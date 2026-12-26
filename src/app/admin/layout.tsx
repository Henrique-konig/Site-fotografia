import type { Metadata } from "next";

// O painel instala como app próprio (ver src/app/painel.webmanifest).
export const metadata: Metadata = {
  manifest: "/painel.webmanifest",
  appleWebApp: { capable: true, title: "Painel", statusBarStyle: "black" },
};

// Painel usa a paleta clara (variáveis redefinidas em .admin no globals.css).
export default function AdminRaiz({ children }: LayoutProps<"/admin">) {
  return <div className="admin flex flex-1 flex-col bg-papel text-tinta">{children}</div>;
}
