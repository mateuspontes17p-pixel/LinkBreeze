/* eslint-disable @next/next/no-html-link-for-pages -- "Entrar" recarrega a página de propósito: a entrada passa pelo servidor. */
/**
 * Página de entrada do Inova Link, na mesma ordem de blocos da página oficial
 * do LinkBreeze (cabeçalho, chamada, temas, passos, recursos, player, troca de
 * link, portabilidade, comparação, dúvidas, chamada final e rodapé), com
 * código e textos nossos. Os textos são provisórios e podem ser editados aqui.
 */
import Image from "next/image";
import Link from "next/link";
import {
  BarChart3,
  CalendarClock,
  Contact,
  Link2,
  MessageCircle,
  Palette,
  Play,
  QrCode,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PREFIXO_ENDERECO } from "@/lib/inova/endereco";
import { TEMA_DA_MARCA } from "@/lib/inova/tema-da-conta";
import { PRESETS } from "@/lib/theme-presets";
import { resolveBackground, resolveThemeTokens } from "@/lib/theme-tokens";

const MENU = [
  { href: "#recursos", texto: "Recursos" },
  { href: "#modelos", texto: "Modelos" },
  { href: "#passos", texto: "Como funciona" },
  { href: "#duvidas", texto: "Dúvidas" },
];

const PASSOS = [
  {
    valor: "1",
    aba: "1. Criar conta",
    titulo: "Garanta seu endereço e crie a conta",
    texto: "Escolha o nome da sua loja, faça o cadastro e entre direto no seu painel para começar.",
  },
  {
    valor: "2",
    aba: "2. Montar",
    titulo: "Adicione o WhatsApp e seus links",
    texto: "Organize seus botões mais usados, a foto da loja, redes e destaques do jeito que a cliente entende rápido.",
  },
  {
    valor: "3",
    aba: "3. Compartilhar",
    titulo: "Escolha o visual e compartilhe",
    texto: "Defina um modelo, baixe o QR Code e coloque o endereço na bio do Instagram e no WhatsApp.",
  },
];

const LUGARES = ["Instagram", "WhatsApp", "TikTok", "Facebook", "YouTube", "Cartão de visita", "Embalagem", "Balcão"];

const RECURSOS = [
  {
    Icone: MessageCircle,
    titulo: "Botão direto pro seu WhatsApp",
    texto: "Sua cliente toca e já abre a conversa com o seu número, sem copiar telefone na mão.",
  },
  {
    Icone: QrCode,
    titulo: "QR Code para balcão e embalagens",
    texto: "Gere o QR Code da sua página no painel para cartões, sacolas, embalagens ou o balcão da loja.",
  },
  {
    Icone: BarChart3,
    titulo: "Saiba em que suas clientes clicam",
    texto: "Acompanhe visitas e cliques por botão direto no painel.",
  },
  {
    Icone: Palette,
    titulo: "Modelos prontos",
    texto: "Escolha o visual que combina com a sua loja e troque quando quiser, sem perder os links.",
  },
  {
    Icone: CalendarClock,
    titulo: "Links com data marcada",
    texto: "Deixe a promoção pronta para aparecer e sair no dia certo.",
  },
  {
    Icone: Contact,
    titulo: "Cartão de contato",
    texto: "Sua cliente salva o contato da loja na agenda com um toque.",
  },
];

const PLAYERS = ["YouTube", "Spotify", "Vimeo", "SoundCloud", "Bandcamp"];

const DE_ONDE = ["Linktree", "Bento", "Beacons", "Carrd", "Taplink", "Milkshake"];

const LEVA_JUNTO = [
  { Icone: Link2, titulo: "Um endereço só seu", texto: "O mesmo link vale para a bio, o WhatsApp e o material impresso." },
  { Icone: Palette, titulo: "Troque quando quiser", texto: "Mudou o produto ou a campanha? Edite no painel e a página muda na hora." },
  { Icone: BarChart3, titulo: "Seus cliques num lugar", texto: "Veja no painel o que as clientes mais abrem." },
];

const COMPARACAO = [
  "Todos os canais da loja num lugar só",
  "Visual com a cara da sua loja",
  "QR Code pronto para imprimir",
  "Contagem de visitas e cliques",
  "Link com data para aparecer e sair",
  "Cartão de contato para salvar",
];

const DUVIDAS = [
  {
    pergunta: "Preciso saber programar para criar minha página?",
    resposta: "Não. Você escolhe o endereço, cria sua conta e organiza tudo pelo painel.",
  },
  {
    pergunta: "Posso colocar meu WhatsApp em destaque?",
    resposta: "Sim. Dá para deixar o botão do WhatsApp no topo e marcado como destaque.",
  },
  {
    pergunta: "O Inova Link é gratuito?",
    resposta: "Sim. O Inova Link lança com cadastro aberto e sem cobrança.",
  },
  {
    pergunta: "Como funciona o QR Code da minha página?",
    resposta: "O painel gera o QR Code pronto para baixar e usar em sacolas, cartões, embalagens ou no balcão.",
  },
  {
    pergunta: "Posso trocar o visual depois?",
    resposta: "Sim. Entre no painel e escolha outro modelo sem perder os links já cadastrados.",
  },
  {
    pergunta: "O endereço funciona bem no Instagram e no WhatsApp?",
    resposta: "Sim. É um link curto, que abre direto na bio e nas mensagens.",
  },
];

