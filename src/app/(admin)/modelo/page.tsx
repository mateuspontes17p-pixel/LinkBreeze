import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getAllPages, getCapabilitiesForUser } from "@/server/queries";
import { resolveThemePage } from "../theme/resolve-theme-page";
import { lerConfigGuardada, origemDoEditor } from "@/lib/inova/modelo-pagina";
import { ModeloEditor } from "./modelo-editor";

export const dynamic = "force-dynamic";

export default async function ModeloPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const session = await getSession();
  if (!session) redirect("/login");
  const { caps } = await getCapabilitiesForUser(session.userId);
  const pagina = resolveThemePage(await getAllPages(), caps, session.userId, pageParam);
  if (!pagina) redirect("/dashboard");

  return (
    <ModeloEditor
      pageId={pagina.id}
      slug={pagina.slug}
      modeloAtual={pagina.model === "bento" ? "bento" : "inova-link"}
      publicadoBento={lerConfigGuardada("bento", pagina.modelConfig) !== null && pagina.model === "bento"}
      publicadoLista={lerConfigGuardada("inova-link", pagina.modelConfig) !== null && pagina.model === "inova-link"}
      origens={{ bento: origemDoEditor("bento"), "inova-link": origemDoEditor("inova-link") }}
    />
  );
}
