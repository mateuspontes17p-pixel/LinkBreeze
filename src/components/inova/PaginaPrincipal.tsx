/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { MODELOS } from "@/lib/inova/modelos";
import { PreviaCelular } from "./PreviaCelular";
import { ReservaEndereco } from "./ReservaEndereco";
import { VitrineModelos } from "./VitrineModelos";
import "@fontsource-variable/plus-jakarta-sans";
import "./inova.css";

export const WHATSAPP_INOVA = "https://api.whatsapp.com/send?phone=5543998073435";
export const LOJA_EXEMPLO = "https://loja.inovavitrine.online/papelaria-botanica";

const PASSOS = [
  {
    numero: "01",
    titulo: "Garanta seu endereço e crie a conta",
    texto: "Escolha o nome da sua loja, faça o cadastro aberto e entre direto no seu painel para começar.",
  },
  {
    numero: "02",
    titulo: "Adicione WhatsApp, Pix e seus links",
    texto:
      "Organize seus botões mais usados, foto da loja, horário de atendimento, redes e destaques do jeito que a cliente entende rápido.",
  },
  {
    numero: "03",
    titulo: "Escolha o visual e compartilhe",
    texto:
      "Defina um modelo, ative modo claro ou escuro, baixe o QR Code e coloque o endereço na bio do Instagram e no WhatsApp.",
  },
];

const RECURSOS = [
  {
    titulo: "Botão direto pro seu WhatsApp",
    texto:
      "Sua cliente toca e já abre a conversa com o seu número e uma mensagem pronta para pedir ou tirar dúvidas, sem copiar telefone na mão.",
  },
  {
    titulo: "Sua chave Pix pronta para copiar",
    texto:
      "Exiba sua chave Pix e o nome de quem recebe em um bloco limpo com cópia em um toque, facilitando o fechamento da venda.",
  },
  {
    titulo: "QR Code para balcão e embalagens",
    texto:
      "Gere o QR Code da sua página direto no painel para imprimir em cartões, sacolas, embalagens ou mostrar no balcão da loja.",
  },
  {
    titulo: "Saiba em que suas clientes clicam",
    texto:
      "Acompanhe visitas e cliques por botão direto no painel, sem precisar pagar a mais por relatórios básicos.",
  },
  {
    titulo: "Você escolhe o clima da sua loja",
    texto:
      "Prefere uma página leve e clara ou um visual escuro e marcante? Alterne entre modo claro e escuro no painel quando quiser.",
  },
  {
    titulo: "App na tela do celular com seu login",
    texto:
      "Instale o Inova Link direto na tela inicial do seu celular, sem ocupar espaço com loja de aplicativos, e entre no seu painel com login para editar links e conferir cliques onde estiver.",
  },
];

export const PERGUNTAS = [
  {
    pergunta: "Preciso saber programar ou mexer em código para criar minha página?",
    resposta:
      "Não. Você escolhe o endereço, cria sua conta e organiza tudo pelo painel: textos, botões, foto da loja, chave Pix, cores e modelo visual.",
  },
  {
    pergunta: "Posso colocar meu WhatsApp e minha chave Pix em destaque?",
    resposta:
      "Sim. Tanto o botão do WhatsApp (com mensagem pronta) quanto o bloco de Pix (com botão para copiar a chave) são blocos nativos de primeira classe feitos para quem vende pelo celular.",
  },
  {
    pergunta: "O Inova Link é realmente gratuito? Tem plano pago ou cartão?",
    resposta:
      "Sim. O Inova Link lança 100% gratuito, com cadastro aberto e tudo liberado: todos os modelos, WhatsApp, Pix, QR Code, estatísticas, modo claro/escuro e aplicativo instalável. Não existe plano pago nem paywall nesta versão.",
  },
  {
    pergunta: "Como funciona o QR Code da minha página?",
    resposta:
      "Assim que sua página está montada, o painel gera o QR Code pronto para você baixar e usar em sacolas, cartões de visita, embalagens ou no balcão da loja.",
  },
  {
    pergunta: "Posso trocar o visual ou mudar entre modo claro e escuro depois?",
    resposta:
      "Sim. A qualquer momento você entra no painel, escolhe outro modelo ou alterna entre modo claro e escuro sem perder seus links já cadastrados.",
  },
  {
    pergunta: "O endereço da minha loja funciona bem no Instagram e no WhatsApp?",
    resposta:
      "Sim. O link é curto, carrega rápido no celular e abre bem direto na bio do Instagram, em mensagens do WhatsApp e em outros canais da sua loja.",
  },
  {
    pergunta: "Preciso baixar algum aplicativo para mexer no painel?",
    resposta:
      "Não precisa baixar pela loja de aplicativos. Você pode instalar o Inova Link direto na tela inicial do seu celular e entrar com o seu login sempre que quiser atualizar links, trocar o modelo ou conferir as estatísticas.",
  },
];

