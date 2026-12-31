#!/usr/bin/env python3
"""
Inova Link MCP — Equipe (Grok C1/C2/C3).

Servidor MCP (HTTP, stateless) que deixa a equipe escrever nas páginas do
Inova Link de TESTE (fork LinkBreeze em app.inovavitrine.online, Postgres
schema `inovalink`) SEM login no painel.

Escopo duro: todas as páginas pertencem ao usuário-dono `equipe-x` (linha
em inovalink.users com senha inutilizável — ninguém faz login com ela).
Nenhuma ferramenta lê ou escreve página de outro dono.

Autenticação: Bearer token (variável de ambiente MCP_TOKEN), comparado em
tempo constante. O token vive só no cofre (Dropbox /COMANDOS/
TOKEN-MCP-INOVALINK-EQUIPE.txt) e no ambiente deste container.

Uso: python server.py   (sobe HTTP em 0.0.0.0:3013, path /mcp-equipe)
Env: DATABASE_URL (Postgres do fork), MCP_TOKEN.
"""
import hmac
import os
import re
import sys

import psycopg
import uvicorn
from psycopg.rows import dict_row

from mcp.server.fastmcp import FastMCP
from mcp.server.transport_security import TransportSecuritySettings

import modelos

DATABASE_URL = os.environ["DATABASE_URL"]
MCP_TOKEN = os.environ["MCP_TOKEN"]
OWNER_USERNAME = "equipe-x"
PORT = 3013
PATH = "/mcp-equipe"

RESERVED_SLUGS = {
    "login", "cadastro", "setup", "dashboard", "api", "invite", "admin",
    "mcp-equipe", "static", "_next", "logout", "register", "auth",
}
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")

mcp = FastMCP(
    "inova-link-equipe",
    host="0.0.0.0",
    port=PORT,
    streamable_http_path=PATH,
    stateless_http=True,
    json_response=True,
    transport_security=TransportSecuritySettings(
        enable_dns_rebinding_protection=True,
        allowed_hosts=[
            "app.inovavitrine.online", "app.inovavitrine.online:*",
            "localhost", "localhost:*", "127.0.0.1", "127.0.0.1:*",
        ],
        allowed_origins=["http://*", "https://*"],
    ),
)


# ---------- banco / escopo ----------
def _conn():
    return psycopg.connect(DATABASE_URL, row_factory=dict_row)


def _owner_id(cur) -> int:
    cur.execute("SELECT id FROM inovalink.users WHERE username = %s",
                (OWNER_USERNAME,))
    row = cur.fetchone()
    if not row:
        raise ValueError("Dono equipe-x não encontrado no banco (setup incompleto).")
    return row["id"]


def _get_page(cur, slug: str) -> dict:
    oid = _owner_id(cur)
    cur.execute(
        "SELECT * FROM inovalink.pages WHERE slug = %s AND user_id = %s",
        (slug, oid))
    page = cur.fetchone()
    if not page:
        raise ValueError(
            f"Página '{slug}' não encontrada nas páginas da equipe. "
            "Use listar_paginas pra ver as que existem.")
    return page


def _resolve_tema(cur, tema) -> int:
    """tema = id numérico (int ou texto) ou nome exato do tema no banco."""
    if tema is None or str(tema).strip() == "":
        raise ValueError("Tema vazio. Use listar_temas pra ver os temas reais.")
    t = str(tema).strip()
    if t.isdigit():
        cur.execute("SELECT id, name FROM inovalink.themes WHERE id = %s", (int(t),))
    else:
        cur.execute(
            "SELECT id, name FROM inovalink.themes WHERE lower(name) = lower(%s)",
            (t,))
    row = cur.fetchone()
    if not row:
        cur.execute("SELECT id, name FROM inovalink.themes ORDER BY id")
        validos = ", ".join(f"{r['id']}={r['name']}" for r in cur.fetchall())
        raise ValueError(f"Tema '{tema}' não existe. Temas reais: {validos}")
    return row["id"]


def _page_out(cur, page: dict) -> dict:
    tema_nome = None
    if page.get("theme_id"):
        cur.execute("SELECT name FROM inovalink.themes WHERE id = %s",
                    (page["theme_id"],))
        r = cur.fetchone()
        tema_nome = r["name"] if r else None
    cur.execute(
        "SELECT count(*) AS n FROM inovalink.links WHERE page_id = %s",
        (page["id"],))
    n = cur.fetchone()["n"]
    return {
        "slug": page["slug"],
        "titulo": page["title"],
        "bio": page["bio"],
        "tema_id": page.get("theme_id"),
        "tema": tema_nome,
        "publicada": page["is_published"],
        "modelo": page.get("model") or "inova-link",
        "total_links": n,
        "url_publica": f"https://app.inovavitrine.online/{page['slug']}",
    }


