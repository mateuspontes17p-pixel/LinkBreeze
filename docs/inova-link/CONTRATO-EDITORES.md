# Contrato painel ↔ editores (Fase 2)

A aba **Bento** do painel (`/modelo`) abre o editor do OpenBento (`bento.inovavitrine.online/editor.html`) e a aba
**Inova Link** abre o editor da lista (`inovavitrine.online/inovalink-admin/lista.html`). Cada um roda num iframe. Dentro do painel (`?painel=<origem>` na URL e destino na lista de painéis aceitos), cada editor mostra um botão **Publicar** que faz isto:

```js
window.parent.postMessage(
  { source: "inovalink-editor", version: 1, model: "bento" /* ou "inova-link" */, config: <JSON> },
  PAINEL_ORIGIN, // vem na URL do iframe: ?painel=<origem do painel>&pagina=<slug>
);
```

- `bento`: `config` é o `SiteData` do OpenBento (`{ profile, blocks }`).
- `inova-link`: `config` é o arquivo do editor da lista (`apps/inovalink-painel`, versão 2: `nome`, `arroba`, `foto`, `textos`, `fundo`, `links[]`).
- Fotos enviadas no editor chegam como `data:image/png|jpeg|webp;base64` (SVG é recusado; teto por imagem e no total).
- A lista desenha só nome, @, foto, fundo e links em grupos; paleta, letra e formato do editor ainda não são aplicados na página pública.
- O painel só aceita a mensagem se vier do iframe aberto, da origem configurada
  (`NEXT_PUBLIC_EDITOR_BENTO_URL` / `NEXT_PUBLIC_EDITOR_LISTA_URL`), e valida tudo em `src/lib/inova/modelo-pagina.ts`
  (https/relativo apenas, sem `data:`, limites de tamanho). A dona é conferida no servidor pela sessão.
- CSP do painel: as origens dos editores entram no `frame-src` via `MODELO_EDITOR_ORIGINS` (separadas por espaço; padrão: `https://bento.inovavitrine.online https://inovavitrine.online`).
- CSP dos editores: eles precisam permitir o painel em `frame-ancestors` e não mandar `X-Frame-Options` (ver `public/_headers` e `apps/bento/deploy/nginx-inova.conf.template` no clickivenda).
- Banco: `supabase/inovalink-fase2-modelo.sql` (colunas `pages.model` e `pages.model_config`), aplicado só no deploy.
