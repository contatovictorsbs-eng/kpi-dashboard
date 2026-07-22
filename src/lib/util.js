/**
 * Conversão de números escritos por pessoas.
 *
 * A planilha recebe valores digitados à mão, então chega de tudo:
 * "1.234", "1.234,5", "4,8%", "4.8", "-1,8", "+9,1%", "2m 18s".
 *
 * A versão anterior do painel removia todo ponto antes de trocar a vírgula,
 * então "4.8" virava 48. Aqui o separador decimal é decidido olhando o
 * formato inteiro em vez de assumir um dos dois.
 */
export function parseNumber(input) {
  if (input === null || input === undefined) return null;
  if (typeof input === 'number') return Number.isFinite(input) ? input : null;

  let s = String(input).trim();
  if (!s) return null;

  // Sinal de menos tipográfico e espaços finos usados por planilhas
  s = s.replace(/\u2212/g, '-').replace(/[\u00a0\u202f\s]/g, '');

  const negative = /^-/.test(s) || /^\(.*\)$/.test(s);
  s = s.replace(/[^\d.,]/g, '');
  if (!s) return null;

  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');

  if (lastComma !== -1 && lastDot !== -1) {
    // Os dois presentes: o que vier por último é o decimal.
    if (lastComma > lastDot) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
  } else if (lastComma !== -1) {
    // Só vírgula. Três dígitos depois dela e mais de um grupo = milhar.
    const after = s.length - lastComma - 1;
    const groups = s.split(',');
    if (after === 3 && groups.length > 2) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
  } else if (lastDot !== -1) {
    // Só ponto. Mesma lógica.
    const after = s.length - lastDot - 1;
    const groups = s.split('.');
    if (after === 3 && groups.length > 2) s = s.replace(/\./g, '');
    else if (after === 3 && groups.length === 2 && groups[0].length <= 3) {
      // Ambíguo: "1.234" pode ser mil duzentos e trinta e quatro ou 1,234.
      // Em contexto de KPI, milhar é muito mais provável.
      s = s.replace(/\./g, '');
    }
  }

  const n = parseFloat(s);
  if (!Number.isFinite(n)) return null;
  return negative && n > 0 ? -n : n;
}

/** Formata para pt-BR. Devolve travessão quando não há valor. */
export function formatNumber(value, { decimals = 0, suffix = '' } = {}) {
  const n = parseNumber(value);
  if (n === null) return '—';
  return (
    n.toLocaleString('pt-BR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + suffix
  );
}

/** Segundos para "2m 18s". */
export function formatDuration(seconds) {
  const n = parseNumber(seconds);
  if (n === null) return '—';
  const m = Math.floor(n / 60);
  const s = Math.round(n % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

/** Variação percentual entre dois períodos. */
export function pctChange(current, previous) {
  const c = parseNumber(current);
  const p = parseNumber(previous);
  if (c === null || p === null || p === 0) return null;
  return ((c - p) / Math.abs(p)) * 100;
}

/** "Junho 2026" -> { start: '2026-06-01', end: '2026-06-30' } */
const MONTH_NAMES = {
  janeiro: 1, fevereiro: 2, marco: 3, março: 3, abril: 4,
  maio: 5, junho: 6, julho: 7, agosto: 8,
  setembro: 9, outubro: 10, novembro: 11, dezembro: 12,
};

export function monthToRange(label) {
  const m = String(label || '').trim().toLowerCase().match(/^([a-zç]+)\s+(\d{4})$/i);
  if (!m) return null;
  const month = MONTH_NAMES[m[1]];
  if (!month) return null;
  const year = parseInt(m[2], 10);
  const pad = (v) => String(v).padStart(2, '0');
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return {
    start: `${year}-${pad(month)}-01`,
    end: `${year}-${pad(month)}-${pad(lastDay)}`,
    year,
    month,
  };
}

/** Mês anterior ao informado, para calcular variação. */
export function previousMonthRange(range) {
  if (!range) return null;
  const month = range.month === 1 ? 12 : range.month - 1;
  const year = range.month === 1 ? range.year - 1 : range.year;
  const pad = (v) => String(v).padStart(2, '0');
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return {
    start: `${year}-${pad(month)}-01`,
    end: `${year}-${pad(month)}-${pad(lastDay)}`,
    year,
    month,
  };
}

/** Deixa um fetch falhar rápido em vez de segurar a resposta inteira. */
export async function fetchJSON(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const text = await res.text();
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(`Resposta não-JSON (${res.status}): ${text.slice(0, 160)}`);
    }
    if (!res.ok) {
      const detail = body?.error?.message || body?.error_description || res.statusText;
      throw new Error(`${res.status} — ${detail}`);
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}
