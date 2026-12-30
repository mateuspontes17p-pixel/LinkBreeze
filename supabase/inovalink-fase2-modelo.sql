-- Inova Link, Fase 2 do painel: modelo da página (Bento ou Inova Link em lista).
-- PROPOSTA para revisão. NÃO aplicar à mão: roda só no deploy, pelo portão do Xará.
-- Idempotente: pode rodar mais de uma vez. Páginas existentes ficam em 'inova-link'
-- (o desenho de hoje) com model_config nulo, então nada muda até a lojista publicar.
alter table inovalink."pages" add column if not exists "model" text not null default 'inova-link';
alter table inovalink."pages" add column if not exists "model_config" text;
alter table inovalink."pages" drop constraint if exists "pages_model_check";
alter table inovalink."pages" add constraint "pages_model_check" check ("model" in ('inova-link', 'bento'));
