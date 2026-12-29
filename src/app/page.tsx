import type { Metadata } from "next";
import { PaginaPrincipal } from "@/components/inova/PaginaPrincipal";

const titulo = "Inova Link | A página de links da sua loja";
const descricao =
  "Reúna WhatsApp, Pix, endereço, redes e produtos da sua loja em uma página rápida, com QR Code e estatísticas de cliques.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: { title: titulo, description: descricao, siteName: "Inova Link", images: ["/inova/og.png"] },
  twitter: { card: "summary_large_image", title: titulo, description: descricao, images: ["/inova/og.png"] },
};

/** Página principal pública: não depende de banco nem de sessão. */
export default function RootPage() {
  return <PaginaPrincipal />;
}