function MiniaturaDeTema({ tema }: { tema: (typeof PRESETS)[number] }) {
  const { cssVars } = resolveThemeTokens(tema);
  const v = (nome: string) => cssVars[nome] ?? "";
  return (
    <figure className="w-36 shrink-0 snap-start">
      <div
        aria-hidden
        className="flex h-60 flex-col items-center gap-2 overflow-hidden rounded-xl border border-border p-3"
        style={{ background: resolveBackground(tema), fontFamily: v("--lb-font") }}
      >
        <span className="mt-2 size-9 rounded-full" style={{ background: v("--lb-accent") }} />
        <span className="text-xs font-semibold" style={{ color: v("--lb-text") }}>
          Sua loja
        </span>
        {["WhatsApp", "Instagram", "Catálogo"].map((rotulo) => (
          <span
            key={rotulo}
            className="w-full px-2 py-2 text-center text-[11px]"
            style={{
              background: v("--lb-card-bg"),
              color: v("--lb-text"),
              border: `${v("--lb-border-width")} solid ${v("--lb-card-border")}`,
              borderRadius: v("--lb-card-radius"),
              boxShadow: v("--lb-shadow"),
            }}
          >
            {rotulo}
          </span>
        ))}
      </div>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">{tema.name}</figcaption>
    </figure>
  );
}

function Marca() {
  return (
    <span className="flex items-center gap-2">
      <Image src="/icon-192.png" alt="" width={28} height={28} unoptimized />
      <span className="font-heading text-lg font-semibold">Inova Link</span>
    </span>
  );
}

function Titulo({ children, apoio }: { children: string; apoio?: string }) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center">
      <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{children}</h2>
      {apoio ? <p className="mt-3 text-muted-foreground">{apoio}</p> : null}
    </div>
  );
}

const SECAO = "mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-14";

