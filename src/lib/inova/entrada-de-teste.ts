/**
 * Entrada sem senha, só no endereço de teste da Vercel (atrás do login da Vercel).
 * SAI ANTES DE IR PRO AR.
 *
 * Duas travas: o ambiente precisa ser o de preview da Vercel, e o endereço
 * precisa ser um *.vercel.app (um domínio nosso em preview não teria o login da
 * Vercel na frente). Em produção nunca vale.
 */
export function entradaDeTesteLigada(
  host: string | null | undefined,
  ambiente: string | undefined = process.env.VERCEL_ENV,
): boolean {
  if (ambiente !== "preview") return false;
  const nome = (host ?? "").trim().toLowerCase().split(":")[0];
  return nome.endsWith(".vercel.app");
}

export const CAMINHO_DA_ENTRADA_DE_TESTE = "/api/entrada-de-teste";
