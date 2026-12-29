import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuroraBackground } from "@/components/aurora/AuroraBackground";
import { FormularioCadastro } from "@/components/inova/FormularioCadastro";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Criar conta | Inova Link", robots: { index: false } };

export default async function CadastroPage() {
  if (await getSession()) redirect("/dashboard");

  return (
    <div className="lb-painel min-h-dvh w-full">
      <AuroraBackground />
      <FormularioCadastro />
    </div>
  );
}
