# Instalação e publicação — passo a passo

## 1. Banco (Supabase)
1. Crie um projeto em supabase.com (conta sua).
2. SQL Editor → cole e rode `supabase/schema.sql` inteiro.
3. Settings → API: copie URL, anon key e service_role key para as variáveis de ambiente.
4. Authentication → crie seu usuário admin e defina `app_metadata.role = "admin"`.
5. Backup: Database → Backups (plano pago) ou exporte com `pg_dump` periodicamente; guarde fora do servidor.

## 2. Hospedagem + domínio (URL pública)
1. Suba este repositório no GitHub (privado) e importe na Vercel.
2. Configure todas as variáveis do `.env.example` (valores reais só na Vercel, nunca no código).
3. Deploy → você recebe uma URL `*.vercel.app`; a página do cliente é `SUA-URL/agendar`.
4. Domínio próprio: compre o domínio, aponte o DNS conforme a Vercel indicar e defina `NEXT_PUBLIC_SITE_URL=https://seudominio/agendar` (base dos links seguros).

## 3. Google Calendar (OAuth)
1. Google Cloud Console → novo projeto → ative Google Calendar API.
2. Credenciais OAuth (Web): redirect URI `https://SEU-DOMINIO/api/google/callback`.
3. Preencha `GOOGLE_CLIENT_ID/SECRET/REDIRECT_URI`, acesse a URL de autorização (`googleAuthUrl()`), autorize com sua conta e salve o `refresh_token` retornado em `GOOGLE_REFRESH_TOKEN`.

## 4. WhatsApp
- Sem custo imediato: nada a fazer — o cliente confirma pelo link `wa.me` já preenchido.
- Automático oficial: Meta Business → WhatsApp Cloud API → número aprovado, token e Phone Number ID nas variáveis; aprove templates de confirmação/lembrete. A partir daí o envio é automático, com fallback se falhar.

## 5. Android/iOS
- PWA: abrir `/agendar` (cliente) ou `/admin` (barbeiro) no celular → “Adicionar à tela inicial”. Instalável hoje, sem loja.
- Lojas: `npm i @capacitor/core @capacitor/cli`, `npx cap init`, aponte para a URL publicada, gere Android Studio/Xcode; exige contas Google Play (US$25) e Apple Developer (US$99/ano) e revisão das lojas.

## 6. Antes de divulgar o link
- [ ] Schema rodado e serviços/preços conferidos
- [ ] Chave Pix real em `NEXT_PUBLIC_PIX_KEY` (nunca no código-fonte)
- [ ] Teste real: agendar, ver sumir o horário, cancelar pelo link, horário voltar
- [ ] Google sincronizando e WhatsApp confirmando (ou fallback testado)
- [ ] Migração dos agendamentos atuais conferida (ver PLANO-MIGRACAO.md)
