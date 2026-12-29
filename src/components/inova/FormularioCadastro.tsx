"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

import { ajustarEndereco, PREFIXO_ENDERECO } from "@/lib/inova/endereco";
import { criarContaAction, type ResultadoDoCadastro } from "@/server/actions/cadastro";

export function FormularioCadastro({ enderecoInicial, tema }: { enderecoInicial: string; tema: string }) {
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
        if (resultado.ok) router.push("/links");
        else setErro(resultado);
      } catch {
        setErro({ ok: false, mensagem: "Não deu para criar a conta agora. Tente de novo." });
      }
    });
  }

  const aviso = (campo: string) =>
    erro?.campo === campo ? (
      <p className="il-erro" role="alert" id={`erro-${campo}`}>
        {erro.mensagem}
      </p>
    ) : null;

  return (
    <form className="il-formulario" onSubmit={enviar} noValidate>
      <input type="hidden" name="tema" value={tema} />

      <label htmlFor="endereco">Endereço da sua loja</label>
      <div className="il-campo-endereco">
        <span aria-hidden="true">{PREFIXO_ENDERECO}</span>
        <input
          id="endereco"
          name="endereco"
          value={endereco}
          onChange={(e) => setEndereco(ajustarEndereco(e.target.value))}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby="erro-endereco"
          required
        />
      </div>
      {aviso("endereco")}

      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" type="email" autoComplete="email" aria-describedby="erro-email" required />
      {aviso("email")}

      <label htmlFor="whatsapp">WhatsApp com DDD</label>
      <input
        id="whatsapp"
        name="whatsapp"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        aria-describedby="erro-whatsapp"
        required
      />
      {aviso("whatsapp")}

      <label htmlFor="senha">Senha</label>
      <input id="senha" name="senha" type="password" autoComplete="new-password" aria-describedby="erro-senha" required />
      <p className="il-dica">8 ou mais, com letras e números.</p>
      {aviso("senha")}

      <label className="il-aceite">
        <input type="checkbox" name="aceitaContato" />
        <span>Quero receber dicas e novidades da Inovai Shop por e-mail e WhatsApp.</span>
      </label>

      {erro && !erro.campo ? (
        <p className="il-erro" role="alert">
          {erro.mensagem}
        </p>
      ) : null}

      <button className="il-botao" type="submit" disabled={enviando}>
        {enviando ? "Criando…" : "Criar minha página"}
      </button>
      <p className="il-dica">
        Já tem conta? <Link href="/login">Entrar</Link>
      </p>
    </form>
  );
}