def _link_out(link: dict) -> dict:
    return {
        "id": link["id"],
        "titulo": link["title"],
        "url": link["url"],
        "icone": link["icon"],
        "ordem": link["order_index"],
        "ativo": link["is_active"],
    }


# ---------- ferramentas ----------
@mcp.tool()
def listar_paginas() -> list:
    """Lista as páginas da equipe (slug, título, tema, publicada, nº de links)."""
    with _conn() as c, c.cursor() as cur:
        oid = _owner_id(cur)
        cur.execute(
            "SELECT * FROM inovalink.pages WHERE user_id = %s ORDER BY id", (oid,))
        return [_page_out(cur, p) for p in cur.fetchall()]


@mcp.tool()
def listar_temas() -> list:
    """Lista os temas REAIS do banco (id e nome). Use o id ou o nome exato
    ao criar/editar páginas — não invente tema."""
    with _conn() as c, c.cursor() as cur:
        cur.execute("SELECT id, name FROM inovalink.themes ORDER BY id")
        return [{"id": r["id"], "nome": r["name"]} for r in cur.fetchall()]


@mcp.tool()
def criar_pagina(slug: str, titulo: str, tema: str = "", bio: str = "") -> dict:
    """Cria uma página nova da equipe (nasce DESPUBLICADA; use
    publicar_pagina quando estiver pronta).

    slug: endereço da página (minúsculas, números e hífen; ex.: 'loja-da-maria').
    tema: id ou nome exato de listar_temas (vazio = sem tema)."""
    slug = slug.strip().lower()
    if not (2 <= len(slug) <= 63) or not SLUG_RE.match(slug):
        raise ValueError(
            "Slug inválido: use 2–63 caracteres, só minúsculas, números e hífen.")
    if slug in RESERVED_SLUGS:
        raise ValueError(f"Slug '{slug}' é reservado pelo sistema.")
    if not titulo.strip():
        raise ValueError("Título não pode ser vazio.")
    with _conn() as c, c.cursor() as cur:
        oid = _owner_id(cur)
        cur.execute("SELECT user_id FROM inovalink.pages WHERE slug = %s", (slug,))
        clash = cur.fetchone()
        if clash:
            if clash["user_id"] == oid:
                raise ValueError(f"Já existe uma página da equipe com slug '{slug}'.")
            raise ValueError(
                f"Slug '{slug}' já está em uso por outra conta. Escolha outro.")
        theme_id = _resolve_tema(cur, tema) if str(tema).strip() else None
        cur.execute(
            "INSERT INTO inovalink.pages (slug, title, bio, theme_id, user_id, "
            "is_published) VALUES (%s, %s, %s, %s, %s, false) RETURNING *",
            (slug, titulo.strip(), bio, theme_id, oid))
        page = cur.fetchone()
        c.commit()
        return _page_out(cur, page)


@mcp.tool()
def editar_pagina(slug: str, titulo: str = None, bio: str = None,
                  tema: str = None) -> dict:
    """Edita título, bio e/ou tema de uma página da equipe.
    Só muda o que vier preenchido."""
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        sets, params = [], []
        if titulo is not None:
            if not titulo.strip():
                raise ValueError("Título não pode ser vazio.")
            sets.append("title = %s")
            params.append(titulo.strip())
        if bio is not None:
            sets.append("bio = %s")
            params.append(bio)
        if tema is not None:
            sets.append("theme_id = %s")
            params.append(_resolve_tema(cur, tema))
        if not sets:
            raise ValueError("Nada pra editar: informe titulo, bio ou tema.")
        params.append(page["id"])
        cur.execute(
            f"UPDATE inovalink.pages SET {', '.join(sets)} WHERE id = %s "
            "RETURNING *", params)
        page = cur.fetchone()
        c.commit()
        return _page_out(cur, page)


@mcp.tool()
def ler_pagina(slug: str) -> dict:
    """Lê a página inteira: dados, tema e todos os links na ordem."""
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        out = _page_out(cur, page)
        cur.execute(
            "SELECT * FROM inovalink.links WHERE page_id = %s "
            "ORDER BY order_index, id", (page["id"],))
        out["links"] = [_link_out(l) for l in cur.fetchall()]
        return out


