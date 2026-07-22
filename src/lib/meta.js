/**
 * Meta Graph API — Instagram Business e Página do Facebook.
 *
 * Limites que valem conhecer:
 *  - Insights do Instagram só voltam 30 dias para trás em alguns períodos,
 *    então meses antigos podem vir vazios. A planilha cobre esse caso.
 *  - Salvamentos e engajamento não existem no nível da conta: é preciso
 *    somar as métricas de cada post publicado no período.
 */
import { fetchJSON } from './util.js';

const GRAPH = 'https://graph.facebook.com/v21.0';

function toUnix(dateStr, endOfDay = false) {
  const d = new Date(`${dateStr}T${endOfDay ? '23:59:59' : '00:00:00'}Z`);
  return Math.floor(d.getTime() / 1000);
}

/* ------------------------------------------------------------------ */
/* Instagram                                                           */
/* ------------------------------------------------------------------ */

export async function fetchInstagram(token, igUserId, range) {
  if (!token || !igUserId) return null;

  const since = toUnix(range.start);
  const until = toUnix(range.end, true);

  const profile = await fetchJSON(
    `${GRAPH}/${igUserId}?fields=followers_count,media_count&access_token=${token}`
  );

  // Alcance do período
  let reach = null;
  try {
    const insights = await fetchJSON(
      `${GRAPH}/${igUserId}/insights?metric=reach&period=day` +
        `&since=${since}&until=${until}&access_token=${token}`
    );
    const values = insights.data?.[0]?.values || [];
    reach = values.reduce((sum, v) => sum + (v.value || 0), 0);
  } catch {
    reach = null;
  }

  // Posts do período, com engajamento e salvamentos
  let postsCount = 0;
  let saves = 0;
  let interactions = 0;
  let postReach = 0;

  try {
    const media = await fetchJSON(
      `${GRAPH}/${igUserId}/media?fields=id,timestamp,like_count,comments_count,` +
        `insights.metric(saved,reach)&limit=100&since=${since}&until=${until}` +
        `&access_token=${token}`
    );

    for (const post of media.data || []) {
      const ts = new Date(post.timestamp).getTime() / 1000;
      if (ts < since || ts > until) continue;
      postsCount++;
      interactions += (post.like_count || 0) + (post.comments_count || 0);
      for (const metric of post.insights?.data || []) {
        const v = metric.values?.[0]?.value || 0;
        if (metric.name === 'saved') saves += v;
        if (metric.name === 'reach') postReach += v;
      }
    }
    interactions += saves;
  } catch {
    // Sem permissão de insights de mídia: mantém os zeros e cai na planilha
  }

  const base = reach || postReach || profile.followers_count;
  const engagementRate = base ? (interactions / base) * 100 : null;

  return {
    followers: profile.followers_count ?? null,
    reach: reach ?? (postReach || null),
    postsCount: postsCount || null,
    saves: saves || null,
    engagementRate,
  };
}

/* ------------------------------------------------------------------ */
/* Facebook                                                            */
/* ------------------------------------------------------------------ */

export async function fetchFacebook(token, pageId, range) {
  if (!token || !pageId) return null;

  const since = toUnix(range.start);
  const until = toUnix(range.end, true);

  const profile = await fetchJSON(
    `${GRAPH}/${pageId}?fields=followers_count,fan_count&access_token=${token}`
  );

  let reach = null;
  let engaged = null;

  try {
    const insights = await fetchJSON(
      `${GRAPH}/${pageId}/insights?metric=page_impressions_unique,page_post_engagements` +
        `&period=day&since=${since}&until=${until}&access_token=${token}`
    );
    for (const metric of insights.data || []) {
      const total = (metric.values || []).reduce((s, v) => s + (v.value || 0), 0);
      if (metric.name === 'page_impressions_unique') reach = total;
      if (metric.name === 'page_post_engagements') engaged = total;
    }
  } catch {
    // Página sem permissão read_insights
  }

  return {
    followers: profile.followers_count ?? profile.fan_count ?? null,
    reach,
    engagementRate: reach && engaged ? (engaged / reach) * 100 : null,
  };
}
