import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getUserCount } from "@/server/queries";

export const dynamic = "force-dynamic";

export default async function RootPage() {
  // First-run: send to setup wizard.
  if ((await getUserCount()) === 0) {
    redirect("/setup");
  }

  // Quem já entrou cai no painel; quem chega cadastra ou entra.
  redirect((await getSession()) ? "/dashboard" : "/cadastro");
}
