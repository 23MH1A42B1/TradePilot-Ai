import React, { useMemo, useState } from 'react';
import {
  ALL_STOCKS,
  formatINR,
  formatINRCompact,
  getExchangePrice,
  STOCKS_MAP,
} from '../data/marketData';
import type { Exchange, PageId, PortfolioHolding } from '../types/market';

interface PortfolioPageProps {
  exchange: Exchange;
  holdings: PortfolioHolding[];
  onAddHolding: (holding: PortfolioHolding) => void;
  onRemoveHolding: (symbol: string) => void;
  onNavigate: (page: PageId, symbol?: string) => void;
}

const SECTOR_META: Array<{
  key: PortfolioHolding['sectorGroup'];
  color: string;
  dotClass: string;
}> = [
  { key: 'Banking & Finance', color: '#7047EB', dotClass: 'bg-brand-purple' },
  { key: 'Energy & Telecom', color: '#14B8A6', dotClass: 'bg-brand-teal' },
  { key: 'IT Services', color: '#006E2D', dotClass: 'bg-light-gain' },
  { key: 'Auto & Consumer', color: '#904D00', dotClass: 'bg-light-warning' },
];

function inferSectorGroup(symbol: string): PortfolioHolding['sectorGroup'] {
  if (['HDFCBANK', 'ICICIBANK', 'SBIN'].includes(symbol)) return 'Banking & Finance';
  if (['RELIANCE'].includes(symbol)) return 'Energy & Telecom';
  if (['TCS', 'INFY', 'WIPRO', 'TECHM'].includes(symbol)) return 'IT Services';
  return 'Auto & Consumer';
}

