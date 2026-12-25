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

## SEO: o que manter

- Página nova: incluir em `sitemap.xml` e, se for importante, em `llms.txt`. Copiar o bloco do `<head>` de outra página e trocar título, descrição, canonical e `og:url`.
- Mudou o conteúdo de uma página: atualizar o `<lastmod>` dela no `sitemap.xml`.
- Mudou uma pergunta frequente: mudar também no bloco `FAQPage` do `<head>`.
- Mudou um texto inicial no script do `index.html` (etapa Entrada, módulos, simulador): mudar também no HTML.

## Google Search Console

1. Abrir https://search.google.com/search-console e entrar com a conta Google da empresa.
2. Adicionar propriedade do tipo **Domínio**: `ehsquimicos.com.br`.
3. Copiar o texto `google-site-verification=...`.
4. Na Vercel, equipe ehsquimicos-gmailcom's Team, em Domains > ehsquimicos.com.br > Add record: Name vazio, Type `TXT`, Value com o texto copiado. Não mexer nos registros que já existem.
5. Voltar ao Search Console e clicar em Verificar. Se falhar, esperar alguns minutos e tentar de novo.
6. Em Sitemaps, enviar `https://www.ehsquimicos.com.br/sitemap.xml`.
7. Em Inspeção de URL, colar `https://www.ehsquimicos.com.br/` e pedir indexação.
8. Depois de alguns dias, ver em Páginas se há endereços do site antigo com erro 404 e criar o redirecionamento em `vercel.json`.
