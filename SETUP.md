# Configuração

O código está pronto. O que falta são as credenciais, e isso só você consegue
fazer porque exige login nas contas da empresa.

Ordem sugerida: subir no ar primeiro (passos 1 e 2), depois ligar uma
integração de cada vez. O painel funciona a cada etapa — o que ainda não estiver
conectado simplesmente vem da planilha.

---

## 1. Subir para o GitHub

```bash
cd kpi-dashboard
git init
git add .
git commit -m "Painel de KPIs"
git branch -M main
git remote add origin git@github.com:SEU_USUARIO/kpi-dashboard.git
git push -u origin main
```

> Confira antes que `.dev.vars` não está sendo enviado. O `.gitignore` já o
> exclui, mas vale olhar: `git status` não deve listá-lo.

---

## 2. Publicar no Cloudflare

```bash
npm install
npx wrangler login
npx wrangler kv namespace create KPI_CACHE
```

O último comando devolve algo como `id = "a1b2c3..."`. Cole esse valor no
`wrangler.toml`, no lugar de `COLE_O_ID_AQUI`. Então:

```bash
npx wrangler deploy
```

Sai uma URL `https://kpi-dashboard.SEU_SUBDOMINIO.workers.dev`. O painel já
abre, puxando tudo da planilha.

**Para o deploy automático**, em Settings → Secrets and variables → Actions do
repositório, crie:

| Secret | Onde achar |
|---|---|
| `CLOUDFLARE_API_TOKEN` | dash.cloudflare.com → My Profile → API Tokens → Create Token → modelo "Edit Cloudflare Workers" |
| `CLOUDFLARE_ACCOUNT_ID` | dash.cloudflare.com → Workers & Pages, na barra lateral direita |

---

## 3. YouTube

O mais simples. Comece por aqui.

