import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { PaginaInicial } from "@/components/inova/PaginaInicial";
import { getSession } from "@/lib/auth";
import { entradaDeTesteLigada } from "@/lib/inova/entrada-de-teste";
import { getUserCount } from "@/server/queries";

export const dynamic = "force-dynamic";

const titulo = "Inova Link | A página de links da sua loja";
const descricao =
  "Reúna WhatsApp, endereço, redes e produtos da sua loja em uma página rápida, com QR Code e estatísticas de cliques.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: { title: titulo, description: descricao, siteName: "Inova Link", images: ["/inova/og.png"] },
  twitter: { card: "summary_large_image", title: titulo, description: descricao, images: ["/inova/og.png"] },
};

export default async function RootPage() {
  // No endereço de teste a página aparece sempre: ainda não há senha nem dono a criar.
  if (!entradaDeTesteLigada((await headers()).get("host"))) {
    // First-run: send to setup wizard.
    if ((await getUserCount()) === 0) {
      redirect("/setup");
    }

    // Quem já entrou cai direto no painel.
    if (await getSession()) redirect("/dashboard");
  }

  return (
    <div className="lb-painel min-h-dvh w-full">
      <PaginaInicial />
    </div>
  );
}
