"""
Validação das configurações dos dois modelos de página dos editores
(Bento e Inova Link/lista), NO MESMO PADRÃO do painel.

Espelho de src/lib/inova/modelo-pagina.ts (zod). Se um lado mudar, o outro
muda junto. Contrato: docs/inova-link/CONTRATO-EDITORES.md.

Tudo que chega aqui é tratado como não confiável: tamanho limitado, só URL
https/http/relativa, imagens só png/jpeg/webp em base64 e cores/fundos CSS
simples (sem url(), ';' ou chaves).
"""
import json
import re
from typing import Annotated, Literal, Optional, Union

from pydantic import AfterValidator, BaseModel, Field, StringConstraints, ValidationError

MODELOS = ("bento", "inova-link")
TAMANHO_MAXIMO_CONFIG = 1_500_000

TIPOS_BLOCO_BENTO = ("LINK", "TEXT", "MEDIA", "SOCIAL", "SOCIAL_ICON", "MAP", "SPACER")
ICONES_LISTA = ("instagram", "whatsapp", "youtube", "facebook", "pinterest",
                "tiktok", "x", "loja", "proprio")

_RE_URL_RELATIVA = re.compile(r"/[^/]")
_RE_URL_ABSOLUTA = re.compile(r"https?://", re.I)
_RE_IMAGEM = re.compile(r"data:image/(png|jpeg|webp);base64,[a-z0-9+/=]+", re.I)
_RE_HEX = re.compile(r"#[0-9a-f]{3,8}", re.I)
_RE_FUNCAO = re.compile(r"(rgb|hsl)a?\([\d\s.,%/-]+\)", re.I)
_RE_NOME = re.compile(r"[a-z]{3,20}", re.I)
_RE_DEGRADE = re.compile(r"(linear|radial)-gradient\([#a-z0-9\s.,%()/-]+\)", re.I)
_RE_CLASSE_FUNDO = re.compile(r"bg-[a-z0-9\[\]#-]+(\s+(from|via|to)-[a-z0-9\[\]#-]+){0,3}", re.I)
_RE_CLASSE_TEXTO = re.compile(r"text-[a-z0-9\[\]#-]+", re.I)
_RE_PROIBIDO = re.compile(r"url\s*\(|expression|;|[{}<>\\]", re.I)


def _url_segura(v: str) -> str:
    if _RE_URL_RELATIVA.match(v) or _RE_URL_ABSOLUTA.match(v):
        return v
    raise ValueError("URL precisa ser https://, http:// ou caminho do site")


def _imagem_dados(v: str) -> str:
    if len(v) > 350_000:
        raise ValueError("Imagem grande demais")
    if not _RE_IMAGEM.fullmatch(v):
        raise ValueError("Imagem inválida")
    return v


def _cor_css(v: str) -> str:
    if _RE_HEX.fullmatch(v) or _RE_FUNCAO.fullmatch(v) or _RE_NOME.fullmatch(v):
        return v
    raise ValueError("Cor inválida")


def _fundo_css(v: str) -> str:
    if _RE_PROIBIDO.search(v):
        raise ValueError("Fundo inválido")
    if (_RE_HEX.fullmatch(v) or _RE_FUNCAO.fullmatch(v) or _RE_NOME.fullmatch(v)
            or _RE_DEGRADE.fullmatch(v)):
        return v
    raise ValueError("Fundo inválido")


def _classe_fundo(v: str) -> str:
    if len(v) > 120 or not _RE_CLASSE_FUNDO.fullmatch(v):
        raise ValueError("Cor inválida")
    return v


def _classe_texto(v: str) -> str:
    if len(v) > 40 or not _RE_CLASSE_TEXTO.fullmatch(v):
        raise ValueError("Cor de texto inválida")
    return v


UrlSegura = Annotated[str, StringConstraints(max_length=2048), AfterValidator(_url_segura)]
ImagemDados = Annotated[str, AfterValidator(_imagem_dados)]
ImagemSegura = Union[UrlSegura, ImagemDados]
ImagemOuVazia = Union[Literal[""], ImagemSegura]
FotoOuVazia = Union[Literal[""], ImagemDados]
CorCss = Annotated[str, StringConstraints(max_length=120), AfterValidator(_cor_css)]
FundoCss = Annotated[str, StringConstraints(max_length=400), AfterValidator(_fundo_css)]


def _texto(maximo: int):
    return Annotated[str, StringConstraints(max_length=maximo)]


# ───────────── Bento (OpenBento) ─────────────
class PosicaoMidia(BaseModel):
    x: Annotated[float, Field(ge=0, le=100)]
    y: Annotated[float, Field(ge=0, le=100)]


