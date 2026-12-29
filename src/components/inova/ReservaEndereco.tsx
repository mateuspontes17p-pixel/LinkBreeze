"use client";

import { useState, type FormEvent } from "react";
import { ajustarEndereco, PREFIXO_ENDERECO, problemaDoEndereco, urlDoCadastro } from "@/lib/inova/endereco";

/**
 * Campo de garantir o endereço. Funciona mesmo sem JavaScript (envio comum
 * para /cadastro); com JavaScript, ajusta o texto e avisa antes de enviar.
 * A consulta se o endereço já tem dono entra junto com o cadastro.
 */
export function ReservaEndereco() {
  const [endereco, setEndereco] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  function enviar(e: FormEvent) {
    e.preventDefault();
    const limpo = ajustarEndereco(endereco).replace(/-$/, "");
    const problema = problemaDoEndereco(limpo);
    if (problema) {
      setAviso(problema);
      return;
    }
    window.location.assign(urlDoCadastro(limpo));
  }

  return (
    <form className="il-reserva" action="/cadastro" method="get" onSubmit={enviar} noValidate>
      <label className="il-campo">
        <span className="il-prefixo">{PREFIXO_ENDERECO}</span>
        <input
          name="handle"
          value={endereco}
          onChange={(e) => {
            setEndereco(ajustarEndereco(e.target.value));
            setAviso(null);
          }}
          placeholder="nomedasualoja"
          aria-label="Nome do endereço da sua loja"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={30}
        />
      </label>
      <button type="submit" className="il-botao">
        Garantir meu endereço
      </button>
      {aviso ? (
        <p className="il-aviso" role="alert">
          {aviso}
        </p>
      ) : null}
    </form>
  );
}
