#!/usr/bin/env python3
"""Prova de ponta a ponta do MCP da Equipe, via HTTPS, com o cliente MCP
oficial. O token é lido de /tmp/TOKEN-MCP-INOVALINK-EQUIPE.txt e nunca
impresso."""
import asyncio
import json
import os
import sys

from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client

URL = "https://app.inovavitrine.online/mcp-equipe"
TOKEN = open(os.environ.get(
    "TOKEN_FILE", "/tmp/TOKEN-MCP-INOVALINK-EQUIPE.txt")).read().strip()


def show(step, result):
    payload = None
    if getattr(result, "content", None):
        payload = result.content[0].text
    print(f"--- {step}: isError={result.isError}")
    if payload:
        try:
            print(json.dumps(json.loads(payload), ensure_ascii=False, indent=1)[:1200])
        except Exception:
            print(payload[:1200])
    return payload


async def main():
    headers = {"Authorization": f"Bearer {TOKEN}"}
    async with streamablehttp_client(URL, headers=headers) as (read, write, _):
        async with ClientSession(read, write) as session:
            await session.initialize()
            tools = await session.list_tools()
            print("TOOLS:", sorted(t.name for t in tools.tools))

            show("listar_temas", await session.call_tool("listar_temas", {}))
            show("criar_pagina", await session.call_tool("criar_pagina", {
                "slug": "x-teste-mcp", "titulo": "Teste MCP Equipe",
                "tema": "Editorial Paper",
                "bio": "Página de prova do MCP da equipe (será apagada)."}))
            show("adicionar_link 1", await session.call_tool("adicionar_link", {
                "slug": "x-teste-mcp", "titulo": "WhatsApp da loja",
                "url": "https://wa.me/5543998073435", "icone": "whatsapp"}))
            show("adicionar_link 2", await session.call_tool("adicionar_link", {
                "slug": "x-teste-mcp", "titulo": "Instagram",
                "url": "https://www.instagram.com/inovaishop",
                "icone": "instagram"}))
            show("editar_pagina (troca tema)", await session.call_tool(
                "editar_pagina", {"slug": "x-teste-mcp", "tema": "Pastel Soft"}))
            show("publicar_pagina", await session.call_tool(
                "publicar_pagina", {"slug": "x-teste-mcp"}))
            payload = show("ler_pagina", await session.call_tool(
                "ler_pagina", {"slug": "x-teste-mcp"}))
            data = json.loads(payload)
            assert data["tema"] == "Pastel Soft", data["tema"]
            assert data["publicada"] is True
            assert len(data["links"]) == 2, data["links"]
            assert [l["titulo"] for l in data["links"]] == [
                "WhatsApp da loja", "Instagram"]
            print("ASSERTIONS ler_pagina: OK (tema Pastel Soft, publicada, 2 links)")

            neg = await session.call_tool("ler_pagina", {"slug": "pontes"})
            print(f"--- escopo (ler 'pontes', de outro dono): isError={neg.isError} "
                  "(esperado True)")
            assert neg.isError

            show("apagar_pagina", await session.call_tool(
                "apagar_pagina", {"slug": "x-teste-mcp"}))
            show("listar_paginas (final)", await session.call_tool(
                "listar_paginas", {}))
            gone = await session.call_tool("ler_pagina", {"slug": "x-teste-mcp"})
            print(f"--- ler_pagina após apagar: isError={gone.isError} (esperado True)")
            assert gone.isError

            # --- 13 modelos: definir_modelo / ler_modelo (Bento e Inova Link) ---
            assert {"definir_modelo", "ler_modelo"} <= {t.name for t in tools.tools}
            await session.call_tool("criar_pagina", {
                "slug": "x-teste-modelo", "titulo": "Teste modelo"})
            r = await session.call_tool("definir_modelo", {
                "slug": "x-teste-modelo", "modelo": "bento", "config": {
                    "profile": {"name": "Prova"},
                    "blocks": [{"id": "a", "type": "TEXT", "title": "Oi",
                                "colSpan": 2, "rowSpan": 1}]}})
            assert not r.isError, r
            r = await session.call_tool("definir_modelo", {
                "slug": "x-teste-modelo", "modelo": "inova-link", "config": {
                    "nome": "Prova", "links": [
                        {"titulo": "Zap", "url": "https://wa.me/5543998073435"}]}})
            assert not r.isError, r
            ruim = await session.call_tool("definir_modelo", {
                "slug": "x-teste-modelo", "modelo": "inova-link", "config": {
                    "nome": "Prova", "links": [
                        {"titulo": "X", "url": "javascript:alert(1)"}]}})
            assert ruim.isError
            lido = json.loads((await session.call_tool(
                "ler_modelo", {"slug": "x-teste-modelo"})).content[0].text)
            assert lido["modelo"] == "inova-link" and lido["renderiza_no_modelo"]
            await session.call_tool("apagar_pagina", {"slug": "x-teste-modelo"})
            print("PROVA MODELOS: OK")
            print("PROVA COMPLETA: OK")


if __name__ == "__main__":
    asyncio.run(main())
    sys.exit(0)