class BlocoBento(BaseModel):
    id: Annotated[str, StringConstraints(min_length=1, max_length=80)]
    type: Literal["LINK", "TEXT", "MEDIA", "SOCIAL", "SOCIAL_ICON", "MAP", "SPACER"]
    title: Optional[_texto(200)] = None
    content: Optional[_texto(2048)] = None
    subtext: Optional[_texto(400)] = None
    imageUrl: Optional[ImagemOuVazia] = None
    colSpan: Annotated[int, Field(strict=True, ge=1, le=9)]
    rowSpan: Annotated[int, Field(strict=True, ge=1, le=50)]
    gridColumn: Optional[Annotated[int, Field(strict=True, ge=1, le=9)]] = None
    gridRow: Optional[Annotated[int, Field(strict=True, ge=1, le=500)]] = None
    customBackground: Optional[FundoCss] = None
    color: Optional[Annotated[str, AfterValidator(_classe_fundo)]] = None
    textColor: Optional[Annotated[str, AfterValidator(_classe_texto)]] = None
    mediaPosition: Optional["PosicaoMidia"] = None
    socialPlatform: Optional[_texto(40)] = None
    socialHandle: Optional[_texto(200)] = None


class AvatarStyleBento(BaseModel):
    shape: Optional[Literal["circle", "square", "rounded"]] = None
    shadow: Optional[bool] = None
    border: Optional[bool] = None
    borderColor: Optional[CorCss] = None
    borderWidth: Optional[Annotated[float, Field(ge=0, le=12)]] = None


class PerfilBento(BaseModel):
    name: _texto(120)
    bio: _texto(600) = ""
    avatarUrl: ImagemOuVazia = ""
    theme: Literal["light", "dark"] = "light"
    primaryColor: _texto(40) = "gray"
    backgroundColor: Optional[CorCss] = None
    backgroundImage: Optional[ImagemOuVazia] = None
    backgroundBlur: Optional[Annotated[float, Field(ge=0, le=40)]] = None
    avatarStyle: Optional[AvatarStyleBento] = None


class BentoConfig(BaseModel):
    profile: PerfilBento
    blocks: Annotated[list[BlocoBento], Field(max_length=200)]


# ───────────── Inova Link (lista, Linkfolio) ─────────────
class FundoLista(BaseModel):
    imagem: FotoOuVazia = ""
    escurecer: Annotated[float, Field(ge=0, le=80)] = 20
    desfoque: Annotated[float, Field(ge=0, le=30)] = 0


class LinkLista(BaseModel):
    titulo: _texto(80)
    descricao: _texto(140) = ""
    url: UrlSegura
    icone: Literal["instagram", "whatsapp", "youtube", "facebook", "pinterest",
                   "tiktok", "x", "loja", "proprio"] = "loja"
    imagem: FotoOuVazia = ""
    grupo: Literal["socialnetwork", "website", "project"] = "socialnetwork"


class ListaConfig(BaseModel):
    modelo: Optional[Literal["lista"]] = None
    versao: Optional[Annotated[int, Field(strict=True)]] = None
    nome: Annotated[str, StringConstraints(min_length=1, max_length=80)]
    arroba: _texto(60) = ""
    foto: FotoOuVazia = ""
    textos: bool = True
    fundo: Optional[FundoLista] = None
    links: Annotated[list[LinkLista], Field(max_length=30)]


def validar_config(modelo, bruto) -> dict:
    """Valida a configuração de um editor. Devolve {'modelo', 'config', 'json'}
    com a config já normalizada (campos desconhecidos saem, padrões entram),
    igual ao que o painel grava. Levanta ValueError com mensagem clara."""
    if modelo not in MODELOS:
        raise ValueError(f"Modelo desconhecido: use 'bento' ou 'inova-link'.")
    if isinstance(bruto, str):
        try:
            bruto = json.loads(bruto)
        except json.JSONDecodeError:
            raise ValueError("Configuração ilegível: o texto não é um JSON válido.")
    if not isinstance(bruto, dict):
        raise ValueError("Configuração precisa ser um objeto JSON.")
    try:
        tamanho = len(json.dumps(bruto, separators=(",", ":"), ensure_ascii=False))
    except (TypeError, ValueError):
        raise ValueError("Configuração ilegível.")
    if tamanho == 0 or tamanho > TAMANHO_MAXIMO_CONFIG:
        raise ValueError("Configuração grande demais ou vazia (máx. 1.500.000 caracteres).")
    classe = BentoConfig if modelo == "bento" else ListaConfig
    try:
        obj = classe.model_validate(bruto)
    except ValidationError as e:
        erro = e.errors()[0]
        caminho = ".".join(str(p) for p in erro["loc"]) or "raiz"
        raise ValueError(f"Configuração inválida em {caminho}: {erro['msg']}")
    dados = obj.model_dump(exclude_none=True)
    return {
        "modelo": modelo,
        "config": dados,
        "json": json.dumps(dados, ensure_ascii=False, separators=(",", ":")),
    }


def ler_config_guardada(modelo, texto):
    """Lê o JSON guardado no banco. None se não houver ou estiver estragado."""
    if not texto:
        return None
    try:
        return validar_config(modelo, json.loads(texto))
    except (ValueError, TypeError):
        return None


def resumo(modelo: str, config: dict) -> dict:
    """Resumo curto da configuração (sem as imagens em base64)."""
    if modelo == "bento":
        blocos = config.get("blocks", [])
        tipos: dict = {}
        for b in blocos:
            tipos[b["type"]] = tipos.get(b["type"], 0) + 1
        return {"nome": config["profile"]["name"], "blocos": len(blocos), "tipos": tipos}
    return {
        "nome": config["nome"],
        "arroba": config.get("arroba", ""),
        "links": len(config.get("links", [])),
    }
