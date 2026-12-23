# Birigas Barber — Sistema Independente de Agendamento

Repositório exportável, sem depender do Muse. O cliente agenda em **`/agendar`** (link compartilhável no WhatsApp/Instagram), o sistema bloqueia o horário no banco, o painel `/admin` lê o mesmo banco, sincroniza com Google Calendar e confirma por WhatsApp.

## O que já funciona neste código
- Página pública `/agendar`: serviço → preço → data → **somente horários livres** → nome/telefone → pagamento (PIX, dinheiro, débito, crédito) → confirmação.
- Anti-duplicidade transacional no Postgres (exclusion constraint): dois clientes no mesmo horário, um perde — mesmo simultâneos.
- Holds temporários com expiração, bloqueios manuais, cancelamento libera o horário.
- Cliente identificado por telefone normalizado (sem duplicar cadastro).
- Links seguros de consulta/cancelamento (token aleatório; banco guarda só o hash).
- Painel admin com agenda, status e faturamento recebido/pendente.
- Google Calendar OAuth 2.0 (criar/atualizar/remover, anti-duplicado por `google_event_id`).
- WhatsApp Cloud API preparada; sem credenciais, fallback honesto `wa.me` com a mensagem preenchida (não simula envio).
- PWA instalável (manifest + ícone); Android/iOS nativo via Capacitor (ver docs).
- Identidade Birigas: preto `#0B0B0D`, grafite `#18181B`, dourado `#C6A15B`, logo “B”.

## Rodar localmente
```bash
npm install
cp .env.example .env.local   # preencha suas contas
npm test                     # testes da lógica (sem banco)
npm run dev                  # http://localhost:3000/agendar
```
Antes do primeiro uso, rode `supabase/schema.sql` no seu projeto Supabase.

## URL pública
**Ainda não existe.** Ela nasce quando você: (1) criar o projeto Supabase e rodar o schema, (2) publicar na Vercel (ou outra hospedagem) com as variáveis de ambiente, (3) apontar seu domínio. Passo a passo em `docs/INSTALACAO-E-PUBLICACAO.md`. Nenhum dado simulado é usado para agendamentos reais: sem banco configurado, a API não confirma reserva.

## Estrutura
`app/agendar` página pública · `app/admin` painel · `app/api` APIs · `src/lib` regras puras testáveis + integrações · `supabase/schema.sql` banco · `tests/` testes · `docs/` instalação/publicação · `PLANO-MIGRACAO.md` análise e migração dos 229 agendamentos.