export function PaginaPrincipal() {
  const destaque = MODELOS[0];
  return (
    <div className="il-pagina">
      <header className="il-topo">
        <div className="il-largura il-topo-linha">
          <Link className="il-marca" href="/">
            <img src="/inova/logo-claro.png" alt="Inovai Shop" width={600} height={152} />
            <span>Inova Link</span>
          </Link>
          <nav className="il-menu" aria-label="Seções">
            <a href="#modelos">Modelos</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#duvidas">Dúvidas</a>
          </nav>
          <div className="il-acoes">
            <Link className="il-entrar" href="/login">
              Entrar
            </Link>
            <Link className="il-botao il-botao-compacto" href="/cadastro">
              Criar conta
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="il-secao il-hero">
          <div className="il-largura il-hero-grade">
            <div>
              <p className="il-selo-topo">Feito para quem vende pelo WhatsApp</p>
              <h1>Todos os links da sua loja num lugar só, prontos pra chamar no WhatsApp.</h1>
              <p className="il-subtitulo">
                Reúna WhatsApp, Pix, endereço, redes e seus principais produtos em uma página rápida e com a cara da sua
                loja. Escolha o visual, gere seu QR Code e acompanhe seus cliques direto no painel.
              </p>
              <ReservaEndereco />
              <p className="il-apoio">
                100% gratuito e com cadastro aberto. Você entra direto no painel com todos os recursos liberados e escolhe
                o visual da sua loja em poucos minutos.
              </p>
            </div>
            <PreviaCelular modelo={destaque} modo={destaque.modoInicial} />
          </div>
        </section>

        <section id="modelos" className="il-secao il-branca">
          <div className="il-largura il-centro">
            <p className="il-eyebrow">Modelos prontos</p>
            <h2>Escolha o visual que combina com a sua loja.</h2>
            <p className="il-subtitulo">
              Troque de modelo com um toque e veja na hora como a página da sua loja aparece no celular da cliente. Você
              pode mudar o estilo e escolher modo claro ou escuro quando quiser.
            </p>
            <VitrineModelos />
          </div>
        </section>

        <section id="como-funciona" className="il-secao">
          <div className="il-largura">
            <h2 className="il-centro">Do zero ao link na bio em 3 passos simples.</h2>
            <ol className="il-grade">
              {PASSOS.map((p) => (
                <li key={p.numero} className="il-cartao-texto il-cartao-branco">
                  <span className="il-numero">{p.numero}</span>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="il-secao il-branca">
          <div className="il-largura">
            <h2 className="il-centro">Tudo o que a sua loja precisa na bio, sem complicação.</h2>
            <ul className="il-grade">
              {RECURSOS.map((r) => (
                <li key={r.titulo} className="il-cartao-texto">
                  <span className="il-marcador" aria-hidden="true" />
                  <h3>{r.titulo}</h3>
                  <p>{r.texto}</p>
                </li>
              ))}
            </ul>
            <p className="il-exemplo">
              Exemplo real em uso: quer ver como a estrutura de loja organizada funciona?{" "}
              <a href={LOJA_EXEMPLO}>Conheça a Papelaria Botânica</a>.
            </p>
          </div>
        </section>

        <section id="duvidas" className="il-secao">
          <div className="il-largura il-faq">
            <h2 className="il-centro">Dúvidas frequentes</h2>
            {PERGUNTAS.map((q) => (
              <details key={q.pergunta} name="duvidas">
                <summary>{q.pergunta}</summary>
                <p>{q.resposta}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="il-secao il-final">
          <div className="il-largura il-centro">
            <h2>Deixe o link da sua loja pronto para vender melhor hoje.</h2>
            <p className="il-subtitulo">
              Garanta o endereço da sua loja, entre direto no painel e monte sua página com WhatsApp, Pix, QR Code e
              estatísticas sem pagar a mais.
            </p>
            <Link className="il-botao il-botao-claro" href="/cadastro">
              Criar minha conta agora
            </Link>
            <p className="il-micro">100% gratuito · Cadastro aberto e tudo liberado direto no seu painel.</p>
          </div>
        </section>
      </main>

      <footer className="il-rodape">
        <div className="il-largura il-rodape-linha">
          <div className="il-rodape-marca">
            <img src="/inova/logo-escuro.png" alt="Inovai Shop" width={320} height={81} />
            <img src="/inova/simbolo-creme.png" alt="" width={128} height={160} />
          </div>
          <nav aria-label="Rodapé">
            <a href="#modelos">Modelos</a>
            <a href="#como-funciona">Como funciona</a>
            <Link href="/login">Entrar</Link>
            <Link href="/cadastro">Criar conta</Link>
            <a href={WHATSAPP_INOVA}>WhatsApp</a>
          </nav>
        </div>
        <p className="il-largura il-assinatura">Inova Link · Inovai Shop: sua loja num link só.</p>
      </footer>
    </div>
  );
}
