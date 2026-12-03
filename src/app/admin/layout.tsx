// Painel usa a paleta clara (variáveis redefinidas em .admin no globals.css).
export default function AdminRaiz({ children }: LayoutProps<"/admin">) {
  return <div className="admin flex flex-1 flex-col bg-papel text-tinta">{children}</div>;
}
