"""definir_modelo e ler_modelo contra um banco falso em memória."""
import json

import pytest

import server
from test_modelos import bento_ok, lista_ok


class BancoFalso:
    def __init__(self):
        self.pagina = {"id": 7, "slug": "mateus-lista", "title": "T", "bio": "", "theme_id": None,
                       "user_id": 1, "is_published": False, "model": "inova-link", "model_config": None}
        self.consultas = []

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False

    def cursor(self):
        return Cursor(self)

    def commit(self):
        pass


class Cursor:
    def __init__(self, banco):
        self.b = banco
        self.linha = None

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False

    def execute(self, sql, params=()):
        self.b.consultas.append((sql, params))
        s = " ".join(sql.split())
        if s.startswith("SELECT id FROM inovalink.users"):
            self.linha = {"id": 1}
        elif s.startswith("SELECT * FROM inovalink.pages WHERE slug"):
            p = self.b.pagina
            self.linha = p if (params[0] == p["slug"] and params[1] == p["user_id"]) else None
        elif s.startswith("UPDATE inovalink.pages SET model"):
            self.b.pagina["model"], self.b.pagina["model_config"] = params[0], params[1]
            self.linha = self.b.pagina
        elif s.startswith("SELECT count(*)"):
            self.linha = {"n": 0}
        else:
            self.linha = None

    def fetchone(self):
        return self.linha


@pytest.fixture
def banco(monkeypatch):
    b = BancoFalso()
    monkeypatch.setattr(server, "_conn", lambda: b)
    return b


def test_ferramentas_novas_no_tools_list():
    import asyncio
    nomes = {t.name for t in asyncio.run(server.mcp.list_tools())}
    assert {"definir_modelo", "ler_modelo"} <= nomes
    # as 11 existentes seguem
    assert {"criar_pagina", "adicionar_link", "publicar_pagina", "listar_temas"} <= nomes


def test_definir_bento_grava_e_le(banco):
    out = server.definir_modelo("mateus-lista", "bento", bento_ok())
    assert out["modelo"] == "bento"
    assert out["resumo"]["blocos"] == 2
    assert banco.pagina["model"] == "bento"
    assert "gridVersion" not in json.loads(banco.pagina["model_config"])
    lido = server.ler_modelo("mateus-lista")
    assert lido["modelo"] == "bento" and lido["renderiza_no_modelo"] is True
    assert "config" not in lido
    assert server.ler_modelo("mateus-lista", incluir_config=True)["config"]["profile"]["name"] == "Mateus"


def test_definir_lista(banco):
    out = server.definir_modelo("mateus-lista", "inova-link", lista_ok())
    assert out["modelo"] == "inova-link" and out["resumo"]["links"] == 2
    assert json.loads(banco.pagina["model_config"])["nome"] == "Mateus"


def test_invalida_nao_grava(banco):
    c = lista_ok()
    c["links"][0]["url"] = "javascript:alert(1)"
    with pytest.raises(ValueError, match="Configuração inválida"):
        server.definir_modelo("mateus-lista", "inova-link", c)
    assert banco.pagina["model_config"] is None
    assert not any("UPDATE" in q for q, _ in banco.consultas)


def test_escopo_so_paginas_da_equipe(banco):
    with pytest.raises(ValueError, match="não encontrada"):
        server.definir_modelo("pontes", "bento", bento_ok())
    with pytest.raises(ValueError, match="não encontrada"):
        server.ler_modelo("pontes")


def test_ler_sem_config_e_config_quebrada(banco):
    assert server.ler_modelo("mateus-lista")["tem_config"] is False
    banco.pagina["model_config"] = "{quebrado"
    lido = server.ler_modelo("mateus-lista")
    assert lido["renderiza_no_modelo"] is False and "aviso" in lido
