# Segurança — revisão OWASP Top 10

Última revisão: 14/12/2026. Cobre o site (Netlify), a API (Render), o banco (Neon) e as automações (n8n).

| # | Categoria OWASP | Como está coberto |
|---|---|---|
| A01 | Controle de acesso | Todas as rotas `/api/admin/*` exigem a senha do painel. Painel com `noindex` e `no-store`. O servidor só entrega arquivos de dentro da pasta do site (sem `../`). |
| A02 | Falhas de criptografia | HTTPS em tudo (Netlify, Render, Neon com `sslmode=require`) e HSTS de 1 ano. Senha comparada em tempo constante. Segredos só em variáveis de ambiente, nunca no git (`.env` ignorado; histórico verificado). |
| A03 | Injeção | Banco acessado só pelo ORM (consultas parametrizadas). Toda entrada validada com limites de tamanho. **CSV injection** neutralizada nas exportações (texto começando com `= + - @` não vira fórmula no Excel). Avisos do Telegram com HTML escapado; e-mail de boas-vindas só texto. |
| A04 | Design inseguro | Limite por IP **e** limite geral (contatos: 60/h; diagnósticos: 300/h; senha errada: 30 a cada 15 min), para que trocar o IP falso não fure o limite. Campo invisível contra robôs. Corpo de envio limitado a 64 KB. |
| A05 | Configuração | Cabeçalhos em todas as páginas: CSP rígida (só arquivos do próprio site, nenhum script embutido), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP. Documentação automática da API desligada. Container roda sem root. |
| A06 | Componentes vulneráveis | `npm audit` e `pip-audit` sem vulnerabilidades. `postcss-selector-parser` forçado para a versão corrigida (`overrides` no `package.json`). |
| A07 | Autenticação | Tentativas de senha limitadas por IP e no total. Aviso no log se a `ADMIN_PASSWORD` tiver menos de 12 caracteres. |
| A08 | Integridade | Dependências travadas por `package-lock.json`; build e testes no GitHub Actions antes de cada publicação. |
| A09 | Logs e monitoramento | Senha errada no painel fica registrada no log do Render (com IP e rota). O n8n verifica a API a cada 2 min e avisa no Telegram se cair. |
| A10 | SSRF | A API só chama o webhook definido na variável `LEAD_WEBHOOK_URL`; nenhum endereço vem do visitante. |

## Se mudar o site

- **Script, vídeo, mapa ou fonte de fora** (Google Analytics, YouTube, Calendly…): o domínio precisa entrar na
  `Content-Security-Policy` — no `netlify.toml` e em `CSP` no `backend/app/main.py` (as duas precisam ser iguais).
  Sem isso o navegador bloqueia.
- **Nada de `<script>` dentro do `index.html`**: coloque em um arquivo em `public/` (como o `theme-init.js`).

## Boas práticas do dia a dia

- `ADMIN_PASSWORD` longa (12+ caracteres), guardada num gerenciador de senhas. Trocou no Render → troque
  também a credencial `wolfSolutionsKey` no n8n.
- O n8n fica preso ao `localhost` (porta 5678 não aparece na rede). Não exponha essa porta.
- Rode `npm audit` e `pip-audit -r backend/requirements.txt` de vez em quando.
