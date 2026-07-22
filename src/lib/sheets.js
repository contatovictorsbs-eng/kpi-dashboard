/**
 * Leitura da planilha do Google publicada como CSV.
 *
 * Continua sendo a fonte dos KPIs que nenhuma API entrega — LinkedIn e o
 * detalhamento do Google Meu Negócio — e o retrato do mês quando uma API
 * falha ou perde o histórico.
 *
 * Estrutura esperada: uma aba por mês ("Junho 2026"), coluna B com o nome
 * do KPI e colunas E, F, G com SBS Green, Semenbras e Sementes Nobre.
 */

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cur = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cur += '"';
          i++;
        } else quoted = false;
      } else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cur);
      cur = '';
    } else if (c === '\n') {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else if (c !== '\r') cur += c;
  }
  if (cur !== '' || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

export async function fetchSheet(sheetId, monthLabel) {
  const url =
    `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv` +
    `&sheet=${encodeURIComponent(monthLabel)}`;

  const res = await fetch(url, { cf: { cacheTtl: 300 } });
  if (!res.ok) throw new Error(`Planilha respondeu ${res.status}`);

  const text = await res.text();
  if (/^\s*</.test(text)) {
    throw new Error('A planilha não está compartilhada publicamente');
  }

  const rows = parseCSV(text);
  const byLabel = {};
  let hasData = false;

  for (const r of rows) {
    const label = (r[1] || '').trim();
    if (!label || label === 'KPI') continue;
    const sbs = (r[4] || '').trim();
    const sem = (r[5] || '').trim();
    const nob = (r[6] || '').trim();
    byLabel[label] = { sbs, sem, nob };
    if (sbs || sem || nob) hasData = true;
  }

  return { byLabel, hasData };
}

/** Lê um KPI da planilha para uma marca. Devolve null se estiver em branco. */
export function sheetValue(sheet, label, brand) {
  if (!sheet) return null;
  const row = sheet.byLabel[label];
  if (!row) return null;
  const v = row[brand];
  return v === '' || v === undefined ? null : v;
}
