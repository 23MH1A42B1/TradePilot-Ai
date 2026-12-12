import React from 'react';
import {
  formatINR,
  formatNumberIN,
  getExchangePrice,
  MARKET_INDICES,
  MOST_ACTIVE_SYMBOLS,
  STOCKS_MAP,
  TOP_GAINERS_SYMBOLS,
  TOP_LOSERS_SYMBOLS,
} from '../data/marketData';
import type { Exchange, PageId } from '../types/market';

interface DashboardPageProps {
  exchange: Exchange;
  onNavigate: (page: PageId, symbol?: string) => void;
}

export function DashboardPage({ exchange, onNavigate }: DashboardPageProps) {
  const spotlight = STOCKS_MAP.RELIANCE;
  const spotlightPrice = getExchangePrice(spotlight, exchange);

  const topGainers = TOP_GAINERS_SYMBOLS.map((sym) => STOCKS_MAP[sym]);
  const topLosers = TOP_LOSERS_SYMBOLS.map((sym) => STOCKS_MAP[sym]);
  const mostActive = MOST_ACTIVE_SYMBOLS.map((sym) => STOCKS_MAP[sym]);

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Market Overview Index Cards (4-column grid) */}
      <section aria-labelledby="indices-heading" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2
              id="indices-heading"
              className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Indian Market Indices
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Real-time benchmark snapshot across <span>{exchange}</span> &amp;{' '}
              {exchange === 'NSE' ? 'BSE' : 'NSE'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ai-predictions', 'RELIANCE')}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-brand-purple transition-colors duration-state-change shadow-sm whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-label text-label-lg">Run AI Prediction</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
          {MARKET_INDICES.map((idx) => {
            const isGain = idx.changePct >= 0;
            const points = idx.sparkline
              .map((y, i) => `${Math.round(2 + (i * 92) / (idx.sparkline.length - 1))},${y}`)
              .join(' ');
            return (
              <article
                key={idx.id}
                onClick={() => onNavigate('market-overview')}
                className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm hover:border-brand-purple/60 transition-colors duration-state-change cursor-pointer"
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {idx.name}
                  </h3>
                  <span
                    className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full tabular-nums whitespace-nowrap ${
                      isGain
                        ? 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container'
                        : 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container'
                    }`}
                  >
                    {isGain ? '+' : ''}
                    {idx.changePct.toFixed(2)}%
                  </span>
                </header>
                <div className="flex items-end justify-between gap-gutter-sm">
                  <div>
                    <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {formatNumberIN(idx.value, 2)}
                    </p>
                    <p
                      className={`font-body text-body-sm tabular-nums ${
                        isGain
                          ? 'text-light-gain dark:text-dark-gain'
                          : 'text-light-loss dark:text-dark-loss'
                      }`}
                    >
                      {isGain ? '+' : ''}
                      {formatNumberIN(idx.changePts, 2)} pts
                    </p>
                  </div>
                  <svg className="w-24 h-10 shrink-0" viewBox="0 0 96 40" fill="none" aria-hidden="true">
                    <polyline
                      points={points}
                      stroke={isGain ? '#006E2D' : '#BF0715'}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Market Statistics + Featured AI Signal */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Market Sentiment & Volume */}
        <article className="lg:col-span-5 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Market Sentiment &amp; Volume
            </h2>
            <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container whitespace-nowrap">
              Bullish Bias
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                AI Composite Sentiment
              </span>
              <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                68 / 100
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden flex">
              <div className="h-full bg-light-gain dark:bg-dark-gain" style={{ width: '68%' }} />
              <div className="h-full bg-brand-teal" style={{ width: '18%' }} />
              <div className="h-full bg-light-loss dark:bg-dark-loss" style={{ width: '14%' }} />
            </div>
            <div className="flex items-center justify-between font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              <span>68% Bullish</span>
              <span>18% Neutral</span>
              <span>14% Bearish</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Total Market Volume
              </p>
              <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
                {exchange === 'NSE' ? '₹94,280 Cr' : '₹18,640 Cr'}
              </p>
              <p className="font-body text-body-sm text-light-gain dark:text-dark-gain tabular-nums">
                +12.4% vs 20D avg
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Advance / Decline
              </p>
              <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
                {exchange === 'NSE' ? '1,482 / 694' : '2,314 / 1,182'}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {exchange === 'NSE' ? '2.14 Breadth Ratio' : '1.96 Breadth Ratio'}
              </p>
            </div>
          </div>
        </article>

        {/* Intraday AI Spotlight */}
        <article className="lg:col-span-7 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-9 h-9 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  auto_awesome
                </span>
              </span>
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Top Intraday AI Signal · {spotlight.symbol}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Illustrative ML forecast · Not financial advice
                </p>
              </div>
            </div>
            <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums whitespace-nowrap">
              {spotlight.prediction.confidence}% Confidence
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
            <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Current Price
              </p>
              <p className="font-mono text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
                {formatINR(spotlightPrice)}
              </p>
            </div>
            <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                AI Direction
              </p>
              <p className="font-title text-title-lg text-light-gain dark:text-dark-gain mt-1">
                {spotlight.prediction.direction}
              </p>
            </div>
            <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Expected Range
              </p>
              <p className="font-mono text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
                {formatINR(spotlight.prediction.rangeLow, 0)} –{' '}
                {formatINR(spotlight.prediction.rangeHigh, 0)}
              </p>
            </div>
            <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Support / Res.
              </p>
              <p className="font-mono text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
                {formatINR(spotlight.prediction.s1, 0)} / ₹1,490
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {spotlight.prediction.rationale}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('ai-predictions', spotlight.symbol)}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap cursor-pointer"
            >
              Open Full Prediction →
            </button>
          </div>
        </article>
      </section>

      {/* Top Gainers, Top Losers, Most Active */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg">
        {/* Top Gainers */}
        <div className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Top Gainers
          </h2>
          <div className="w-full overflow-x-auto bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-sm">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Symbol
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      LTP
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
                {topGainers.map((stock) => (
                  <tr
                    key={stock.symbol}
                    onClick={() => onNavigate('stock-analysis', stock.symbol)}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change cursor-pointer"
                  >
                    <td className="px-gutter-md py-gutter-sm">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {stock.symbol}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right">
                      <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatINR(getExchangePrice(stock, exchange))}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right">
                      <span className="font-label text-label-md text-light-gain dark:text-dark-gain tabular-nums">
                        +{stock.changePct.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Losers */}
        <div className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Top Losers
          </h2>
          <div className="w-full overflow-x-auto bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-sm">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Symbol
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      LTP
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
                {topLosers.map((stock) => (
                  <tr
                    key={stock.symbol}
                    onClick={() => onNavigate('stock-analysis', stock.symbol)}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change cursor-pointer"
                  >
                    <td className="px-gutter-md py-gutter-sm">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {stock.symbol}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right">
                      <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatINR(getExchangePrice(stock, exchange))}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right">
                      <span className="font-label text-label-md text-light-loss dark:text-dark-loss tabular-nums">
                        {stock.changePct.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Most Active by Volume */}
        <div className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Most Active by Volume
          </h2>
          <div className="w-full overflow-x-auto bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-sm">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Symbol
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      LTP
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Vol (M)
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {mostActive.map((stock) => (
                  <tr
                    key={stock.symbol}
                    onClick={() => onNavigate('stock-analysis', stock.symbol)}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change cursor-pointer"
                  >
                    <td className="px-gutter-md py-gutter-sm">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {stock.symbol}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right">
                      <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatINR(getExchangePrice(stock, exchange))}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right">
                      <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {stock.volumeM.toFixed(1)}M
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
