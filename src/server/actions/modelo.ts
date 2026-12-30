"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { demoGuard } from "@/lib/demo-guard";
import {
  type ActionResult,
  unauthorizedError,
  forbiddenError,
  notFoundError,
  validationError,
} from "@/lib/errors";
import { canEditPage } from "@/lib/ownership";
import { getCapabilitiesForUser, getPageById, updatePage } from "@/server/queries";
import { validarConfigDoModelo } from "@/lib/inova/modelo-pagina";

/**
 * Publica na página o que o editor do modelo exportou (Bento ou Inova Link).
 * A página vem do id; a dona é checada pela sessão (nunca confiar em quem
 * mandou a mensagem do iframe). Uma página = um modelo: publicar troca o modelo.
 */
export async function publicarModeloDaPagina(
  pageId: number,
  modelo: string,
  config: unknown,
): Promise<ActionResult<{ modelo: string }>> {
  const blocked = demoGuard();
  if (blocked) return blocked;
  const session = await getSession();
  if (!session) return unauthorizedError();
  const page = await getPageById(Number(pageId));
  if (!page) return notFoundError("Page not found");
  const { caps } = await getCapabilitiesForUser(session.userId);
  if (!canEditPage(caps, session, page)) return forbiddenError("You do not have access to this page");

  const r = validarConfigDoModelo(modelo, config);
  if (!r.ok) return validationError(r.erro);

  await updatePage(page.id, { model: r.modelo, modelConfig: JSON.stringify(r.config) });
  revalidatePath(`/${page.slug}`);
  revalidatePath("/modelo");
  return { success: true, modelo: r.modelo };
}

/** Volta a página ao desenho padrão (lista do Inova Link) sem apagar a configuração do outro modelo. */
export async function escolherModeloDaPagina(pageId: number, modelo: string): Promise<ActionResult<{ modelo: string }>> {
  const blocked = demoGuard();
  if (blocked) return blocked;
  const session = await getSession();
  if (!session) return unauthorizedError();
  const page = await getPageById(Number(pageId));
  if (!page) return notFoundError("Page not found");
  const { caps } = await getCapabilitiesForUser(session.userId);
  if (!canEditPage(caps, session, page)) return forbiddenError("You do not have access to this page");
  if (modelo !== "bento" && modelo !== "inova-link") return validationError("Modelo desconhecido");
  await updatePage(page.id, { model: modelo });
  revalidatePath(`/${page.slug}`);
  return { success: true, modelo };
}
