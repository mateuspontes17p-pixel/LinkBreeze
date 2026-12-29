import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/plus-jakarta-sans";
import "@/components/inova/inova.css";

export const metadata: Metadata = { title: "Criar conta | Inova Link", robots: { index: false } };

/** Lugar do cadastro aberto, que entra na próxima etapa junto com o banco. */
export default function CadastroPage() {
  return (
    <div className="il-pagina" style={{ minHeight: "100vh" }}>
      <main className="il-largura il-centro il-secao">
        <h1>O cadastro ainda não está aberto.</h1>
        <p className="il-subtitulo">Volte em breve para garantir o endereço da sua loja.</p>
        <p style={{ marginTop: 22 }}>
          <Link className="il-botao" href="/">
            Voltar para o início
          </Link>
        </p>
      </main>
    </div>
  );
}
