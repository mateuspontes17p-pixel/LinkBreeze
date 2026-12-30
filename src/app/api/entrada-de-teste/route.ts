import { NextRequest, NextResponse } from "next/server";

import { buildSessionCookie } from "@/lib/auth";
import { entradaDeTesteLigada } from "@/lib/inova/entrada-de-teste";
import { donoDeTeste } from "@/server/inova/dono-de-teste";

export const dynamic = "force-dynamic";

/** Entra como dono sem senha. Só existe no endereço de teste. */
export async function GET(req: NextRequest) {
  if (!entradaDeTesteLigada(req.headers.get("host"))) {
    return new NextResponse(null, { status: 404 });
  }

  const dono = await donoDeTeste();
  if (!dono) return new NextResponse("Não achei a conta de dono.", { status: 500 });

  // Só volta para um caminho daqui mesmo.
  const de = req.nextUrl.searchParams.get("de") ?? "";
  const destino = /^\/[a-z0-9][a-z0-9/-]*$/i.test(de) ? de : "/dashboard";

  // Caminho relativo: o navegador continua no mesmo endereço em que já está.
  const resposta = new NextResponse(null, { status: 303, headers: { Location: destino } });
  const { name, value, ...opcoes } = await buildSessionCookie(dono.id, dono.username);
  resposta.cookies.set(name, value, opcoes);
  return resposta;
}