1. Em [console.cloud.google.com](https://console.cloud.google.com), crie um
   projeto (ex.: `kpi-marcas`).
2. APIs e serviços → Biblioteca → ative **YouTube Data API v3**.
3. Credenciais → Criar credenciais → **Chave de API**.
4. Clique na chave criada e restrinja a **YouTube Data API v3**. Sem isso, se
   a chave vazar, ela serve para qualquer API do projeto.

```bash
npx wrangler secret put YT_API_KEY
```

**O ID do canal** não é o @nome. Abra o canal, Sobre → Compartilhar canal →
Copiar ID do canal. Começa com `UC`. Coloque no `wrangler.toml` em
`YT_CHANNEL_ID_SBS`, `_SEM` e `_NOB`.

> Inscritos e visualizações vêm como total acumulado do canal, não do mês —
> é o que a API pública entrega. Recorte mensal exigiria OAuth do dono do canal.

---

## 4. Google Analytics 4

1. No mesmo projeto do Google Cloud, ative a **Google Analytics Data API**.
2. Credenciais → Criar credenciais → **Conta de serviço**. Nome: `kpi-painel`.
   Pode pular as etapas de permissão.
3. Na conta criada, aba Chaves → Adicionar chave → Criar nova → **JSON**.
   Baixa um arquivo.
4. Abra o JSON. Você vai usar dois campos: `client_email` e `private_key`.
5. **Em cada propriedade do Analytics** (Admin → Gerenciamento de acesso à
   propriedade → +), adicione o `client_email` como **Leitor**. Sem isso a API
   responde 403.

```bash
npx wrangler secret put GA4_CLIENT_EMAIL
npx wrangler secret put GA4_PRIVATE_KEY
```

> Na `private_key`, cole o valor inteiro incluindo `-----BEGIN PRIVATE KEY-----`
> e `-----END PRIVATE KEY-----`. O código aceita tanto com quebras de linha
> reais quanto com `\n` literais.

**O ID da propriedade** é numérico, tipo `398271044` — não é o `G-XXXXXXX`.
Está em Admin → Configurações da propriedade, canto superior direito. Vai no
`wrangler.toml` em `GA4_PROPERTY_SBS`, `_SEM`, `_NOB`.

---

## 5. Instagram e Facebook

A parte mais trabalhosa. Requisito antes de começar: **cada conta do Instagram
precisa ser Business ou Creator e estar vinculada a uma Página do Facebook.**
Confira em Instagram → Configurações → Conta → Ferramentas de empresa. Se
alguma conta ainda for pessoal, converta antes.

1. Em [developers.facebook.com](https://developers.facebook.com), crie um app
   do tipo **Empresa**.
2. Adicione os produtos **Instagram Graph API** e **Login do Facebook**.
3. Ferramentas → **Explorador da API Graph**. Selecione o app e peça estas
   permissões:

   ```
   pages_show_list
   pages_read_engagement
   read_insights
   instagram_basic
   instagram_manage_insights
   business_management
   ```

4. Gere o token e clique em **Gerar token de acesso**. Faça login com a conta
   que administra as Páginas.
5. Esse token dura 1 hora. Converta para 60 dias em Ferramentas →
   **Depurador de Token de Acesso** → Estender token de acesso.

```bash
npx wrangler secret put META_TOKEN
```

**Os IDs.** No Explorador da API Graph:

- Páginas: rode `me/accounts` — devolve `id` e `name` de cada Página.
- Instagram: rode `{page-id}?fields=instagram_business_account` — devolve o ID
  numérico da conta do Instagram ligada àquela Página.

Preencha `IG_USER_ID_*` e `FB_PAGE_ID_*` no `wrangler.toml`.

> **Atenção ao prazo.** O token expira em 60 dias e o painel volta a mostrar os
> números da planilha quando isso acontece. Coloque um lembrete no calendário
> para renovar — é a causa mais provável de o painel "parar de funcionar" daqui
> a dois meses.

---

## 6. LinkedIn e Google Meu Negócio

Estes continuam manuais, e é uma decisão consciente:

**LinkedIn** — a Community Management API exige entrar no programa de
parceiros. Empresas fora do setor de mídia raramente são aprovadas. Não vale
o esforço agora.

**Google Meu Negócio** — a Business Profile API existe, mas o acesso passa por
[um formulário de solicitação](https://developers.google.com/my-business/content/prereqs)
com análise que leva semanas. Se quiser tentar, o caminho é esse; enquanto não
sai, a planilha cobre.

Para que apareçam no painel, crie na planilha, na coluna B, linhas com estes
nomes exatos:

```
LinkedIn — Seguidores
LinkedIn — Impressões
LinkedIn — Engajamento (%)
Buscas (como te encontraram)
Visualizações
Ligações
Pedidos de rota
```

Os valores vão nas colunas E (SBS Green), F (Semenbras) e G (Sementes Nobre),
como já acontece com os outros KPIs.

---

## 7. A planilha

Duas coisas a conferir:

**Compartilhamento.** Precisa estar como "Qualquer pessoa com o link · Leitor".
Se estiver restrita, o Worker não lê e o painel avisa na tela.

**Uma aba por mês**, com o nome exato: `Junho 2026`, `Julho 2026`. O painel
compara com o mês anterior para calcular crescimento, então manter os meses
passados preenchidos melhora os números.

---

## Conferindo

Abra `SEU_DOMINIO/api/health`. Resposta esperada com tudo ligado:

```json
{"checks":{"planilha":true,"meta":true,"youtube":true,"ga4":true,"cache":true}}
```

No painel, os pontos ao lado de cada número mostram o que já vem das APIs.
Quando algo falha, aparece "Detalhes técnicos das integrações" no rodapé com o
erro exato.

---

## Quando algo der errado

| Sintoma | Causa provável |
|---|---|
| Tudo virou planilha de repente | Token da Meta expirou (60 dias) |
| GA4 respondendo 403 | Service account não foi adicionada como leitora da propriedade |
| GA4 respondendo 400 | Está usando `G-XXXXXXX` em vez do ID numérico |
| Instagram sem alcance | Conta não é Business, ou falta `instagram_manage_insights` |
| YouTube respondendo 403 | Chave restrita demais, ou cota diária estourada |
| Painel só mostra travessões | Aba do mês não existe na planilha, ou nome diferente |