@mcp.tool()
def adicionar_link(slug: str, titulo: str, url: str, icone: str = "") -> dict:
    """Adiciona um link ao fim da página. icone é opcional (nome do ícone,
    ex.: 'instagram', 'whatsapp'); sem ícone, o sistema detecta pelo endereço."""
    if not titulo.strip():
        raise ValueError("Título do link não pode ser vazio.")
    if not re.match(r"^https?://", url.strip()):
        raise ValueError("URL do link precisa começar com http:// ou https://")
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        cur.execute(
            "SELECT coalesce(max(order_index), -1) + 1 AS nxt "
            "FROM inovalink.links WHERE page_id = %s", (page["id"],))
        nxt = cur.fetchone()["nxt"]
        if icone.strip():
            cur.execute(
                "INSERT INTO inovalink.links (page_id, order_index, type, title, "
                "url, icon, icon_mode, auto_icon) VALUES (%s, %s, 'url', %s, %s, "
                "%s, 'manual', false) RETURNING *",
                (page["id"], nxt, titulo.strip(), url.strip(), icone.strip()))
        else:
            cur.execute(
                "INSERT INTO inovalink.links (page_id, order_index, type, title, "
                "url) VALUES (%s, %s, 'url', %s, %s) RETURNING *",
                (page["id"], nxt, titulo.strip(), url.strip()))
        link = cur.fetchone()
        c.commit()
        return _link_out(link)


@mcp.tool()
def editar_link(slug: str, link_id: int, titulo: str = None, url: str = None,
                icone: str = None) -> dict:
    """Edita um link da página (pelo id de ler_pagina/listar).
    Só muda o que vier preenchido."""
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        cur.execute(
            "SELECT * FROM inovalink.links WHERE id = %s AND page_id = %s",
            (link_id, page["id"]))
        if not cur.fetchone():
            raise ValueError(
                f"Link {link_id} não existe na página '{slug}'.")
        sets, params = [], []
        if titulo is not None:
            if not titulo.strip():
                raise ValueError("Título não pode ser vazio.")
            sets.append("title = %s")
            params.append(titulo.strip())
        if url is not None:
            if not re.match(r"^https?://", url.strip()):
                raise ValueError("URL precisa começar com http:// ou https://")
            sets.append("url = %s")
            params.append(url.strip())
        if icone is not None:
            sets.append("icon = %s")
            params.append(icone.strip())
            if icone.strip():
                sets.append("icon_mode = 'manual'")
                sets.append("auto_icon = false")
        if not sets:
            raise ValueError("Nada pra editar: informe titulo, url ou icone.")
        params.append(link_id)
        cur.execute(
            f"UPDATE inovalink.links SET {', '.join(sets)} WHERE id = %s "
            "RETURNING *", params)
        link = cur.fetchone()
        c.commit()
        return _link_out(link)


@mcp.tool()
def remover_link(slug: str, link_id: int) -> dict:
    """Remove um link da página (pelo id). Não tem desfazer."""
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        cur.execute(
            "DELETE FROM inovalink.links WHERE id = %s AND page_id = %s "
            "RETURNING *", (link_id, page["id"]))
        link = cur.fetchone()
        if not link:
            raise ValueError(f"Link {link_id} não existe na página '{slug}'.")
        c.commit()
        return {"removido": _link_out(link), "pagina": slug}


@mcp.tool()
def reordenar_links(slug: str, ordem_ids: list) -> dict:
    """Reordena os links da página. ordem_ids = ids de TODOS os links da
    página, na nova ordem desejada (veja os ids em ler_pagina)."""
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        cur.execute(
            "SELECT id FROM inovalink.links WHERE page_id = %s", (page["id"],))
        atuais = {r["id"] for r in cur.fetchall()}
        if set(ordem_ids) != atuais or len(ordem_ids) != len(atuais):
            raise ValueError(
                "ordem_ids precisa conter exatamente os ids atuais dos links "
                f"da página ({sorted(atuais)}), sem repetir.")
        for i, lid in enumerate(ordem_ids):
            cur.execute(
                "UPDATE inovalink.links SET order_index = %s WHERE id = %s",
                (i, lid))
        c.commit()
        return ler_pagina(slug)


@mcp.tool()
def publicar_pagina(slug: str) -> dict:
    """Publica a página (fica visível no endereço dela)."""
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        cur.execute(
            "UPDATE inovalink.pages SET is_published = true WHERE id = %s "
            "RETURNING *", (page["id"],))
        page = cur.fetchone()
        c.commit()
        return _page_out(cur, page)


