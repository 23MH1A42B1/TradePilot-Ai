import React from 'react';
import {
  BROADER_INDICES,
  formatNumberIN,
  SECTOR_PERFORMANCE,
  STOCKS_MAP,
} from '../data/marketData';
import type { Exchange, PageId } from '../types/market';

interface MarketOverviewPageProps {
  exchange: Exchange;
  onNavigate: (page: PageId, symbol?: string) => void;
}

export function MarketOverviewPage({ exchange, onNavigate }: MarketOverviewPageProps) {
  const handleSectorClick = (leaders: string[]) => {
    const match = leaders.find((sym) => STOCKS_MAP[sym]);
    if (match) {
      onNavigate('stock-analysis', match);
    }
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Macro & Institutional Indicators */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            INDIA VIX (Volatility)
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              13.42
            </span>
            <span className="font-label text-label-sm text-light-gain dark:text-dark-gain tabular-nums">
              -4.12%
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Low volatility regime supports trend continuation
          </p>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            FII Net Flow (Cash)
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-headline text-headline-lg text-light-gain dark:text-dark-gain tabular-nums">
              +₹1,842 Cr
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Today
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Strong inflows into Private Banks &amp; Energy
          </p>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            DII Net Flow (Cash)
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-headline text-headline-lg text-light-gain dark:text-dark-gain tabular-nums">
              +₹1,126 Cr
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Today
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Sustained domestic mutual fund SIP deployment
          </p>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            USD / INR Spot
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              84.62
            </span>
            <span className="font-label text-label-sm text-light-loss dark:text-dark-loss tabular-nums">
              +0.08%
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Range-bound ahead of RBI liquidity update
          </p>
        </article>
      </section>

      {/* Sector Performance Grid */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {exchange} Sectoral Performance
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Intraday percentage return and AI momentum score by sector
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {SECTOR_PERFORMANCE.map((sector) => {
            const isGain = sector.changePct >= 0;
            const bgTone =
              sector.tone === 'gain'
                ? 'bg-light-gain-container/50 dark:bg-dark-gain-container/30'
                : sector.tone === 'loss'
                  ? 'bg-light-loss-container/50 dark:bg-dark-loss-container/30'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low';
            return (
              <button
                key={sector.name}
                type="button"
                onClick={() => handleSectorClick(sector.leaders)}
                className={`p-gutter-md rounded ${bgTone} border border-light-outline-variant dark:border-dark-outline-variant hover:border-brand-purple/60 transition-colors duration-state-change flex flex-col gap-gutter-xs text-left cursor-pointer`}
              >
                <div className="flex items-center justify-between w-full gap-2">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {sector.name}
                  </span>
                  <span
                    className={`font-label text-label-md tabular-nums whitespace-nowrap ${
                      isGain
                        ? 'text-light-gain dark:text-dark-gain'
                        : 'text-light-loss dark:text-dark-loss'
                    }`}
                  >
                    {isGain ? '+' : ''}
                    {sector.changePct.toFixed(2)}%
                  </span>
                </div>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  AI Score: {sector.aiScore}/100 · {sector.leaders.join(', ')}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Benchmark & Broader Market Indices Table */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Benchmark &amp; Broader Market Indices
        </h2>
        <div className="w-full overflow-x-auto bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Index
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Last
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Day High / Low
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Change
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {BROADER_INDICES.map((item) => {
                const isGain = item.changePct >= 0;
                return (
                  <tr
                    key={item.name}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change"
                  >
                    <td className="px-gutter-md py-gutter-sm">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {item.name}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right">
                      <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatNumberIN(item.last, 2)}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right">
                      <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {formatNumberIN(item.dayHigh, 0)} / {formatNumberIN(item.dayLow, 0)}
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
                        {item.changePct.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
