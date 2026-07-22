/**
 * Google Analytics 4 — Data API v1beta.
 *
 * Entrega: visitantes, sessões, taxa de rejeição, tempo médio de
 * engajamento e a distribuição de canais de aquisição.
 */
import { fetchJSON } from './util.js';
import { getAccessToken } from './google-auth.js';

const API = 'https://analyticsdata.googleapis.com/v1beta';

const CHANNEL_LABELS = {
  'Organic Search': 'Orgânico',
  'Organic Social': 'Social',
  'Paid Search': 'Pago',
  'Paid Social': 'Pago',
  'Paid Other': 'Pago',
  'Display': 'Pago',
  'Direct': 'Direto',
  'Referral': 'Referência',
  'Email': 'E-mail',
  'Unassigned': 'Não atribuído',
};

async function runReport(env, propertyId, body) {
  const token = await getAccessToken(env);
  return fetchJSON(`${API}/properties/${propertyId}:runReport`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

export async function fetchGA4(env, propertyId, range) {
  if (!propertyId) return null;

  const dateRanges = [{ startDate: range.start, endDate: range.end }];

  const [totals, channels] = await Promise.all([
    runReport(env, propertyId, {
      dateRanges,
      metrics: [
        { name: 'totalUsers' },
        { name: 'sessions' },
        { name: 'bounceRate' },
        { name: 'averageSessionDuration' },
        { name: 'userEngagementDuration' },
      ],
    }),
    runReport(env, propertyId, {
      dateRanges,
      dimensions: [{ name: 'sessionDefaultChannelGroup' }],
      metrics: [{ name: 'sessions' }],
      orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
      limit: 10,
    }),
  ]);

  const row = totals.rows?.[0]?.metricValues || [];
  const value = (i) => (row[i]?.value !== undefined ? Number(row[i].value) : null);

  const users = value(0);
  const sessions = value(1);
  const bounceRate = value(2);
  const avgSessionDuration = value(3);
  const engagementDuration = value(4);

  // Distribuição percentual de canais
  const channelRows = channels.rows || [];
  const totalChannelSessions = channelRows.reduce(
    (sum, r) => sum + Number(r.metricValues[0].value || 0),
    0
  );

  const traffic = {};
  let topChannel = null;
  let topValue = -1;

  for (const r of channelRows) {
    const raw = r.dimensionValues[0].value;
    const label = CHANNEL_LABELS[raw] || raw;
    const s = Number(r.metricValues[0].value || 0);
    traffic[label] = (traffic[label] || 0) + s;
    if (traffic[label] > topValue) {
      topValue = traffic[label];
      topChannel = label;
    }
  }

  const trafficPct = {};
  for (const [label, s] of Object.entries(traffic)) {
    trafficPct[label] = totalChannelSessions ? (s / totalChannelSessions) * 100 : 0;
  }

  return {
    users,
    sessions,
    bounceRate: bounceRate !== null ? bounceRate * 100 : null,
    avgEngagementSeconds:
      sessions && engagementDuration !== null ? engagementDuration / sessions : avgSessionDuration,
    topChannel,
    traffic: trafficPct,
  };
}
