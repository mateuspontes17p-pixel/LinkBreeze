# Contrato painel ↔ editores (Fase 2)

A aba **Bento** do painel (`/modelo`) abre o editor do OpenBento (`bento.inovavitrine.online`) e a aba
**Inova Link** abre o editor da lista (Linkfolio). Cada um roda num iframe. Hoje esses editores guardam
no aparelho; para publicar no painel, cada um precisa de um botão **Publicar** que faz isto:

```js
window.parent.postMessage(
  { source: "inovalink-editor", version: 1, model: "bento" /* ou "inova-link" */, config: <JSON> },
  PAINEL_ORIGIN, // vem na URL do iframe: ?painel=<origem do painel>&pagina=<slug>
);
```

- `bento`: `config` é o `SiteData` do OpenBento (`{ profile, blocks }`).
- `inova-link`: `config` é o `UserConfigType` do Linkfolio (`fullName`, `alias`, `avatarSrc`, `metaDescription`, `socialNetworks[]`).
- O painel só aceita a mensagem se vier do iframe aberto, da origem configurada
  (`NEXT_PUBLIC_EDITOR_BENTO_URL` / `NEXT_PUBLIC_EDITOR_LISTA_URL`), e valida tudo em `src/lib/inova/modelo-pagina.ts`
  (https/relativo apenas, sem `data:`, limites de tamanho). A dona é conferida no servidor pela sessão.
- CSP: as origens dos editores entram no `frame-src` via `MODELO_EDITOR_ORIGINS` (separadas por espaço).
- Banco: `supabase/inovalink-fase2-modelo.sql` (colunas `pages.model` e `pages.model_config`), aplicado só no deploy.
