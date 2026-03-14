let currentTicker = '';
let currentRange = '1mo';
let priceChart = null;

function quickLoad(ticker) {
  document.getElementById('tickerInput').value = ticker;
  loadStock();
}

async function loadStock() {
  const ticker = document.getElementById('tickerInput').value.trim().toUpperCase();
  if (!ticker) return;
  currentTicker = ticker;

  setUI('loading');

  try {
    const res = await fetch(`/api/quote/${ticker}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.error);
    renderQuote(json.data);
    setUI('dashboard');
    loadHistory(ticker, currentRange);
  } catch (e) {
    document.getElementById('errorBox').textContent = e.message || 'Failed to fetch data.';
    setUI('error');
  }
}

function renderQuote(d) {
  document.getElementById('stockName').textContent = d.name;
  document.getElementById('stockMeta').textContent = `${d.ticker} · ${d.exchange} · ${d.currency}`;
  document.getElementById('stockPrice').textContent = `$${d.price.toFixed(2)}`;

  const badge = document.getElementById('changeBadge');
  const up = d.change >= 0;
  badge.textContent = `${up ? '+' : ''}${d.change.toFixed(2)} (${up ? '+' : ''}${d.change_pct.toFixed(2)}%) today`;
  badge.className = 'change-badge ' + (up ? 'up' : 'down');

  document.getElementById('mOpen').textContent = fmt(d.open);
  document.getElementById('mHigh').textContent = fmt(d.day_high);
  document.getElementById('mLow').textContent = fmt(d.day_low);
  document.getElementById('m52H').textContent = fmt(d.week52_high);
  document.getElementById('m52L').textContent = fmt(d.week52_low);
  document.getElementById('mCap').textContent = fmtCap(d.market_cap);
  document.getElementById('mVol').textContent = fmtVol(d.volume);
  document.getElementById('mPrev').textContent = fmt(d.prev_close);
}

async function loadHistory(ticker, range) {
  try {
    const res = await fetch(`/api/history/${ticker}?range=${range}`);
    const json = await res.json();
    if (!json.success) return;
    renderChart(json.data, ticker);
  } catch (e) {}
}

function renderChart(history, ticker) {
  const labels = history.map(h => h.date);
  const prices = history.map(h => h.price);
  const up = prices[prices.length - 1] >= prices[0];
  const color = up ? '#22c98a' : '#f04f4f';
  const fillColor = up ? 'rgba(34,201,138,0.08)' : 'rgba(240,79,79,0.08)';

  if (priceChart) priceChart.destroy();
  priceChart = new Chart(document.getElementById('priceChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: ticker,
        data: prices,
        borderColor: color,
        backgroundColor: fillColor,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 5,
        fill: true,
        tension: 0.35
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: 'index', intersect: false,
          callbacks: { label: ctx => ` $${ctx.parsed.y.toFixed(2)}` }
        }
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 7, autoSkip: true, color: '#5f5f70', font: { size: 11, family: 'DM Mono' } },
          grid: { display: false },
          border: { color: 'rgba(255,255,255,0.06)' }
        },
        y: {
          ticks: { color: '#5f5f70', font: { size: 11, family: 'DM Mono' }, callback: v => `$${v}` },
          grid: { color: 'rgba(255,255,255,0.04)' },
          border: { display: false }
        }
      }
    }
  });
}

function setRange(range, btn) {
  currentRange = range;
  document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  if (currentTicker) loadHistory(currentTicker, range);
}

function setUI(state) {
  document.getElementById('errorBox').style.display = 'none';
  document.getElementById('loadingBox').style.display = 'none';
  document.getElementById('dashboard').style.display = 'none';
  document.getElementById('emptyState').style.display = 'none';

  if (state === 'loading') document.getElementById('loadingBox').style.display = 'flex';
  else if (state === 'error') document.getElementById('errorBox').style.display = 'block';
  else if (state === 'dashboard') document.getElementById('dashboard').style.display = 'block';
  else document.getElementById('emptyState').style.display = 'block';
}

function fmt(n) { return n ? `$${parseFloat(n).toFixed(2)}` : '—'; }
function fmtCap(n) {
  if (!n) return '—';
  if (n >= 1e12) return `$${(n/1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n/1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n/1e6).toFixed(2)}M`;
  return `$${n}`;
}
function fmtVol(n) {
  if (!n) return '—';
  if (n >= 1e9) return `${(n/1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n/1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n/1e3).toFixed(1)}K`;
  return n;
}

document.getElementById('tickerInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') loadStock();
});
