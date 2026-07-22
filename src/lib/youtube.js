/**
 * YouTube Data API v3.
 *
 * A API pública entrega totais acumulados do canal (inscritos e views desde
 * sempre), não recortes mensais. Para vídeos publicados no mês é feita uma
 * busca por data. Métricas mensais de visualização exigiriam a YouTube
 * Analytics API, que precisa de OAuth do dono do canal.
 */
import { fetchJSON } from './util.js';

const API = 'https://www.googleapis.com/youtube/v3';

export async function fetchYouTube(apiKey, channelId, range) {
  if (!apiKey || !channelId) return null;

  const channel = await fetchJSON(
    `${API}/channels?part=statistics&id=${channelId}&key=${apiKey}`
  );

  const stats = channel.items?.[0]?.statistics;
  if (!stats) return null;

  let videosInPeriod = null;
  try {
    const search = await fetchJSON(
      `${API}/search?part=id&channelId=${channelId}&type=video` +
        `&publishedAfter=${range.start}T00:00:00Z` +
        `&publishedBefore=${range.end}T23:59:59Z` +
        `&maxResults=50&key=${apiKey}`
    );
    videosInPeriod = search.pageInfo?.totalResults ?? (search.items || []).length;
  } catch {
    videosInPeriod = null;
  }

  return {
    subscribers: stats.subscriberCount ? Number(stats.subscriberCount) : null,
    views: stats.viewCount ? Number(stats.viewCount) : null,
    videosTotal: stats.videoCount ? Number(stats.videoCount) : null,
    videosInPeriod,
  };
}
