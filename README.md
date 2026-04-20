# Prodigy Hub — MVP

Plataforma integrada do ecossistema Grupo Prodigy Concept S/A.

## Stack
- Next.js 14 (App Router, TypeScript)
- Supabase (Auth, PostgreSQL, Storage, RLS)
- Tailwind CSS com tokens Prodigy Concept
- AI Mock Service — pronto para OpenAI ou Anthropic

## Setup em 5 passos

### 1. Instalar dependências
```bash
cd prodigy-hub-app && npm install
```

### 2. Supabase
1. Acesse app.supabase.com → New Project
2. SQL Editor → execute `supabase/schema.sql`
3. Storage → crie os buckets: project-files (privado), kyc-documents (privado), avatars (público), pitch-decks (privado)

### 3. Variáveis de ambiente
```bash
cp .env.example .env.local
# Preencha NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
```

### 4. Rodar em dev
```bash
npm run dev
# Abra http://localhost:3000
```

### 5. Build produção
```bash
npm run build && npm start
```

## Rotas
- /auth/login               — Login
- /auth/register            — Cadastro + seleção de perfil
- /auth/verify-2fa          — Verificação 2FA (TOTP)
- /hub/founder              — Dashboard Founder (Kanban, KPIs)
- /hub/founder/ai           — AI Maturity Scanner (KTH)
- /hub/creator              — Dashboard Criador
- /hub/creator/pitch-builder— Pitch AI Builder
- /hub/creator/matching     — Co-Founder Matching
- /hub/community            — Feed da Comunidade
- /hub/investor             — Portfólio do Investidor
- /hub/investor/kyc         — Fluxo KYC completo (4 etapas)
- /api/waitlist             — API REST de lista de espera

## Ativar IA real
Em src/lib/ai-mock.ts, substitua os mocks por chamadas reais:
- OpenAI: OPENAI_API_KEY=sk-... no .env.local
- Anthropic: ANTHROPIC_API_KEY=sk-ant-... no .env.local

## Ativar KYC real
Adicione ao .env.local:
KYC_PROVIDER=unico
KYC_API_KEY=...
KYC_API_URL=https://api.unico.io

Providers sugeridos para Brasil: Unico Check, Serpro (Gov.br API), IDWALL

© 2026 Grupo Prodigy Concept S/A
