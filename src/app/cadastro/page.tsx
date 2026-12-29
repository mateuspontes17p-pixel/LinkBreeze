import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import "@fontsource-variable/plus-jakarta-sans";
import "@/components/inova/inova.css";
import { FormularioCadastro } from "@/components/inova/FormularioCadastro";
import { getSession } from "@/lib/auth";
import { ajustarEndereco } from "@/lib/inova/endereco";

export const metadata: Metadata = { title: "Criar conta | Inova Link", robots: { index: false } };

export default async function CadastroPage({
  searchParams,
}: {
  searchParams: Promise<{ handle?: string; tema?: string }>;
}) {
  if (await getSession()) redirect("/links");
  const { handle, tema } = await searchParams;

  return (
    <div className="il-pagina" style={{ minHeight: "100vh" }}>
      <main className="il-largura il-secao il-cadastro">
        <p>
          <Link href="/">Voltar</Link>
        </p>
        <h1>Crie a sua página</h1>
        <p className="il-subtitulo">Salvou, publicou. De graça.</p>
        <FormularioCadastro
          enderecoInicial={ajustarEndereco(typeof handle === "string" ? handle : "")}
          tema={typeof tema === "string" ? tema : ""}
        />
      </main>
    </div>
  );
}
