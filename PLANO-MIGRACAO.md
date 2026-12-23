# Plano de migração — do app no Muse para sistema independente

## Análise do app atual (Muse, slug `agendamento-birigas-barber`)
Funciona hoje: 229 agendamentos, catálogo editável (Corte R$35, Barba R$25, Sobrancelha/Pezinho R$15, Pigmentação R$30, combos R$60/85/45), duração de 1h, horários seg 8–18, ter 8–20, qua/qui 8–21, sex 7–21, sáb 7–17, dom fechado; disponibilidade só com horários livres, criação com conflito, agenda dia/semana/mês, 6 status, auto-concluir após o horário, CRM, financeiro recebido/pendente/projeção, bloqueios, identidade preto/grafite/dourado com logo B.
Limitações da plataforma atual: hospedagem e banco proprietários, sem domínio próprio, sem página pública com URL compartilhável fora do Muse, sem OAuth Google/WhatsApp oficial no próprio sistema, sem publicação em lojas.

## Arquitetura adotada (sem recriar do zero: regras e design preservados)
- **Next.js** — página pública `/agendar`, painel `/admin`, APIs e PWA instalável num só código exportável.
- **Supabase (Postgres + Auth + Realtime)** — banco como fonte principal; RLS; reserva atômica com exclusion constraint.
- **Google Calendar API (OAuth 2.0)** — sincronização e anti-conflito; banco manda, Calendar espelha.
- **WhatsApp Business Cloud API** — confirmação/lembrete/cancelamento; fallback `wa.me` enquanto não houver credenciais Meta.
- **FCM (opcional)** — push para o barbeiro; **Capacitor** — empacotar o mesmo app para Android/iOS quando houver contas de desenvolvedor.
Flutter/Next.js separados foram descartados por ora: um único código web+PWA reduz custo e manutenção para um barbeiro solo; Capacitor reaproveita 100% da interface.

## Migração dos dados
1. Exportar os 229 agendamentos do app atual (CSV/JSON pelas ações do app).
2. Importar clientes por telefone normalizado (deduplicar), depois agendamentos com status mapeado (agendado→confirmado etc.), preservando valores históricos.
3. Conferir totais (recebido/pendente) antes e depois; só então trocar o link divulgado.
Nada foi migrado ainda: o app atual segue intacto e é a fonte até o corte combinado.

## Limitações honestas / depende do Reginaldo
- Contas e custos: Supabase, hospedagem (Vercel), domínio, Google Cloud (OAuth), Meta/WhatsApp Business, lojas Apple/Google — todas em nome dele, com aprovação de valores.
- iOS/Android “na loja” exige contas de desenvolvedor e revisão das lojas; o PWA instalável funciona sem loja.
- WhatsApp automático exige número aprovado na Cloud API e templates aprovados pela Meta.
- Pix com confirmação automática exige gateway (ex.: Mercado Pago/Efí) contratado; hoje o sistema registra a forma escolhida e diferencia de pagamento confirmado.
- LGPD: política de privacidade, consentimento e retenção devem ser publicados com os dados reais do negócio.
