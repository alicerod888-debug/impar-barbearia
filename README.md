# Ímpar Barbearia — site + agendamento (Cloudflare Workers + Vinext + Supabase)

Next.js (App Router) rodando em **Cloudflare Workers** via **Vinext**, com Tailwind v4, Framer Motion e Supabase.

## 1. Banco de dados (Supabase)
1. Crie um projeto em supabase.com.
2. SQL Editor > New query > cole `supabase/schema.sql` > Run (pode rodar mais de uma vez).
3. Authentication > Users > Add user: e-mail e senha do dono (mesmo e-mail de `ADMIN_EMAILS`).
4. Settings > API: copie `Project URL`, `anon public` e `service_role` (privada).

## 2. Rodar localmente
```bash
npm install
cp .dev.vars.example .dev.vars   # preencha
npm run dev                      # http://localhost:3001
npm run typecheck
npm run check:compat             # compatibilidade Vinext
npm run build && npm run preview
```
> `vite build` embute o `.dev.vars` no `dist`. **Apague `.dev.vars` antes do build de produção.**

## 3. Publicar na Cloudflare Workers
```bash
npx wrangler login
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_ANON_KEY
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put ADMIN_EMAILS      # ex.: dono@email.com (vírgula para vários)
# edite "SITE_URL" em wrangler.jsonc (URL final ou domínio próprio)
npm run deploy                            # build + deploy (vinext-cloudflare)
```
Via GitHub: Cloudflare Dashboard > Workers & Pages > Create > Import repository.
Build command: `npm run build` · Deploy command: `npm run deploy`
(ou `npx wrangler deploy`). Cadastre os 4 secrets em Settings > Variables and Secrets.
Domínio próprio: Worker > Settings > Domains & Routes.

## 4. Personalização
- `lib/site.ts`: fotos (`/public/images`), avaliações reais, Instagram, link do Google.
- Painel `/admin`: serviços e preços (texto livre), profissionais, horários, pausas, bloqueios, cancelamentos, clientes.
- Com 2+ profissionais ativos, o cliente escolhe o profissional.

## 5. Segurança
- RLS ativo, sem políticas públicas: só o Worker (service_role) acessa o banco.
- Reserva duplicada impedida por constraint `EXCLUDE` no Postgres (funciona com cliques simultâneos).
- Admin: login Supabase + e-mail em `ADMIN_EMAILS`, cookie HttpOnly/SameSite=Strict, checagem de origem.
- Recomendado: regra de Rate Limiting da Cloudflare para `/api/public/book`.

## Notas
- Fuso fixo America/Bahia (UTC-3, sem horário de verão).
- Sem Supabase configurado, o site exibe aviso e botão de WhatsApp; nada é simulado.
- Não há dados de aggregateRating no JSON-LD (política do Google para avaliações próprias).
