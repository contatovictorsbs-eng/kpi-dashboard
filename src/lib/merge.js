/**
 * Junta as fontes num único conjunto de KPIs.
 *
 * Cada métrica carrega de onde veio: "api", "planilha" ou "vazio". O painel
 * mostra isso, porque um número da planilha digitado semanas atrás e um
 * número vindo da API agora não merecem a mesma confiança — e antes disso
 * ficava invisível.
 */
import { parseNumber, pctChange } from './util.js';
import { sheetValue } from './sheets.js';

export const BRANDS = [
  { key: 'sbs', name: 'SBS Green', handle: '@sbsgreenseeds', site: 'sbsgreen.com.br', initials: 'SB', color: '#2F6B3A' },
  { key: 'sem', name: 'Semenbras', handle: '@semenbras', site: 'semembras.com.br', initials: 'SE', color: '#4C9A5C' },
  { key: 'nob', name: 'Sementes Nobre', handle: '@sementesnobre', site: 'sementesnobre.com.br', initials: 'NO', color: '#C0492F' },
];

/** Primeiro valor não-nulo vence, guardando a origem. */
function pick(apiValue, sheetRaw) {
  if (apiValue !== null && apiValue !== undefined && Number.isFinite(apiValue)) {
    return { value: apiValue, source: 'api' };
  }
  const parsed = parseNumber(sheetRaw);
  if (parsed !== null) return { value: parsed, source: 'planilha' };
  return { value: null, source: 'vazio' };
}

/** Igual ao pick, mas para texto (origem de tráfego). */
function pickText(apiValue, sheetRaw) {
  if (apiValue) return { value: apiValue, source: 'api' };
  if (sheetRaw) return { value: String(sheetRaw).trim(), source: 'planilha' };
  return { value: null, source: 'vazio' };
}

export function buildBrandKPIs({ brand, sheet, prevSheet, instagram, facebook, youtube, ga4, gmn }) {
  const b = brand;
  const S = (label) => sheetValue(sheet, label, b);
  const P = (label) => sheetValue(prevSheet, label, b);

  const followers = pick(instagram?.followers, S('Seguidores (total)'));

  // Crescimento: se houver o mês anterior, calcula. Senão usa o digitado.
  let growth = pick(null, S('Crescimento (%)'));
  const prevFollowers = parseNumber(P('Seguidores (total)'));
  if (followers.value !== null && prevFollowers !== null) {
    const change = pctChange(followers.value, prevFollowers);
    if (change !== null) growth = { value: change, source: 'calculado' };
  }

  return {
    instagram: {
      followers,
      growth,
      newFollowers: pick(null, S('Novos seguidores no mês')),
      reach: pick(instagram?.reach, S('Alcance no mês')),
      posts: pick(instagram?.postsCount, S('Posts publicados no mês')),
      saves: pick(instagram?.saves, S('Salvamentos')),
      engagement: pick(instagram?.engagementRate, S('Engajamento (%)')),
    },
    site: {
      users: pick(ga4?.users, S('Usuários (visitantes)')),
      sessions: pick(ga4?.sessions, S('Sessões')),
      bounceRate: pick(ga4?.bounceRate, S('Taxa de rejeição (%)')),
      engagementTime: pick(
        ga4?.avgEngagementSeconds,
        S('Tempo médio de engajamento')
      ),
      topChannel: pickText(ga4?.topChannel, deduceTopChannel(sheet, b)),
    },
    facebook: {
      followers: pick(facebook?.followers, S('Facebook — Seguidores')),
      reach: pick(facebook?.reach, S('Facebook — Alcance')),
      engagement: pick(facebook?.engagementRate, S('Facebook — Engajamento (%)')),
    },
    youtube: {
      subscribers: pick(youtube?.subscribers, S('YouTube — Inscritos')),
      views: pick(youtube?.views, S('YouTube — Visualizações')),
      videos: pick(youtube?.videosInPeriod, S('YouTube — Vídeos publicados')),
    },
    gmn: {
      interactions: pick(gmn?.interactions, S('Interações totais')),
      searches: pick(gmn?.searches, S('Buscas (como te encontraram)')),
      views: pick(gmn?.views, S('Visualizações')),
      calls: pick(gmn?.calls, S('Ligações')),
      directions: pick(gmn?.directions, S('Pedidos de rota')),
    },
  };
}

/** Se a planilha traz os percentuais de tráfego, o maior vira a origem nº 1. */
function deduceTopChannel(sheet, brand) {
  if (!sheet) return null;
  const map = {
    'Orgânico': '% tráfego Orgânico',
    'Social': '% tráfego Social',
    'Pago': '% tráfego Pago',
    'Direto': '% tráfego Direto',
    'Referência': '% Referência',
  };
  let best = null;
  let bestValue = -1;
  for (const [label, key] of Object.entries(map)) {
    const n = parseNumber(sheetValue(sheet, key, brand));
    if (n !== null && n > bestValue) {
      bestValue = n;
      best = label;
    }
  }
  return best;
}

/** Totais da visão geral. Só soma quando as três marcas têm o número. */
export function buildSummary(brands) {
  const sum = (path) => {
    const values = BRANDS.map((b) => getPath(brands[b.key], path)?.value);
    if (values.some((v) => v === null || v === undefined)) return null;
    return values.reduce((a, c) => a + c, 0);
  };
  const avg = (path) => {
    const values = BRANDS.map((b) => getPath(brands[b.key], path)?.value).filter(
      (v) => v !== null && v !== undefined
    );
    if (!values.length) return null;
    return values.reduce((a, c) => a + c, 0) / values.length;
  };

  return {
    followers: sum('instagram.followers'),
    siteUsers: sum('site.users'),
    engagement: avg('instagram.engagement'),
    gmnInteractions: sum('gmn.interactions'),
  };
}

function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);
}

/** Selo de status derivado do crescimento de seguidores. */
export function statusFor(growthValue) {
  if (growthValue === null || growthValue === undefined) {
    return { label: 'Sem dado', bg: '#EEF2EA', color: '#8A9683' };
  }
  if (growthValue > 0.5) return { label: 'Crescendo', bg: '#E6F2E6', color: '#2F8E45' };
  if (growthValue < -0.5) return { label: 'Atenção', bg: '#F7E3DD', color: '#C0492F' };
  return { label: 'Estável', bg: '#FBF1DD', color: '#A9802C' };
}
