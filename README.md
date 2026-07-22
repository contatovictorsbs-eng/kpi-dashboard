# Painel de KPIs

Semenbras · Sementes Nobre · SBS Green

Reúne num só lugar os números de Instagram, Facebook, YouTube, site e Google
Meu Negócio das três marcas, com um seletor de mês.

---

## Como funciona

O painel roda inteiro num Cloudflare Worker. O navegador nunca fala com as
redes sociais — ele pede `/api/kpis` ao Worker, que busca em cada API, mistura
com a planilha e devolve pronto. Isso existe por dois motivos: os tokens não
podem ficar visíveis no navegador, e o CORS bloquearia as chamadas de qualquer
jeito.

```
Navegador ──▶ Worker ──┬──▶ Instagram / Facebook   (Meta Graph API)
                       ├──▶ YouTube                (Data API v3)
                       ├──▶ Site                   (GA4 Data API)
                       └──▶ Planilha do Google     (CSV)
                              │
                              └── LinkedIn e detalhes do GMN,
                                  além de servir de reserva
```

### De onde vem cada número

Nem tudo tem API. O painel mostra a origem de cada valor com um ponto ao lado:

| Marcador | Significado |
|---|---|
| ● cheio verde | Veio da rede social agora |
| ○ contorno amarelo | Digitado na planilha |
| ○ contorno verde | Calculado sobre o mês anterior |
| ○ contorno cinza | Sem dado |

Antes isso era invisível: números de exemplo e números reais tinham a mesma
aparência. Um relatório para a diretoria não deveria depender de alguém lembrar
qual era qual.

### O que continua na planilha

- **LinkedIn** — a Community Management API só é liberada para parceiros
  aprovados pela LinkedIn. Na prática, não sai.
- **Google Meu Negócio** — a API existe mas exige um pedido de acesso ao
  Google que costuma levar semanas.
- **Qualquer mês antigo** que as APIs não retornem mais.

A planilha também é a reserva: se uma API cair, o painel usa o que estiver lá
e avisa na tela.

---

## Rodando na sua máquina

```bash
npm install
cp .dev.vars.example .dev.vars   # preencha os tokens
npm run dev
```

Abre em `http://localhost:8787`. Sem tokens preenchidos ele ainda funciona,
puxando tudo da planilha.

Para conferir o que está configurado: `http://localhost:8787/api/health`

---

## Publicando

```bash
npx wrangler login
npx wrangler kv namespace create KPI_CACHE   # cole o id no wrangler.toml
npx wrangler deploy
```

Depois disso, todo push na `main` publica sozinho pelo GitHub Actions.

---

## Estrutura

```
src/
├── index.js            rotas e cache
├── html.js             o painel
└── lib/
    ├── util.js         conversão de números, datas
    ├── sheets.js       leitura da planilha
    ├── meta.js         Instagram e Facebook
    ├── youtube.js      YouTube
    ├── ga4.js          Google Analytics
    ├── google-auth.js  assinatura JWT da service account
    └── merge.js        junta as fontes e registra a origem
```

## Rotas

| Rota | O que faz |
|---|---|
| `/` | O painel |
| `/api/kpis?month=Junho%202026` | Números do mês |
| `/api/kpis?...&refresh=1` | Ignora o cache e busca de novo |
| `/api/months` | Meses disponíveis |
| `/api/health` | Quais integrações estão configuradas |

---

**Primeira vez aqui?** O passo a passo de tokens e permissões está em
[SETUP.md](./SETUP.md).