@mcp.tool()
def despublicar_pagina(slug: str) -> dict:
    """Despublica a página (some do ar, mas continua existindo)."""
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        cur.execute(
            "UPDATE inovalink.pages SET is_published = false WHERE id = %s "
            "RETURNING *", (page["id"],))
        page = cur.fetchone()
        c.commit()
        return _page_out(cur, page)


@mcp.tool()
def apagar_pagina(slug: str) -> dict:
    """Apaga a página da equipe e todos os links dela. Não tem desfazer.
    Só apaga página da própria equipe."""
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        cur.execute(
            "DELETE FROM inovalink.links WHERE page_id = %s", (page["id"],))
        n_links = cur.rowcount
        cur.execute(
            "DELETE FROM inovalink.pages WHERE id = %s AND user_id = %s",
            (page["id"], _owner_id(cur)))
        c.commit()
        return {"apagada": slug, "links_removidos": n_links}


@mcp.tool()
def definir_modelo(slug: str, modelo: str, config: dict) -> dict:
    """Põe uma página da equipe num dos 2 modelos dos editores: 'bento'
    (OpenBento) ou 'inova-link' (editor da lista). Os 11 temas continuam
    sendo montados com criar_pagina + adicionar_link.

    config = o MESMO JSON que o editor envia no botão Publicar:
    - bento: {"profile": {"name": ..., "bio": ..., "avatarUrl": ...}, "blocks": [...]}
    - inova-link: {"nome": ..., "arroba": ..., "foto": ..., "links": [{"titulo",
      "url", "icone", "grupo"}]}.
    Valida no mesmo padrão do painel (só https/http, imagens png/jpeg/webp em
    base64, cores simples, limites de tamanho), grava model + model_config e a
    página passa a renderizar nesse modelo. Não publica sozinha: use
    publicar_pagina. Só escreve no painel DEV (páginas da equipe)."""
    validado = modelos.validar_config(modelo, config)
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        cur.execute(
            "UPDATE inovalink.pages SET model = %s, model_config = %s "
            "WHERE id = %s RETURNING *",
            (validado["modelo"], validado["json"], page["id"]))
        page = cur.fetchone()
        c.commit()
        out = _page_out(cur, page)
        out["resumo"] = modelos.resumo(validado["modelo"], validado["config"])
        return out


@mcp.tool()
def ler_modelo(slug: str, incluir_config: bool = False) -> dict:
    """Lê o modelo da página (bento ou inova-link) e um resumo da configuração
    gravada. Com incluir_config=true devolve também o JSON completo (pode ser
    grande, por causa das imagens)."""
    with _conn() as c, c.cursor() as cur:
        page = _get_page(cur, slug)
        modelo = page.get("model") or "inova-link"
        texto = page.get("model_config")
        out = {
            "slug": page["slug"],
            "modelo": modelo,
            "publicada": page["is_published"],
            "url_publica": f"https://app.inovavitrine.online/{page['slug']}",
            "tem_config": bool(texto),
        }
        if not texto:
            out["renderiza_no_modelo"] = False
            return out
        lida = modelos.ler_config_guardada(modelo, texto)
        out["renderiza_no_modelo"] = lida is not None
        if lida is None:
            out["aviso"] = ("A configuração gravada está inválida para este "
                            "modelo; a página aparece no formato comum.")
            return out
        out["resumo"] = modelos.resumo(modelo, lida["config"])
        if incluir_config:
            out["config"] = lida["config"]
        return out


# ---------- autenticação + subida ----------
class BearerAuthMiddleware:
    """ASGI puro: exige Authorization: Bearer <MCP_TOKEN> em tudo."""

    def __init__(self, app, token: str):
        self.app = app
        self.token = token

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            headers = {
                k.decode("latin-1").lower(): v.decode("latin-1")
                for k, v in scope.get("headers", [])
            }
            auth = headers.get("authorization", "")
            ok = auth.startswith("Bearer ") and hmac.compare_digest(
                auth[len("Bearer "):], self.token)
            if not ok:
                body = b'{"error":"unauthorized"}'
                await send({
                    "type": "http.response.start",
                    "status": 401,
                    "headers": [
                        [b"content-type", b"application/json"],
                        [b"content-length", str(len(body)).encode()],
                    ],
                })
                await send({"type": "http.response.body", "body": body})
                return
        await self.app(scope, receive, send)


if __name__ == "__main__":
    app = BearerAuthMiddleware(mcp.streamable_http_app(), MCP_TOKEN)
    uvicorn.run(app, host="0.0.0.0", port=PORT, log_level="info")
    sys.exit(0)
