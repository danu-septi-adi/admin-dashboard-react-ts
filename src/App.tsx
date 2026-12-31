import { useEffect, useState } from 'react';

const DEFAULT_CFG = {
  mode: 'standalone' as 'standalone' | 'integrated',
  analyticsApi: 'http://localhost:8404',
  catalogApi: 'http://localhost:8201',
  integrationApi: 'http://localhost:8501',
  webhookApi: 'http://localhost:8502',
  searchApi: 'http://localhost:8503',
  reportingApi: 'http://localhost:8701',
};

interface Kpis {
  totalProducts: number;
  freeProducts: number;
  paidServices: number;
  estimatedGmvIdr: number;
  forecastGrowthPct: number;
  conversionRatePct: number;
  activeUsers30d: number;
  aiConfidencePct: number;
}
interface TrendPoint { month: string; actual: number | null; forecast: number; }
interface RecItem { slug: string; name: string; category: string; score: number; reason: string; }
interface Anomaly { severity: string; title: string; detail: string; source: string; }
interface Product { slug: string; sku: string; name: string; category: string; price: number; isFree: boolean; rating: number; }

export function App() {
  const [kpis, setKpis] = useState<Kpis>({
    totalProducts: 6, freeProducts: 5, paidServices: 1,
    estimatedGmvIdr: 48500000, forecastGrowthPct: 24.6,
    conversionRatePct: 4.8, activeUsers30d: 3420, aiConfidencePct: 91.4,
  });
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [recs, setRecs] = useState<RecItem[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [summary, setSummary] = useState<{ headline: string; bullets: string[] } | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [aiStatus, setAiStatus] = useState('checking');
  const [catStatus, setCatStatus] = useState('checking');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cfg, setCfg] = useState<typeof DEFAULT_CFG>(() => {
    try {
      const raw = localStorage.getItem('cg_command_settings');
      return raw ? { ...DEFAULT_CFG, ...JSON.parse(raw) } : DEFAULT_CFG;
    } catch { return DEFAULT_CFG; }
  });
  const [goStatus, setGoStatus] = useState({
    integration: { online: false, events: 0 },
    webhook: { online: false, deliveries: 0, dlq: 0 },
    search: { online: false, indexed: 0, source: 'offline' },
    reporting: { online: false, total: 0 },
  });

  const saveCfg = (next: typeof DEFAULT_CFG) => {
    setCfg(next);
    try { localStorage.setItem('cg_command_settings', JSON.stringify(next)); } catch {}
    setSettingsOpen(false);
  };

  useEffect(() => {
    Promise.all([
      fetch(`${cfg.analyticsApi}/health/ready`).then((r) => r.json()).then((d) => setAiStatus(d.storage || 'live')).catch(() => setAiStatus('offline')),
      fetch(`${cfg.analyticsApi}/api/v1/analytics/overview`).then((r) => r.json()).then((d) => d.kpis && setKpis(d.kpis)).catch(() => {}),
      fetch(`${cfg.analyticsApi}/api/v1/analytics/sales-trend`).then((r) => r.json()).then((d) => d.series && setTrend(d.series)).catch(() => {}),
      fetch(`${cfg.analyticsApi}/api/v1/analytics/recommendations`).then((r) => r.json()).then((d) => d.data && setRecs(d.data)).catch(() => {}),
      fetch(`${cfg.analyticsApi}/api/v1/analytics/anomalies`).then((r) => r.json()).then((d) => d.data && setAnomalies(d.data)).catch(() => {}),
      fetch(`${cfg.analyticsApi}/api/v1/analytics/ai-summary`).then((r) => r.json()).then((d) => setSummary(d)).catch(() => {}),
      fetch(`${cfg.catalogApi}/api/v1/products`).then((r) => r.json()).then((d) => { setProducts(d.data || []); setCatStatus(d.storage || 'live'); }).catch(() => setCatStatus('offline')),
      fetch(`${cfg.integrationApi}/health/ready`).then((r) => r.json()).then((d) => setGoStatus((s) => ({ ...s, integration: { online: true, events: d.events ?? 0 } }))).catch(() => {}),
      fetch(`${cfg.webhookApi}/health/ready`).then((r) => r.json()).then((d) => setGoStatus((s) => ({ ...s, webhook: { online: true, deliveries: d.deliveries ?? 0, dlq: d.dlqCount ?? 0 } }))).catch(() => {}),
      fetch(`${cfg.searchApi}/health/ready`).then((r) => r.json()).then((d) => setGoStatus((s) => ({ ...s, search: { online: true, indexed: d.indexed ?? 0, source: d.source ?? 'live' } }))).catch(() => {}),
      fetch(`${cfg.reportingApi}/health/ready`).then((r) => r.json()).then((d) => setGoStatus((s) => ({ ...s, reporting: { online: true, total: d.reportCount ?? 0 } }))).catch(() => {}),
    ]);
  }, [cfg]);

  const maxVal = Math.max(70, ...trend.map((t) => Math.max(t.actual ?? 0, t.forecast)));

  return (
    <div className="shell">
      {/* Separated Status Indicator Bar */}
      <div className="status-bar" aria-label="Status Layanan">
        <span className="badge mono"><span className={`dot ${aiStatus === 'offline' ? 'warn' : ''}`} />AI: {aiStatus}</span>
        <span className="badge mono"><span className={`dot ${catStatus === 'offline' ? 'warn' : ''}`} />Catalog: {catStatus}</span>
        <span className="badge mono">Mode: {cfg.mode}</span>
      </div>

      {/* Clean Inline Navigation Bar (with Burger Toggle) */}
      <header className="glass topbar">
        <a className="brand" href="/">
          <img src="/brand/logo-cg-dark-bg.png" alt="Compastian Group" />
          <span style={{ fontWeight: 800, fontSize: 15, letterSpacing: '0.06em' }}>
            COMPASTIAN <span style={{ fontWeight: 400, color: '#9ca3af' }}>COMMAND</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Navigasi Utama">
          <a href="http://localhost:3000/" target="_blank" rel="noreferrer">Marketfront ↗</a>
          <a href="http://localhost:8082/" target="_blank" rel="noreferrer">Company Profile ↗</a>
          <button type="button" className="nav-btn mono" onClick={() => setSettingsOpen(true)}>
            ⚙ Settings
          </button>
          <a className="btn-primary" href={`${cfg.analyticsApi}/docs`} target="_blank" rel="noreferrer">FastAPI Docs</a>
        </nav>

        <button
          type="button"
          className="burger-btn"
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          )}
        </button>

        {menuOpen && (
          <nav className="glass mobile-menu" aria-label="Menu Mobile">
            <a href="http://localhost:3000/" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>Marketfront ↗</a>
            <a href="http://localhost:8082/" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>Company Profile ↗</a>
            <button type="button" className="nav-btn mono" onClick={() => { setMenuOpen(false); setSettingsOpen(true); }}>
              ⚙ Settings ({cfg.mode})
            </button>
            <a className="btn-primary" style={{ textAlign: 'center' }} href={`${cfg.analyticsApi}/docs`} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
              FastAPI Docs
            </a>
          </nav>
        )}
      </header>

      <section style={{ padding: '12px 4px 8px' }}>
        <div className="mono" style={{ fontSize: 11, color: '#ff6a1a', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
          React + TypeScript • FastAPI AI Analytics • NestJS Catalog
        </div>
        <h1 style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.6rem)', marginTop: 8, color: '#fff' }}>
          Marketplace Command &amp; AI Analytics
        </h1>
        <p style={{ color: '#9ca3af', maxWidth: 680, marginTop: 8, fontSize: 15 }}>
          Pusat kendali ekosistem Compastian Group: pemantauan GMV, prediksi permintaan AI, rekomendasi produk, anomali operasional, dan sinkronisasi katalog langsung.
        </p>
      </section>

      <section className="kpi-grid">
        <div className="glass kpi">
          <div className="kpi-label mono">Estimasi GMV (Bulan Ini)</div>
          <div className="kpi-val">Rp {(kpis.estimatedGmvIdr / 1_000_000).toFixed(1)} Jt</div>
          <div className="kpi-sub">↑ Proyeksi +{kpis.forecastGrowthPct}% bulan depan</div>
        </div>
        <div className="glass kpi">
          <div className="kpi-label mono">Total Produk &amp; Layanan</div>
          <div className="kpi-val">{kpis.totalProducts}</div>
          <div className="kpi-sub">{kpis.freeProducts} gratis • {kpis.paidServices} layanan kustom</div>
        </div>
        <div className="glass kpi">
          <div className="kpi-label mono">Pengguna Aktif (30 Hari)</div>
          <div className="kpi-val">{kpis.activeUsers30d.toLocaleString('id-ID')}</div>
          <div className="kpi-sub">Konversi {kpis.conversionRatePct}%</div>
        </div>
        <div className="glass kpi">
          <div className="kpi-label mono">Akurasi Model AI</div>
          <div className="kpi-val">{kpis.aiConfidencePct}%</div>
          <div className="kpi-sub">compastian-ranker-v1</div>
        </div>
      </section>

      <div className="main-grid">
        <section className="glass card">
          <div className="card-head">
            <h2 className="card-title">Tren Penjualan vs Prediksi AI (Juta Rp)</h2>
            <span className="mono" style={{ fontSize: 11, color: '#ffb020' }}>Jan* = Forecast</span>
          </div>
          <div className="chart-wrap">
            <svg viewBox="0 0 640 230" width="100%" height="230" role="img" aria-label="Sales trend chart">
              {trend.map((pt, i) => {
                const x = 42 + i * 86;
                const hAct = pt.actual != null ? (pt.actual / maxVal) * 160 : 0;
                const hFor = (pt.forecast / maxVal) * 160;
                return (
                  <g key={pt.month}>
                    <rect x={x + 22} y={185 - hFor} width="22" height={hFor} rx="6" fill="rgba(255,176,32,0.35)" stroke="#ffb020" strokeWidth="1" />
                    {pt.actual != null && (
                      <rect x={x} y={185 - hAct} width="22" height={hAct} rx="6" fill="#ff6a1a" />
                    )}
                    <text x={x + 22} y="208" textAnchor="middle" fill="#9ca3af" fontSize="12" fontFamily="JetBrains Mono, monospace">
                      {pt.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <section className="glass card">
          <div className="card-head">
            <h2 className="card-title">Ringkasan Eksekutif AI</h2>
          </div>
          <p style={{ fontSize: 14, color: '#f8fafc', fontWeight: 600, marginTop: 0 }}>
            {summary?.headline ?? 'Memuat analisis AI dari FastAPI...'}
          </p>
          <ul style={{ paddingLeft: 18, color: '#9ca3af', fontSize: 13.5, lineHeight: 1.7 }}>
            {(summary?.bullets ?? []).map((b) => (
              <li key={b} style={{ marginBottom: 8 }}>{b}</li>
            ))}
          </ul>
        </section>
      </div>

      <div className="main-grid">
        <section className="glass card">
          <div className="card-head">
            <h2 className="card-title">Rekomendasi Produk AI</h2>
          </div>
          <div className="list">
            {recs.map((r) => (
              <div key={r.slug} className="item">
                <div className="item-top">
                  <span className="item-title">{r.name}</span>
                  <span className="score mono">Score {r.score}</span>
                </div>
                <div className="item-desc">{r.category} • {r.reason}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass card">
          <div className="card-head">
            <h2 className="card-title">Deteksi Anomali &amp; Alert</h2>
          </div>
          <div className="list">
            {anomalies.map((a) => (
              <div key={a.title} className="item">
                <div className="item-top">
                  <span className="item-title">{a.title}</span>
                  <span className="mono" style={{ fontSize: 11, color: a.severity === 'medium' ? '#f59e0b' : '#38bdf8', textTransform: 'uppercase' }}>{a.severity}</span>
                </div>
                <div className="item-desc">{a.detail}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="glass card" style={{ marginTop: 18 }}>
        <div className="card-head">
          <h2 className="card-title">Go Gin Platform Services</h2>
          <span className="mono" style={{ fontSize: 11, color: '#9ca3af' }}>Integration • Webhook • High-Level Search DSL</span>
        </div>
        <div className="kpi-grid" style={{ marginTop: 0 }}>
          <div className="item">
            <div className="item-top">
              <span className="item-title">Search API (:8503)</span>
              <span className={`dot ${goStatus.search.online ? '' : 'warn'}`} />
            </div>
            <div className="item-desc mono">
              {goStatus.search.online ? `${goStatus.search.indexed} docs indexed (${goStatus.search.source})` : 'offline'}
            </div>
          </div>
          <div className="item">
            <div className="item-top">
              <span className="item-title">Integration API (:8501)</span>
              <span className={`dot ${goStatus.integration.online ? '' : 'warn'}`} />
            </div>
            <div className="item-desc mono">
              {goStatus.integration.online ? `${goStatus.integration.events} WP events queued` : 'offline'}
            </div>
          </div>
          <div className="item">
            <div className="item-top">
              <span className="item-title">Webhook Service (:8502)</span>
              <span className={`dot ${goStatus.webhook.online ? '' : 'warn'}`} />
            </div>
            <div className="item-desc mono">
              {goStatus.webhook.online ? `${goStatus.webhook.deliveries} deliveries • ${goStatus.webhook.dlq} DLQ` : 'offline'}
            </div>
          </div>
          <div className="item">
            <div className="item-top">
              <span className="item-title">Reporting API .NET (:8701)</span>
              <span className={`dot ${goStatus.reporting.online ? '' : 'warn'}`} />
            </div>
            <div className="item-desc mono">
              {goStatus.reporting.online ? `${goStatus.reporting.total} reports ready` : 'offline'}
            </div>
          </div>
        </div>
      </section>

      {settingsOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setSettingsOpen(false)}
        >
          <div className="glass card" style={{ width: '100%', maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <h2 className="card-title">⚙ Ecosystem Settings (v0.1.1)</h2>
              <button type="button" className="badge mono" style={{ cursor: 'pointer', color: '#fff' }} onClick={() => setSettingsOpen(false)}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              {(['standalone', 'integrated'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={cfg.mode === m ? 'btn-primary' : 'badge mono'}
                  style={{ flex: 1, cursor: 'pointer', justifyContent: 'center', textTransform: 'capitalize', color: '#fff' }}
                  onClick={() => setCfg((c) => ({ ...c, mode: m }))}
                >
                  {m} Mode
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gap: 10, fontSize: 12 }}>
              {([
                ['analyticsApi', 'FastAPI Analytics (:8404)'],
                ['catalogApi', 'NestJS Catalog (:8201)'],
                ['integrationApi', 'Go Gin Integration (:8501)'],
                ['webhookApi', 'Go Gin Webhook (:8502)'],
                ['searchApi', 'Go Gin Search (:8503)'],
                ['reportingApi', 'ASP.NET Core Reporting (:8701)'],
              ] as const).map(([key, label]) => (
                <label key={key} style={{ display: 'block', color: '#9ca3af' }}>
                  {label}
                  <input
                    value={cfg[key]}
                    onChange={(e) => setCfg({ ...cfg, [key]: e.target.value })}
                    style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.05)', color: '#fff' }}
                  />
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
              <button type="button" className="badge mono" style={{ cursor: 'pointer', color: '#cbd5e1' }} onClick={() => saveCfg(DEFAULT_CFG)}>Reset</button>
              <button type="button" className="btn-primary" onClick={() => saveCfg(cfg)}>Simpan &amp; Terapkan</button>
            </div>
          </div>
        </div>
      )}

      <section className="glass card" style={{ marginTop: 18 }}>
        <div className="card-head">
          <h2 className="card-title">Katalog Live (NestJS API :8201)</h2>
          <a className="btn-primary" href="http://localhost:3000/" target="_blank" rel="noreferrer">Buka Marketfront</a>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>SKU</th><th>Nama Produk</th><th>Kategori</th><th>Harga</th><th>Rating</th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.slug}>
                  <td className="mono">{p.sku}</td>
                  <td style={{ color: '#fff', fontWeight: 600 }}>{p.name}</td>
                  <td>{p.category}</td>
                  <td style={{ color: '#ffb020', fontWeight: 600 }}>{p.isFree || p.price === 0 ? 'GRATIS' : `Rp ${p.price.toLocaleString('id-ID')}`}</td>
                  <td>★ {p.rating.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default App;