export function PaginaInicial() {
  return (
    <div className="relative">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5">
          <Link href="/" aria-label="Inova Link, início">
            <Marca />
          </Link>
          <nav className="hidden gap-6 text-sm text-muted-foreground md:flex">
            {MENU.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-foreground">
                {item.texto}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" nativeButton={false} render={<a href="/login" />}>
              Entrar
            </Button>
            <Button nativeButton={false} render={<Link href="/cadastro" />}>
              Criar conta
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className={`${SECAO} text-center`}>
          <p className="text-sm font-medium text-muted-foreground">Feito para quem vende pelo WhatsApp</p>
          <h1 className="mx-auto mt-4 max-w-3xl font-heading text-3xl font-bold leading-tight sm:text-5xl">
            Todos os links da sua loja num lugar só, prontos pra chamar no WhatsApp.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-muted-foreground">
            Reúna WhatsApp, endereço, redes e seus principais produtos em uma página rápida e com a cara da sua loja.
            Escolha o visual, gere seu QR Code e acompanhe seus cliques direto no painel.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button size="lg" nativeButton={false} render={<Link href="/cadastro" />}>
              Criar minha conta
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<a href="/login" />}>
              Entrar
            </Button>
          </div>
          <form
            action="/cadastro"
            method="get"
            className="mx-auto mt-6 flex max-w-xl flex-col gap-2 rounded-xl border border-border bg-card p-3 text-left sm:flex-row sm:items-center"
          >
            <label htmlFor="handle" className="break-all text-sm text-muted-foreground">
              {PREFIXO_ENDERECO}
            </label>
            <Input
              id="handle"
              name="handle"
              placeholder="nomedasualoja"
              autoCapitalize="none"
              autoCorrect="off"
              className="min-w-0 flex-1"
            />
            <Button type="submit">Garantir meu endereço</Button>
          </form>
          <p className="mt-3 text-sm text-muted-foreground">Cadastro aberto, sem cobrança no lançamento.</p>
        </section>

        <section id="modelos" className={`${SECAO} pt-0`}>
          <div className="flex min-w-0 snap-x gap-4 overflow-x-auto pb-3">
            <MiniaturaDeTema tema={TEMA_DA_MARCA} />
            {PRESETS.map((tema) => (
              <MiniaturaDeTema key={tema.name} tema={tema} />
            ))}
          </div>
        </section>

        <section id="passos" className={SECAO}>
          <Titulo>Do zero ao link na bio em 3 passos simples</Titulo>
          <Tabs defaultValue="1" className="mx-auto max-w-2xl">
            <TabsList className="mx-auto">
              {PASSOS.map((p) => (
                <TabsTrigger key={p.valor} value={p.valor}>
                  {p.aba}
                </TabsTrigger>
              ))}
            </TabsList>
            {PASSOS.map((p) => (
              <TabsContent key={p.valor} value={p.valor}>
                <Card>
                  <CardHeader>
                    <CardTitle>{p.titulo}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-muted-foreground">{p.texto}</CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
          <ul className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2 text-sm">
            {LUGARES.map((lugar) => (
              <li key={lugar} className="rounded-md border border-border bg-card px-3 py-1">
                {lugar}
              </li>
            ))}
          </ul>
          <div className="mt-7 text-center">
            <Button variant="outline" nativeButton={false} render={<Link href="/cadastro" />}>
              Começar agora
            </Button>
          </div>
        </section>

        <section id="recursos" className={SECAO}>
          <Titulo>Tudo o que a sua loja precisa na bio, sem complicação</Titulo>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RECURSOS.map(({ Icone, titulo, texto }) => (
              <Card key={titulo}>
                <CardHeader>
                  <Icone className="size-6 text-primary" aria-hidden />
                  <CardTitle>{titulo}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">{texto}</CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className={SECAO}>
          <Titulo apoio="Sua cliente assiste ou ouve sem sair da página.">Cole um link e ele vira player</Titulo>
          <div
            aria-hidden
            className="mx-auto flex aspect-video max-w-2xl items-center justify-center rounded-xl border border-border bg-muted"
          >
            <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Play className="size-7" />
            </span>
          </div>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground">
            {PLAYERS.map((nome) => (
              <li key={nome}>{nome}</li>
            ))}
          </ul>
        </section>

        <section className={SECAO}>
          <Titulo apoio="Copie os links de onde você está hoje e cole no seu painel.">
            Já usa outro link na bio? Mude em poucos minutos
          </Titulo>
          <ul className="flex flex-wrap justify-center gap-3 text-sm font-medium">
            {DE_ONDE.map((nome) => (
              <li key={nome} className="rounded-md border border-border bg-card px-4 py-2">
                {nome}
              </li>
            ))}
          </ul>
        </section>

        <section className={SECAO}>
          <Titulo>Monte uma vez e use em todo lugar</Titulo>
          <div className="grid gap-4 md:grid-cols-3">
            {LEVA_JUNTO.map(({ Icone, titulo, texto }) => (
              <Card key={titulo}>
                <CardHeader>
                  <Icone className="size-6 text-primary" aria-hidden />
                  <CardTitle>{titulo}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">{texto}</CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className={SECAO}>
          <Titulo>Mais que um link solto na bio</Titulo>
          <div className="mx-auto max-w-2xl overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="p-3 font-semibold">Recurso</th>
                  <th className="p-3 text-center font-semibold">Inova Link</th>
                  <th className="p-3 text-center font-semibold">Link solto</th>
                </tr>
              </thead>
              <tbody>
                {COMPARACAO.map((item) => (
                  <tr key={item} className="border-b border-border last:border-0">
                    <td className="p-3">{item}</td>
                    <td className="p-3 text-center font-semibold text-primary">Sim</td>
                    <td className="p-3 text-center text-muted-foreground">Não</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="duvidas" className={SECAO}>
          <Titulo>Dúvidas frequentes</Titulo>
          <div className="mx-auto max-w-3xl divide-y divide-border rounded-xl border border-border bg-card">
            {DUVIDAS.map((d) => (
              <details key={d.pergunta} name="duvidas" className="p-4">
                <summary className="cursor-pointer font-medium">{d.pergunta}</summary>
                <p className="mt-2 text-muted-foreground">{d.resposta}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`${SECAO} text-center`}>
          <Titulo apoio="Garanta o endereço da sua loja, entre direto no painel e monte sua página com WhatsApp, QR Code e estatísticas.">
            Deixe o link da sua loja pronto para vender melhor hoje
          </Titulo>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" nativeButton={false} render={<Link href="/cadastro" />}>
              Criar minha conta agora
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<a href="/login" />}>
              Entrar
            </Button>
            <Button size="lg" variant="ghost" nativeButton={false} render={<a href="#duvidas" />}>
              Ver dúvidas
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-10 sm:grid-cols-3">
          <div>
            <Marca />
            <p className="mt-3 text-sm text-muted-foreground">A página de links da sua loja.</p>
          </div>
          <nav aria-label="Produto" className="flex flex-col gap-2 text-sm">
            <span className="font-semibold">Produto</span>
            {MENU.map((item) => (
              <a key={item.href} href={item.href} className="text-muted-foreground hover:text-foreground">
                {item.texto}
              </a>
            ))}
          </nav>
          <nav aria-label="Conta" className="flex flex-col gap-2 text-sm">
            <span className="font-semibold">Conta</span>
            <Link href="/cadastro" className="text-muted-foreground hover:text-foreground">
              Criar conta
            </Link>
            <a href="/login" className="text-muted-foreground hover:text-foreground">
              Entrar
            </a>
          </nav>
        </div>
        <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">© 2026 Inovai Shop</p>
      </footer>
    </div>
  );
}
