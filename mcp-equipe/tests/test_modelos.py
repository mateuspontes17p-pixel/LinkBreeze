"""Validação dos dois formatos que os editores enviam no Publicar."""
import json

import pytest

import modelos

PNG = "data:image/png;base64,iVBORw0KGgo="


def bento_ok():
    return {
        "profile": {"name": "Mateus", "bio": "Loja", "avatarUrl": PNG, "theme": "light"},
        "blocks": [
            {"id": "a", "type": "LINK", "title": "Loja", "content": "https://exemplo.com",
             "colSpan": 3, "rowSpan": 2, "gridColumn": 1, "gridRow": 1,
             "customBackground": "linear-gradient(#fff, #eee)", "textColor": "text-black"},
            {"id": "b", "type": "TEXT", "title": "Oi", "colSpan": 2, "rowSpan": 1},
        ],
        "gridVersion": 3,  # extra do OpenBento: sai na normalização
    }


def lista_ok():
    return {
        "modelo": "lista", "versao": 2, "nome": "Mateus", "arroba": "@mateus", "foto": PNG,
        "textos": True,
        "fundo": {"imagem": "", "escurecer": 20, "desfoque": 0},
        "links": [
            {"titulo": "Loja", "descricao": "", "url": "https://exemplo.com",
             "icone": "loja", "imagem": "", "grupo": "website"},
            {"titulo": "Zap", "url": "https://wa.me/5543998073435", "icone": "whatsapp"},
        ],
    }


def test_bento_valido_normaliza():
    r = modelos.validar_config("bento", bento_ok())
    assert r["modelo"] == "bento"
    assert "gridVersion" not in r["config"]
    assert r["config"]["profile"]["primaryColor"] == "gray"  # padrão
    assert len(r["config"]["blocks"]) == 2
    assert json.loads(r["json"]) == r["config"]
    assert modelos.resumo("bento", r["config"])["tipos"] == {"LINK": 1, "TEXT": 1}


def test_bento_formato_do_editor_cores_e_midia():
    c = bento_ok()
    c["blocks"][0].update(color="bg-red-500", textColor="text-[#1B2A24]", mediaPosition={"x": 30, "y": 70})
    c["blocks"][1].update(color="bg-gradient-to-br from-orange-400 to-rose-400", textColor="text-brand")
    c["profile"]["avatarStyle"] = {"shape": "rounded", "shadow": True, "border": True, "borderColor": "#ffffff", "borderWidth": 4}
    r = modelos.validar_config("bento", c)
    assert r["config"]["blocks"][0]["color"] == "bg-red-500"
    assert r["config"]["blocks"][0]["mediaPosition"] == {"x": 30, "y": 70}
    for ruim in ("bg-red-500; background:url(x)", "url(http://x/y.png)", "red"):
        c2 = bento_ok()
        c2["blocks"][0]["color"] = ruim
        with pytest.raises(ValueError, match="Configuração inválida"):
            modelos.validar_config("bento", c2)


def test_lista_valida_com_padroes():
    r = modelos.validar_config("inova-link", lista_ok())
    assert r["config"]["links"][1]["grupo"] == "socialnetwork"
    assert r["config"]["links"][1]["descricao"] == ""
    assert modelos.resumo("inova-link", r["config"]) == {"nome": "Mateus", "arroba": "@mateus", "links": 2}


def test_aceita_json_como_texto():
    r = modelos.validar_config("inova-link", json.dumps(lista_ok()))
    assert r["config"]["nome"] == "Mateus"


@pytest.mark.parametrize("mexe", [
    lambda c: c["links"][0].update(url="javascript:alert(1)"),
    lambda c: c["links"][0].update(icone="tiktokzao"),
    lambda c: c.update(foto="data:image/svg+xml;base64,PHN2Zz4="),
    lambda c: c.update(nome=""),
    lambda c: c.update(links=c["links"] * 20),
])
def test_lista_recusa(mexe):
    c = lista_ok()
    mexe(c)
    with pytest.raises(ValueError, match="Configuração inválida"):
        modelos.validar_config("inova-link", c)


@pytest.mark.parametrize("mexe", [
    lambda c: c["blocks"][0].update(type="IFRAME"),
    lambda c: c["blocks"][0].update(colSpan=10),
    lambda c: c["blocks"][0].update(customBackground="url(http://x/y.png)"),
    lambda c: c["blocks"][0].update(customBackground="red; background:blue"),
    lambda c: c["blocks"][0].update(imageUrl="javascript:alert(1)"),
    lambda c: c["profile"].update(avatarUrl="data:image/svg+xml;base64,PHN2Zz4="),
    lambda c: c["profile"].update(backgroundColor="url(x)"),
    lambda c: c.update(blocks=c["blocks"] * 150),
])
def test_bento_recusa(mexe):
    c = bento_ok()
    mexe(c)
    with pytest.raises(ValueError, match="Configuração inválida"):
        modelos.validar_config("bento", c)


def test_modelo_desconhecido_e_formato_trocado():
    with pytest.raises(ValueError, match="Modelo desconhecido"):
        modelos.validar_config("mosaico", lista_ok())
    with pytest.raises(ValueError):  # config da lista não vale como bento
        modelos.validar_config("bento", lista_ok())
    with pytest.raises(ValueError):
        modelos.validar_config("inova-link", bento_ok())


def test_grande_demais():
    c = lista_ok()
    c["links"] = [{"titulo": "x", "url": "https://a.com", "imagem": "data:image/png;base64," + "A" * 340_000}
                  for _ in range(6)]
    with pytest.raises(ValueError, match="grande demais"):
        modelos.validar_config("inova-link", c)


def test_ler_config_guardada():
    ok = modelos.validar_config("inova-link", lista_ok())["json"]
    assert modelos.ler_config_guardada("inova-link", ok)["modelo"] == "inova-link"
    assert modelos.ler_config_guardada("inova-link", None) is None
    assert modelos.ler_config_guardada("inova-link", "{quebrado") is None
    assert modelos.ler_config_guardada("bento", ok) is None
