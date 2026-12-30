"use client";

/**
 * Cadastro aberto com o mesmo desenho da tela de entrada do LinkBreeze
 * (cartão, campos e botões da base); só mudam os campos e os textos.
 */
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { ajustarEndereco, PREFIXO_ENDERECO } from "@/lib/inova/endereco";
import { criarContaAction, type ResultadoDoCadastro } from "@/server/actions/cadastro";

export function FormularioCadastro({
  enderecoInicial = "",
  semSenha = false,
}: {
  enderecoInicial?: string;
  /** Só no endereço de teste: o campo de senha some. */
  semSenha?: boolean;
}) {
  const router = useRouter();
  const [endereco, setEndereco] = useState(enderecoInicial);
  const [erro, setErro] = useState<Extract<ResultadoDoCadastro, { ok: false }> | null>(null);
  const [enviando, iniciar] = useTransition();

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    setErro(null);
    iniciar(async () => {
      try {
        const resultado = await criarContaAction(dados);
        if (resultado.ok) router.push("/dashboard");
        else setErro(resultado);
      } catch {
        setErro({ ok: false, mensagem: "Não deu para criar a conta agora. Tente de novo." });
      }
    });
  }

  const aviso = (campo: string) =>
    erro?.campo === campo ? (
      <p className="text-sm text-destructive" role="alert" id={`erro-${campo}`}>
        {erro.mensagem}
      </p>
    ) : null;

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <Image src="/icon-192.png" alt="Inova Link" width={48} height={48} unoptimized className="mx-auto mb-2" />
          <CardTitle className="text-xl">Crie a sua página</CardTitle>
          <CardDescription>Salvou, publicou. De graça.</CardDescription>
        </CardHeader>
        <form onSubmit={enviar} noValidate>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="endereco">Endereço da sua loja</Label>
              <Input
                id="endereco"
                name="endereco"
                value={endereco}
                onChange={(e) => setEndereco(ajustarEndereco(e.target.value))}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
              />
              <p className="break-all text-xs text-muted-foreground">
                {PREFIXO_ENDERECO}
                {endereco}
              </p>
              {aviso("endereco")}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
              {aviso("email")}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="whatsapp">WhatsApp com DDD</Label>
              <Input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" required />
              {aviso("whatsapp")}
            </div>
            {semSenha ? null : (
              <div className="flex flex-col gap-2">
                <Label htmlFor="senha">Senha</Label>
                <PasswordInput
                  id="senha"
                  name="senha"
                  autoComplete="new-password"
                  labels={{ show: "Mostrar senha", hide: "Ocultar senha" }}
                  required
                />
                <p className="text-xs text-muted-foreground">8 ou mais, com letras e números.</p>
                {aviso("senha")}
              </div>
            )}
            <label className="mb-4 flex items-start gap-2 text-sm text-muted-foreground">
              <input type="checkbox" name="aceitaContato" className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" />
              <span>Quero receber dicas e novidades da Inovai Shop por e-mail e WhatsApp.</span>
            </label>
            {erro && !erro.campo ? (
              <p className="text-sm text-destructive" role="alert">
                {erro.mensagem}
              </p>
            ) : null}
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full" disabled={enviando}>
              {enviando ? "Criando…" : "Criar minha página"}
            </Button>
            <Link href="/login" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Já tem conta? Entrar
            </Link>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