export function PortfolioPage({
  exchange,
  holdings,
  onAddHolding,
  onRemoveHolding,
  onNavigate,
}: PortfolioPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [formSymbol, setFormSymbol] = useState('TCS');
  const [formQty, setFormQty] = useState('50');
  const [formAvgBuy, setFormAvgBuy] = useState('4050');

  const summary = useMemo(() => {
    let totalInvested = 0;
    let currentValue = 0;
    let todayPnl = 0;
    const sectorTotals: Record<PortfolioHolding['sectorGroup'], number> = {
      'Banking & Finance': 0,
      'Energy & Telecom': 0,
      'IT Services': 0,
      'Auto & Consumer': 0,
    };

    const enriched = holdings.map((h) => {
      const stock = STOCKS_MAP[h.symbol];
      const cmp = stock ? getExchangePrice(stock, exchange) : h.avgBuy;
      const invested = h.qty * h.avgBuy;
      const current = h.qty * cmp;
      const returnPct = h.avgBuy > 0 ? ((cmp - h.avgBuy) / h.avgBuy) * 100 : 0;
      const dayGain = stock ? h.qty * stock.changePts : 0;

      totalInvested += invested;
      currentValue += current;
      todayPnl += dayGain;
      sectorTotals[h.sectorGroup] += current;

      return { ...h, cmp, invested, current, returnPct };
    });

    const totalPnl = currentValue - totalInvested;
    const totalPnlPct = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0;
    const todayPnlPct = currentValue - todayPnl > 0 ? (todayPnl / (currentValue - todayPnl)) * 100 : 0;

    // Donut geometry (r = 56, circumference ≈ 351.86)
    const circumference = 2 * Math.PI * 56;
    let offset = 0;
    const slices = SECTOR_META.map((meta) => {
      const value = sectorTotals[meta.key];
      const pct = currentValue > 0 ? Math.round((value / currentValue) * 100) : 0;
      const length = currentValue > 0 ? (value / currentValue) * circumference : 0;
      const slice = {
        ...meta,
        value,
        pct,
        dashArray: `${length.toFixed(1)} ${circumference.toFixed(1)}`,
        dashOffset: (-offset).toFixed(1),
      };
      offset += length;
      return slice;
    });

    return {
      enriched,
      totalInvested,
      currentValue,
      totalPnl,
      totalPnlPct,
      todayPnl,
      todayPnlPct,
      slices,
    };
  }, [holdings, exchange]);

  const handleOpenAdd = () => {
    const candidate =
      ALL_STOCKS.find((s) => !holdings.some((h) => h.symbol === s.symbol)) ?? ALL_STOCKS[0];
    setFormSymbol(candidate.symbol);
    setFormQty('50');
    setFormAvgBuy(String(Math.round(candidate.ltp * 0.94)));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(1, Math.round(Number(formQty) || 1));
    const avgBuy = Math.max(1, Number(formAvgBuy) || 100);
    onAddHolding({
      symbol: formSymbol,
      qty,
      avgBuy,
      sectorGroup: inferSectorGroup(formSymbol),
    });
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Portfolio KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Investment
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {formatINR(summary.totalInvested, 0)}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {holdings.length} active equity holdings
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Current Portfolio Value
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {formatINR(summary.currentValue, 0)}
          </p>
          <span className="font-label text-label-sm text-light-gain dark:text-dark-gain tabular-nums">
            XIRR: 18.4% p.a.
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Profit / Loss
          </span>
          <p
            className={`font-headline text-headline-lg tabular-nums ${
              summary.totalPnl >= 0
                ? 'text-light-gain dark:text-dark-gain'
                : 'text-light-loss dark:text-dark-loss'
            }`}
          >
            {summary.totalPnl >= 0 ? '+' : ''}
            {formatINR(summary.totalPnl, 0)}
          </p>
          <span
            className={`font-label text-label-sm tabular-nums ${
              summary.totalPnl >= 0
                ? 'text-light-gain dark:text-dark-gain'
                : 'text-light-loss dark:text-dark-loss'
            }`}
          >
            {summary.totalPnlPct >= 0 ? '+' : ''}
            {summary.totalPnlPct.toFixed(2)}% overall
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Today&apos;s P&amp;L
          </span>
          <p
            className={`font-headline text-headline-lg tabular-nums ${
              summary.todayPnl >= 0
                ? 'text-light-gain dark:text-dark-gain'
                : 'text-light-loss dark:text-dark-loss'
            }`}
          >
            {summary.todayPnl >= 0 ? '+' : ''}
            {formatINR(summary.todayPnl, 0)}
          </p>
          <span
            className={`font-label text-label-sm tabular-nums ${
              summary.todayPnl >= 0
                ? 'text-light-gain dark:text-dark-gain'
                : 'text-light-loss dark:text-dark-loss'
            }`}
          >
            {summary.todayPnlPct >= 0 ? '+' : ''}
            {summary.todayPnlPct.toFixed(2)}% today
          </span>
        </article>
      </section>

      {/* Asset Allocation + Holdings */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Asset Allocation Donut Chart */}
        <article className="lg:col-span-4 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Sector Allocation
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Current weight by market value
            </p>
          </div>
          <div className="flex items-center justify-center py-gutter-sm">
            <svg viewBox="0 0 160 160" className="w-40 h-40" role="img" aria-label="Sector allocation donut chart">
              <circle
                cx="80"
                cy="80"
                r="56"
                fill="none"
                stroke="#94A3B8"
                strokeOpacity="0.25"
                strokeWidth="20"
              />
              {summary.slices.map((s) => (
                <circle
                  key={s.key}
                  cx="80"
                  cy="80"
                  r="56"
                  fill="none"
                  stroke={s.color}
                  strokeWidth="20"
                  strokeDasharray={s.dashArray}
                  strokeDashoffset={s.dashOffset}
                  transform="rotate(-90 80 80)"
                />
              ))}
              <text
                x="80"
                y="76"
                textAnchor="middle"
                fill="#64748B"
                fontSize="11"
                fontFamily="Inter, sans-serif"
              >
                Value
              </text>
              <text
                x="80"
                y="94"
                textAnchor="middle"
                className="fill-light-on-surface dark:fill-dark-on-surface"
                fontSize="14"
                fontWeight="700"
                fontFamily="Inter, sans-serif"
              >
                {formatINRCompact(summary.currentValue)}
              </text>
            </svg>
          </div>
          <div className="flex flex-col gap-gutter-xs font-body text-body-sm">
            {summary.slices.map((s) => (
              <div key={s.key} className="flex items-center justify-between">
                <span className="flex items-center gap-gutter-xs text-light-on-surface dark:text-dark-on-surface">
                  <span className={`w-2.5 h-2.5 rounded-full ${s.dotClass}`} />
                  {s.key}
                </span>
                <span className="font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {s.pct}%
                </span>
              </div>
            ))}
          </div>
        </article>

        {/* Stock Holdings Table */}
        <article className="lg:col-span-8 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm flex flex-col">
          <div className="p-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Individual Holdings
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {holdings.length} Stocks
              </span>
            </div>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-brand-purple font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Add Holding</span>
            </button>
          </div>
          <div className="w-full overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-sm">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Stock
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Qty
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Avg Buy
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      CMP
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Returns
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {summary.enriched.map((h) => {
                  const isGain = h.returnPct >= 0;
                  return (
                    <tr
                      key={h.symbol}
                      className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-md py-gutter-sm">
                        <button
                          type="button"
                          onClick={() => onNavigate('stock-analysis', h.symbol)}
                          className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface hover:underline cursor-pointer"
                        >
                          {h.symbol}
                        </button>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {h.qty}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {formatINR(h.avgBuy)}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {formatINR(h.cmp)}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span
                          className={`font-label text-label-md tabular-nums ${
                            isGain
                              ? 'text-light-gain dark:text-dark-gain'
                              : 'text-light-loss dark:text-dark-loss'
                          }`}
                        >
                          {isGain ? '+' : ''}
                          {h.returnPct.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveHolding(h.symbol)}
                          aria-label={`Remove ${h.symbol} holding`}
                          className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-loss dark:hover:text-dark-loss p-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md">delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>
      </section>

      {/* Add Holding Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-sidebar-navy/60 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-holding-title"
        >
          <div className="w-full max-w-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2
                id="add-holding-title"
                className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Add Equity Holding
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Stock Ticker
                </span>
                <select
                  value={formSymbol}
                  onChange={(e) => {
                    const sym = e.target.value;
                    setFormSymbol(sym);
                    const s = STOCKS_MAP[sym];
                    if (s) setFormAvgBuy(String(Math.round(s.ltp * 0.94)));
                  }}
                  className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-brand-purple focus:outline-none"
                >
                  {ALL_STOCKS.map((s) => (
                    <option key={s.symbol} value={s.symbol}>
                      {s.symbol} — {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Quantity
                  </span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                    className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-mono text-mono-md focus:border-brand-purple focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Avg Buy Price (₹)
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="0.05"
                    required
                    value={formAvgBuy}
                    onChange={(e) => setFormAvgBuy(e.target.value)}
                    className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-mono text-mono-md focus:border-brand-purple focus:outline-none"
                  />
                </label>
              </div>
              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-brand-purple font-label text-label-md cursor-pointer"
                >
                  Save Holding
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
