import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuroraBackground } from "@/components/aurora/AuroraBackground";
import { FormularioCadastro } from "@/components/inova/FormularioCadastro";
import { getSession } from "@/lib/auth";
import { ajustarEndereco } from "@/lib/inova/endereco";

export const metadata: Metadata = { title: "Criar conta | Inova Link", robots: { index: false } };

export default async function CadastroPage({ searchParams }: { searchParams: Promise<{ handle?: string }> }) {
  if (await getSession()) redirect("/dashboard");
  const { handle } = await searchParams;

  return (
    <div className="lb-painel min-h-dvh w-full">
      <AuroraBackground />
      <FormularioCadastro enderecoInicial={ajustarEndereco(typeof handle === "string" ? handle : "")} />
    </div>
  );
}
