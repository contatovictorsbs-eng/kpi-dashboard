/**
 * Painel de KPIs — Semenbras, Sementes Nobre e SBS Green.
 *
 * Rotas:
 *   GET /                      painel
 *   GET /api/kpis?month=...    números do mês, já combinados
 *   GET /api/months            meses disponíveis
 *   GET /api/health            diagnóstico das integrações
 */
import { HTML } from './html.js';
import { fetchSheet } from './lib/sheets.js';
import { fetchInstagram, fetchFacebook } from './lib/meta.js';
import { fetchYouTube } from './lib/youtube.js';
import { fetchGA4 } from './lib/ga4.js';
import { BRANDS, buildBrandKPIs, buildSummary } from './lib/merge.js';
import { monthToRange, previousMonthRange } from './lib/util.js';

const MONTHS = [
  'Janeiro 2026', 'Fevereiro 2026', 'Março 2026', 'Abril 2026',
  'Maio 2026', 'Junho 2026', 'Julho 2026', 'Agosto 2026',
  'Setembro 2026', 'Outubro 2026', 'Novembro 2026', 'Dezembro 2026',
];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

/** Nunca deixa uma integração derrubar as outras. */
async function settle(label, promise) {
  try {
    return { label, ok: true, data: await promise };
  } catch (err) {
    return { label, ok: false, error: String(err.message || err) };
  }
}

async function collect(env, monthLabel) {
  const range = monthToRange(monthLabel);
  if (!range) throw new Error(`Mês inválido: ${monthLabel}`);
  const prevRange = previousMonthRange(range);

  const warnings = [];

  // Planilha do mês e do anterior, para calcular variação
  const [sheetRes, prevSheetRes] = await Promise.all([
    settle('planilha', fetchSheet(env.SHEET_ID, monthLabel)),
    settle('planilha-anterior', fetchSheet(env.SHEET_ID, monthToLabel(prevRange))),
  ]);

  if (!sheetRes.ok) warnings.push(`Planilha (${monthLabel}): ${sheetRes.error}`);
  const sheet = sheetRes.ok ? sheetRes.data : null;
  const prevSheet = prevSheetRes.ok ? prevSheetRes.data : null;

  const brands = {};

  for (const brand of BRANDS) {
    const K = brand.key.toUpperCase();

    const [ig, fb, yt, ga] = await Promise.all([
      settle(`instagram:${brand.key}`, fetchInstagram(env.META_TOKEN, env[`IG_USER_ID_${K}`], range)),
      settle(`facebook:${brand.key}`, fetchFacebook(env.META_TOKEN, env[`FB_PAGE_ID_${K}`], range)),
      settle(`youtube:${brand.key}`, fetchYouTube(env.YT_API_KEY, env[`YT_CHANNEL_ID_${K}`], range)),
      settle(`ga4:${brand.key}`, fetchGA4(env, env[`GA4_PROPERTY_${K}`], range)),
    ]);

    for (const r of [ig, fb, yt, ga]) {
      if (!r.ok) warnings.push(`${r.label}: ${r.error}`);
    }

    brands[brand.key] = buildBrandKPIs({
      brand: brand.key,
      sheet,
      prevSheet,
      instagram: ig.ok ? ig.data : null,
      facebook: fb.ok ? fb.data : null,
      youtube: yt.ok ? yt.data : null,
      ga4: ga.ok ? ga.data : null,
      gmn: null, // API do Google Meu Negócio requer aprovação; vem da planilha
    });
  }

  return {
    month: monthLabel,
    generatedAt: new Date().toISOString(),
    sheetHasData: sheet?.hasData ?? false,
    brands,
    summary: buildSummary(brands),
    warnings,
  };
}

function monthToLabel(range) {
  if (!range) return '';
  const names = ['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  return `${names[range.month]} ${range.year}`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/months') {
      return json({ months: MONTHS });
    }

    if (url.pathname === '/api/health') {
      const checks = {
        planilha: Boolean(env.SHEET_ID),
        meta: Boolean(env.META_TOKEN),
        youtube: Boolean(env.YT_API_KEY),
        ga4: Boolean(env.GA4_CLIENT_EMAIL && env.GA4_PRIVATE_KEY),
        cache: Boolean(env.KPI_CACHE),
      };
      return json({ checks });
    }

    if (url.pathname === '/api/kpis') {
      const month = url.searchParams.get('month') || MONTHS[new Date().getMonth()];
      const force = url.searchParams.get('refresh') === '1';
      const cacheKey = `kpis:${month}`;
      const ttlMin = Number(env.CACHE_TTL_MIN || 60);

      if (!force && env.KPI_CACHE) {
        const cached = await env.KPI_CACHE.get(cacheKey, 'json');
        if (cached && Date.now() - new Date(cached.generatedAt).getTime() < ttlMin * 60_000) {
          return json({ ...cached, fromCache: true });
        }
      }

      try {
        const data = await collect(env, month);
        if (env.KPI_CACHE) {
          ctx.waitUntil(
            env.KPI_CACHE.put(cacheKey, JSON.stringify(data), {
              expirationTtl: Math.max(ttlMin * 60 * 24, 3600),
            })
          );
        }
        return json({ ...data, fromCache: false });
      } catch (err) {
        // Falhou tudo: devolve o último retrato bom, se existir
        if (env.KPI_CACHE) {
          const stale = await env.KPI_CACHE.get(cacheKey, 'json');
          if (stale) {
            return json({ ...stale, fromCache: true, stale: true, error: String(err.message) });
          }
        }
        return json({ error: String(err.message || err) }, 502);
      }
    }

    return new Response(HTML, {
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
  },
};
