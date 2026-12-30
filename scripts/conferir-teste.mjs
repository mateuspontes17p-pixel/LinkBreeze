// TEMPORÁRIO: confere, ainda no build do teste da Vercel, se as páginas respondem
// com o banco de verdade. Só roda em preview, não imprime segredo, senha nem
// cookie, e não cria conta: o cadastro usa um endereço que já tem dono e o
// entrar usa um e-mail que não existe. Sai do código antes de ir pro ar.
// Com PROVA_COMPLETA=1 (só num banco local de descarte) cria a conta, sai e entra.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";

if (process.env.VERCEL_ENV !== "preview") process.exit(0);

const PORTA = 3999;
const HOST = "conferencia.vercel.app";
const ENDERECO_OCUPADO = process.env.ENDERECO_OCUPADO || "axaxax";
const linha = (texto) => console.log(`[conferencia] ${texto}`);

function pedir(caminho, { metodo = "GET", cabecalhos = {}, corpo, prazo = 30_000 } = {}) {
  const inicio = Date.now();
  return new Promise((resolver) => {
    const fim = (dados) => resolver({ ms: Date.now() - inicio, ...dados });
    const req = http.request(
      { host: "127.0.0.1", port: PORTA, path: caminho, method: metodo, headers: { host: HOST, ...cabecalhos } },
      (res) => {
        const partes = [];
        res.on("data", (p) => partes.push(p));
        res.on("end", () => fim({ status: res.statusCode, cabecalhos: res.headers, corpo: Buffer.concat(partes).toString("utf8") }));
      },
    );
    req.setTimeout(prazo, () => req.destroy(new Error(`sem resposta em ${prazo / 1000} s`)));
    req.on("error", (e) => fim({ status: 0, cabecalhos: {}, corpo: "", erro: e.message }));
    if (corpo) req.write(corpo);
    req.end();
  });
}

const mostrar = (nome, r, extra = "") =>
  linha(`${nome}: ${r.status || r.erro} em ${r.ms} ms${r.cabecalhos.location ? ` -> ${String(r.cabecalhos.location).split("?")[0]}` : ""}${extra}`);

const senhaNova = () => `${randomBytes(12).toString("base64url")}Aa1`;

/** Envia um formulário do jeito que a tela envia. Devolve o cookie de sessão, se vier. */
async function enviar(nomeDaAcao, caminho, campos) {
  const manifesto = JSON.parse(readFileSync(".next/server/server-reference-manifest.json", "utf8"));
  const acao = Object.entries(manifesto.node).find(([, v]) => v.exportedName === nomeDaAcao)?.[0];
  const { encodeReply } = createRequire(import.meta.url)("next/dist/compiled/react-server-dom-turbopack/client.edge.js");
  const dados = new FormData();
  for (const [chave, valor] of Object.entries(campos)) dados.set(chave, valor);
  const embrulho = new Response(await encodeReply([dados]));
  const r = await pedir(caminho, {
    metodo: "POST",
    cabecalhos: {
      "next-action": acao,
      accept: "text/x-component",
      origin: `https://${HOST}`,
      "content-type": embrulho.headers.get("content-type"),
    },
    corpo: Buffer.from(await embrulho.arrayBuffer()),
  });
  const certo = /"(?:ok|success)":true/.test(r.corpo);
  const recusa = /"(?:mensagem|error)":"(?!\$)([^"]+)"/.exec(r.corpo)?.[1];
  mostrar(`${nomeDaAcao} enviado`, r, ` resposta: ${certo ? "deu certo" : (recusa ?? "não reconhecida")}`);
  return [r.cabecalhos["set-cookie"] ?? []].flat().map((c) => c.split(";")[0]).filter((c) => c.startsWith("lb_session=")).join("; ");
}

const servidor = spawn("node_modules/.bin/next", ["start", "-p", String(PORTA)], { stdio: ["ignore", "pipe", "pipe"] });
const registro = [];
for (const saida of [servidor.stdout, servidor.stderr]) saida.on("data", (p) => registro.push(String(p)));

try {
  for (let i = 0; i < 60; i++) {
    const r = await pedir("/icon-192.png", { prazo: 2_000 });
    if (r.status === 200) break;
    await new Promise((ok) => setTimeout(ok, 500));
  }

  const inicio = await pedir("/");
  mostrar("GET /", inicio, inicio.corpo.includes("Garantir meu endere") ? " (página certa)" : " (conteúdo diferente)");
  mostrar("GET /api/health", await pedir("/api/health"));
  if (process.env.PROVA_COMPLETA === "1") {
    const dono = await pedir("/api/setup", {
      metodo: "POST",
      cabecalhos: { "content-type": "application/json" },
      corpo: JSON.stringify({ username: "dona@exemplo.com", password: senhaNova() }),
    });
    mostrar("POST /api/setup (dono, banco local)", dono);
  }
  for (const caminho of ["/login", "/cadastro", "/dashboard"]) mostrar(`GET ${caminho} sem entrar`, await pedir(caminho));

  // Várias telas de uma vez, que é quando travava.
  const juntas = await Promise.all(["/", "/login", "/cadastro", "/", "/login", "/cadastro", "/", "/login", "/cadastro", "/"].map((c) => pedir(c)));
  linha(`10 telas juntas: ${juntas.map((r) => r.status || r.erro).join(",")} (a mais demorada levou ${Math.max(...juntas.map((r) => r.ms))} ms)`);

  // Entrar com e-mail que não existe: vai até o banco e volta recusando.
  await enviar("login", "/login", { username: "ninguem@exemplo.com", password: senhaNova() });
  // Cadastro num endereço ocupado: faz a gravação inteira e desfaz no fim.
  await enviar("criarContaAction", "/cadastro", {
    endereco: ENDERECO_OCUPADO,
    email: "conferencia@exemplo.com",
    whatsapp: "43999999999",
    senha: senhaNova(),
  });

  if (process.env.PROVA_COMPLETA === "1") {
    const senha = senhaNova();
    const criada = await enviar("criarContaAction", "/cadastro", {
      endereco: "loja-de-conferencia",
      email: "nova@exemplo.com",
      whatsapp: "43999999999",
      senha,
    });
    mostrar("GET /dashboard logo depois de criar", await pedir("/dashboard", { cabecalhos: { cookie: criada } }));
    const entrou = await enviar("login", "/login", { username: "nova@exemplo.com", password: senha });
    mostrar("GET /dashboard depois de entrar de novo", await pedir("/dashboard", { cabecalhos: { cookie: entrou } }));
    mostrar("GET /links", await pedir("/links", { cabecalhos: { cookie: entrou } }));
    mostrar("GET /loja-de-conferencia", await pedir("/loja-de-conferencia"));
  }
} catch (erro) {
  linha(`falhou: ${erro.message}`);
} finally {
  servidor.kill("SIGKILL");
  const avisos = registro.join("").split("\n").filter((l) => /\[banco\]|Failed query|TIMEOUT|ECONN|Error:/i.test(l));
  for (const l of avisos.slice(0, 12)) linha(`registro do servidor: ${l.replace(/postgres(ql)?:\/\/\S+/g, "postgres://***").slice(0, 220)}`);
}
process.exit(0);
