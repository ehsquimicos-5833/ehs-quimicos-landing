# Site EHS Químicos

Site estático: `index.html`, `privacidade.html` e `termos.html`. Não precisa de build.

O formulário abre o WhatsApp enquanto `window.EHS_FORM_URL` estiver vazio. Ao ativar o envio por e-mail, inclua Supabase e Resend na lista de fornecedores de `privacidade.html`.

## Para ativar o envio por e-mail

1. No projeto Supabase do EHS Químicos, rode `supabase/migrations/20261224000000_site_leads.sql`.
2. No Resend (ou outro provedor de e-mail), valide o domínio `ehsquimicos.com.br` e crie uma chave de API.
3. Guarde a chave: `supabase secrets set RESEND_API_KEY=...`
4. Publique a função: `supabase functions deploy lead --no-verify-jwt`
5. Em `index.html`, preencha `window.EHS_FORM_URL` com `https://SEU-PROJETO.supabase.co/functions/v1/lead`.
6. Publique a pasta na Vercel e aponte o domínio. Só os três arquivos `.html` e a pasta `assets` precisam ir ao ar.
7. Envie um pedido de teste e confira o e-mail e a tabela `site_leads`.

A função só aceita pedidos de `ehsquimicos.com.br` e `www.ehsquimicos.com.br`. Para testar em outro endereço, inclua-o em `ORIGENS`.

## Antes de publicar

- Revisão jurídica de `privacidade.html` e `termos.html`.
- Apagar da tabela os pedidos que passarem do prazo definido na política.
