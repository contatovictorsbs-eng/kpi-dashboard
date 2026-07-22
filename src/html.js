export const HTML = /* html */ `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Painel de KPIs — Semenbras · Sementes Nobre · SBS Green</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
<style>
  :root{
    --bg:#F4F7F0; --card:#fff; --line:#E4EBDF; --line-soft:#F0F3ED;
    --ink:#1A2417; --ink-2:#5E7256; --ink-3:#7C8F74; --ink-4:#9AA892;
    --green:#1E4D2B; --up:#2F8E45; --warn:#A9802C; --down:#C0492F;
    --sans:'IBM Plex Sans',system-ui,sans-serif;
    --mono:'IBM Plex Mono',ui-monospace,monospace;
    --display:'Space Grotesk',var(--sans);
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);
       padding:28px 24px 72px;-webkit-font-smoothing:antialiased}
  .wrap{max-width:1240px;margin:0 auto}
  a{color:#2F6B3A}
  :focus-visible{outline:2px solid var(--green);outline-offset:2px;border-radius:6px}

  .eyebrow{font-family:var(--mono);font-size:12px;letter-spacing:.14em;
           text-transform:uppercase;color:var(--ink-2)}
  h1{font-family:var(--display);font-size:clamp(24px,4vw,34px);font-weight:700;
     margin:6px 0 0;letter-spacing:-.02em}

  .top{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap}
  .controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .select-shell{display:flex;align-items:center;gap:8px;background:var(--card);
    border:1px solid var(--line);border-radius:12px;padding:6px 10px 6px 14px}
  .select-shell span{font-family:var(--mono);font-size:11px;color:var(--ink-3)}
  select{border:0;background:transparent;font-family:var(--mono);font-size:13px;
    color:var(--green);font-weight:600;cursor:pointer;padding:3px 4px}
  button.primary{display:inline-flex;align-items:center;gap:6px;background:var(--green);
    color:#fff;border:0;border-radius:12px;padding:10px 15px;font-family:var(--sans);
    font-size:13px;font-weight:600;cursor:pointer}
  button.primary[disabled]{opacity:.55;cursor:progress}

  .status{display:flex;align-items:center;gap:10px;background:var(--card);
    border:1px solid var(--line);border-radius:12px;padding:11px 16px;margin-top:16px;
    font-size:13px;flex-wrap:wrap}
  .dot{width:8px;height:8px;border-radius:50%;background:var(--warn);flex:none}
  .status .spacer{margin-left:auto}

  .tabs{display:flex;gap:6px;flex-wrap:wrap;background:#EAF0E4;padding:6px;
    border-radius:14px;width:fit-content;margin:18px 0 0}
  .tabs button{padding:10px 18px;border:0;cursor:pointer;background:transparent;
    color:#4A5A44;border-radius:10px;font-weight:600;font-size:14px;font-family:var(--sans)}
  .tabs button[aria-selected="true"]{background:var(--green);color:#fff}

  .grid{display:grid;gap:16px;margin-top:20px}
  .g4{grid-template-columns:repeat(4,1fr)}
  .g2{grid-template-columns:repeat(2,1fr)}
  @media(max-width:900px){.g4{grid-template-columns:repeat(2,1fr)}.g2{grid-template-columns:1fr}}
  @media(max-width:520px){.g4{grid-template-columns:1fr}}

  .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px}
  .kpi-label{font-family:var(--mono);font-size:11px;letter-spacing:.1em;
    text-transform:uppercase;color:var(--ink-3);display:flex;align-items:center;gap:6px}
  .kpi-value{font-family:var(--display);font-size:clamp(26px,3.2vw,33px);font-weight:700;
    margin:8px 0 2px;font-variant-numeric:tabular-nums}
  .kpi-delta{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}
  .up{color:var(--up)} .down{color:var(--down)} .flat{color:var(--warn)} .none{color:var(--ink-4)}

  /* Origem do número: cheio = API agora, vazado = planilha, vazio = sem dado */
  .src{width:6px;height:6px;border-radius:50%;flex:none;display:inline-block}
  .src-api{background:var(--up)}
  .src-planilha{background:transparent;box-shadow:inset 0 0 0 1.5px var(--warn)}
  .src-calculado{background:transparent;box-shadow:inset 0 0 0 1.5px var(--up)}
  .src-vazio{background:transparent;box-shadow:inset 0 0 0 1.5px #D3DACD}

  h2.brand{font-family:var(--display);font-size:22px;font-weight:700;margin:0}
  h3{font-family:var(--display);font-size:16px;font-weight:600;margin:0 0 14px}
  .brand-head{display:flex;align-items:center;gap:14px;margin-top:22px;flex-wrap:wrap}
  .avatar{width:46px;height:46px;border-radius:12px;color:#fff;display:flex;
    align-items:center;justify-content:center;font-family:var(--display);
    font-weight:700;font-size:18px;flex:none}
  .handle{font-family:var(--mono);font-size:12px;color:var(--ink-3)}
  .pill{padding:5px 13px;border-radius:999px;font-size:13px;font-weight:600;white-space:nowrap}

  .rows{display:flex;flex-direction:column;gap:11px;font-size:14px}
  .row{display:flex;justify-content:space-between;gap:12px;align-items:baseline;
    border-bottom:1px solid var(--line-soft);padding-bottom:9px}
  .row:last-child{border-bottom:0;padding-bottom:0}
  .row span{color:var(--ink-2)}
  .row strong{font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:6px}

  table{width:100%;border-collapse:collapse;font-size:14px}
  .scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
  th{text-align:left;padding:8px 12px;font-weight:500;color:var(--ink-3);
    font-family:var(--mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;
    white-space:nowrap}
  td{padding:13px 12px;border-top:1px solid var(--line-soft);font-variant-numeric:tabular-nums}
  tbody tr:hover{background:#FAFCF8}

  .platform-head{display:flex;align-items:center;gap:9px;margin:0 0 14px}
  .chip{width:26px;height:26px;border-radius:7px;flex:none}

  .legend{display:flex;gap:18px;flex-wrap:wrap;margin-top:18px;font-size:12px;
    color:var(--ink-3);align-items:center}
  .legend div{display:flex;align-items:center;gap:6px}

  details.diag{margin-top:18px;font-size:13px}
  details.diag summary{cursor:pointer;color:var(--ink-2);font-weight:500}
  details.diag ul{margin:10px 0 0;padding-left:18px;color:var(--down);line-height:1.7}

  .skeleton{color:var(--ink-4)}
  @media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style>
</head>
<body>
<div class="wrap">

  <header class="top">
    <div>
      <div class="eyebrow">Painel de KPIs · Marketing e Diretoria</div>
      <h1>Semenbras · Sementes Nobre · SBS Green</h1>
    </div>
    <div class="controls">
      <label class="select-shell">
        <span>MÊS</span>
        <select id="month" aria-label="Mês de referência"></select>
      </label>
      <button class="primary" id="refresh">↻ Atualizar</button>
    </div>
  </header>

  <div class="status" role="status" aria-live="polite">
    <span class="dot" id="dot"></span>
    <span id="statusText">Carregando números…</span>
    <a class="spacer" id="sheetLink" href="#" target="_blank" rel="noopener">Abrir planilha ↗</a>
  </div>

  <nav class="tabs" role="tablist" aria-label="Marcas">
    <button role="tab" data-tab="geral" aria-selected="true">Visão geral</button>
    <button role="tab" data-tab="sbs" aria-selected="false">SBS Green</button>
    <button role="tab" data-tab="sem" aria-selected="false">Semenbras</button>
    <button role="tab" data-tab="nob" aria-selected="false">Sementes Nobre</button>
  </nav>

  <main id="view"></main>

  <div class="legend">
    <div><span class="src src-api"></span> Direto da rede social</div>
    <div><span class="src src-planilha"></span> Digitado na planilha</div>
    <div><span class="src src-calculado"></span> Calculado sobre o mês anterior</div>
    <div><span class="src src-vazio"></span> Sem dado</div>
  </div>

  <details class="diag" id="diag" hidden>
    <summary>Detalhes técnicos das integrações</summary>
    <ul id="diagList"></ul>
  </details>

</div>

<script>
const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1sPyapgbu5tcQiy2BT_uVtbumI7Gyx-IV8gXdW4xOufw/edit';
const BRANDS = {
  sbs:{name:'SBS Green',handle:'@sbsgreenseeds',site:'sbsgreen.com.br',initials:'SB',color:'#2F6B3A'},
  sem:{name:'Semenbras',handle:'@semenbras',site:'semembras.com.br',initials:'SE',color:'#4C9A5C'},
  nob:{name:'Sementes Nobre',handle:'@sementesnobre',site:'sementesnobre.com.br',initials:'NO',color:'#C0492F'}
};

let state = { tab:'geral', month:null, data:null, loading:false };

const el = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function fmt(metric, {decimals=0, suffix=''}={}) {
  if (!metric || metric.value === null || metric.value === undefined) return '—';
  return metric.value.toLocaleString('pt-BR',
    {minimumFractionDigits:decimals, maximumFractionDigits:decimals}) + suffix;
}
function dur(metric) {
  if (!metric || metric.value === null) return '—';
  const n = metric.value, m = Math.floor(n/60), s = Math.round(n%60);
  return m > 0 ? m+'m '+s+'s' : s+'s';
}
function srcDot(metric) {
  const s = metric?.source || 'vazio';
  const titles = {api:'Vindo da rede social', planilha:'Digitado na planilha',
                  calculado:'Calculado sobre o mês anterior', vazio:'Sem dado'};
  return '<span class="src src-'+s+'" title="'+titles[s]+'"></span>';
}
function delta(metric) {
  if (!metric || metric.value === null) return '<div class="kpi-delta none">Sem comparação</div>';
  const v = metric.value;
  const cls = v > 0.5 ? 'up' : (v < -0.5 ? 'down' : 'flat');
  const arrow = v > 0.5 ? '▲' : (v < -0.5 ? '▼' : '▬');
  return '<div class="kpi-delta '+cls+'">'+arrow+' '+
    Math.abs(v).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%</div>';
}
function status(growth) {
  if (!growth || growth.value === null) return {label:'Sem dado', bg:'#EEF2EA', color:'#8A9683'};
  if (growth.value > 0.5) return {label:'Crescendo', bg:'#E6F2E6', color:'#2F8E45'};
  if (growth.value < -0.5) return {label:'Atenção', bg:'#F7E3DD', color:'#C0492F'};
  return {label:'Estável', bg:'#FBF1DD', color:'#A9802C'};
}
function kpiCard(label, metric, opts) {
  return '<div class="card"><div class="kpi-label">'+srcDot(metric)+esc(label)+'</div>'+
    '<div class="kpi-value">'+fmt(metric, opts)+'</div>'+(opts?.delta || '')+'</div>';
}
function row(label, metric, opts) {
  const v = opts?.duration ? dur(metric) : fmt(metric, opts);
  return '<div class="row"><span>'+esc(label)+'</span><strong>'+srcDot(metric)+v+'</strong></div>';
}

function renderGeral(d) {
  const s = d.summary;
  const mk = (v, dec, suf) => v === null || v === undefined ? '—'
    : v.toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec})+(suf||'');

  let rows = '';
  for (const key of ['sbs','sem','nob']) {
    const b = BRANDS[key], k = d.brands[key], st = status(k.instagram.growth);
    rows += '<tr>'+
      '<td><strong>'+esc(b.name)+'</strong> <span class="handle">'+esc(b.handle)+'</span></td>'+
      '<td>'+fmt(k.instagram.followers)+'</td>'+
      '<td class="'+(k.instagram.growth.value>0?'up':k.instagram.growth.value<0?'down':'flat')+'">'+
        (k.instagram.growth.value===null?'—':(k.instagram.growth.value>0?'+':'')+
        k.instagram.growth.value.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%')+'</td>'+
      '<td>'+fmt(k.site.users)+'</td>'+
      '<td>'+(k.site.topChannel.value ? esc(k.site.topChannel.value) : '—')+'</td>'+
      '<td>'+fmt(k.instagram.engagement,{decimals:1,suffix:'%'})+'</td>'+
      '<td>'+fmt(k.gmn.interactions)+'</td>'+
      '<td><span class="pill" style="background:'+st.bg+';color:'+st.color+'">'+st.label+'</span></td>'+
    '</tr>';
  }

  return '<section class="grid g4">'+
      '<div class="card"><div class="kpi-label">Seguidores no Instagram</div>'+
        '<div class="kpi-value">'+mk(s.followers,0)+'</div>'+
        '<div class="kpi-delta none">Soma das três marcas</div></div>'+
      '<div class="card"><div class="kpi-label">Visitantes nos sites</div>'+
        '<div class="kpi-value">'+mk(s.siteUsers,0)+'</div>'+
        '<div class="kpi-delta none">Soma das três marcas</div></div>'+
      '<div class="card"><div class="kpi-label">Engajamento médio</div>'+
        '<div class="kpi-value">'+mk(s.engagement,1,'%')+'</div>'+
        '<div class="kpi-delta none">Média das três marcas</div></div>'+
      '<div class="card"><div class="kpi-label">Interações no Google Meu Negócio</div>'+
        '<div class="kpi-value">'+mk(s.gmnInteractions,0)+'</div>'+
        '<div class="kpi-delta none">Soma das três marcas</div></div>'+
    '</section>'+
    '<section class="card" style="margin-top:18px">'+
      '<h3>Comparativo entre marcas</h3>'+
      '<div class="scroll"><table><thead><tr>'+
        '<th>Marca</th><th>Seguidores</th><th>Crescimento</th><th>Visitantes</th>'+
        '<th>Origem nº 1</th><th>Engajamento</th><th>GMN</th><th>Status</th>'+
      '</tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '</section>';
}

function renderBrand(key, d) {
  const b = BRANDS[key], k = d.brands[key], st = status(k.instagram.growth);

  const platform = (title, color, rowsHtml) =>
    '<div class="card"><div class="platform-head">'+
      '<span class="chip" style="background:'+color+'"></span><h3 style="margin:0">'+title+'</h3>'+
    '</div><div class="rows">'+rowsHtml+'</div></div>';

  return '<div class="brand-head">'+
      '<div class="avatar" style="background:'+b.color+'">'+b.initials+'</div>'+
      '<div><h2 class="brand">'+esc(b.name)+'</h2>'+
        '<div class="handle">'+esc(b.handle)+' · '+esc(b.site)+'</div></div>'+
      '<span class="pill" style="margin-left:auto;background:'+st.bg+';color:'+st.color+'">'+st.label+'</span>'+
    '</div>'+
    '<section class="grid g4">'+
      kpiCard('Seguidores no Instagram', k.instagram.followers, {delta:delta(k.instagram.growth)})+
      kpiCard('Visitantes no site', k.site.users, {})+
      kpiCard('Engajamento', k.instagram.engagement, {decimals:1, suffix:'%'})+
      kpiCard('Interações no Google Meu Negócio', k.gmn.interactions, {})+
    '</section>'+
    '<section class="grid g2">'+
      '<div class="card"><h3>Instagram</h3><div class="rows">'+
        row('Alcance no mês', k.instagram.reach)+
        row('Posts publicados', k.instagram.posts)+
        row('Salvamentos', k.instagram.saves)+
        row('Novos seguidores', k.instagram.newFollowers)+
      '</div></div>'+
      '<div class="card"><h3>Site</h3><div class="rows">'+
        row('Sessões', k.site.sessions)+
        row('Taxa de rejeição', k.site.bounceRate, {decimals:0, suffix:'%'})+
        row('Tempo médio de engajamento', k.site.engagementTime, {duration:true})+
        '<div class="row"><span>Origem nº 1</span><strong>'+srcDot(k.site.topChannel)+
          (k.site.topChannel.value ? esc(k.site.topChannel.value) : '—')+'</strong></div>'+
      '</div></div>'+
    '</section>'+
    '<section class="grid g2">'+
      platform('Facebook','#1877F2',
        row('Seguidores', k.facebook.followers)+
        row('Alcance no mês', k.facebook.reach)+
        row('Engajamento', k.facebook.engagement,{decimals:1,suffix:'%'}))+
      platform('LinkedIn','#0A66C2',
        row('Seguidores', k.linkedin?.followers || {value:null,source:'vazio'})+
        row('Impressões', k.linkedin?.impressions || {value:null,source:'vazio'})+
        row('Engajamento', k.linkedin?.engagement || {value:null,source:'vazio'},{decimals:1,suffix:'%'}))+
      platform('YouTube','#FF0000',
        row('Inscritos', k.youtube.subscribers)+
        row('Visualizações totais', k.youtube.views)+
        row('Vídeos publicados no mês', k.youtube.videos))+
      platform('Google Meu Negócio','#34A853',
        row('Buscas', k.gmn.searches)+
        row('Visualizações', k.gmn.views)+
        row('Ligações', k.gmn.calls)+
        row('Pedidos de rota', k.gmn.directions))+
    '</section>';
}

function render() {
  const view = el('view');
  if (state.loading && !state.data) {
    view.innerHTML = '<section class="grid g4">'+
      Array(4).fill('<div class="card"><div class="kpi-label">Carregando</div>'+
        '<div class="kpi-value skeleton">—</div></div>').join('')+'</section>';
    return;
  }
  if (!state.data) { view.innerHTML = '<div class="card">Não foi possível carregar os números.</div>'; return; }
  view.innerHTML = state.tab === 'geral' ? renderGeral(state.data) : renderBrand(state.tab, state.data);
}

function setStatus(text, color) {
  el('statusText').textContent = text;
  el('statusText').style.color = color;
  el('dot').style.background = color;
}

async function load() {
  state.loading = true;
  el('refresh').disabled = true;
  render();
  setStatus('Buscando números de ' + state.month + '…', '#A9802C');

  try {
    const res = await fetch('/api/kpis?month=' + encodeURIComponent(state.month));
    const data = await res.json();
    if (data.error && !data.brands) throw new Error(data.error);

    state.data = data;
    const when = new Date(data.generatedAt).toLocaleString('pt-BR',
      {day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});

    if (data.stale) setStatus('Sem conexão agora. Mostrando o último retrato, de ' + when + '.', '#A9802C');
    else if (data.warnings?.length) setStatus(state.month + ' · atualizado ' + when +
      ' · ' + data.warnings.length + ' integração(ões) sem responder', '#A9802C');
    else setStatus(state.month + ' · atualizado ' + when, '#2F8E45');

    const diag = el('diag');
    if (data.warnings?.length) {
      diag.hidden = false;
      el('diagList').innerHTML = data.warnings.map(w => '<li>'+esc(w)+'</li>').join('');
    } else diag.hidden = true;

  } catch (err) {
    setStatus('Não foi possível carregar: ' + err.message, '#C0492F');
  } finally {
    state.loading = false;
    el('refresh').disabled = false;
    render();
  }
}

async function init() {
  el('sheetLink').href = SHEET_URL;

  const res = await fetch('/api/months');
  const { months } = await res.json();
  const sel = el('month');
  sel.innerHTML = months.map(m => '<option>'+esc(m)+'</option>').join('');

  const saved = localStorage.getItem('kpi_month');
  state.month = months.includes(saved) ? saved : months[new Date().getMonth()];
  sel.value = state.month;

  sel.addEventListener('change', () => {
    state.month = sel.value;
    localStorage.setItem('kpi_month', state.month);
    load();
  });

  el('refresh').addEventListener('click', async () => {
    el('refresh').disabled = true;
    await fetch('/api/kpis?refresh=1&month=' + encodeURIComponent(state.month));
    load();
  });

  document.querySelectorAll('[role="tab"]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[role="tab"]').forEach(b =>
        b.setAttribute('aria-selected', String(b === btn)));
      state.tab = btn.dataset.tab;
      render();
    });
  });

  load();
}

init();
</script>
</body>
</html>`;
