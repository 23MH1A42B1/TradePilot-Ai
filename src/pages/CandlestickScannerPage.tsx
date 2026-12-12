import React, { useMemo, useState } from 'react';
import { DETECTED_PATTERNS } from '../data/derivativesData';
import type { PageId, SignalDirection } from '../types/market';

interface CandlestickScannerPageProps {
  onNavigate: (page: PageId, symbol?: string) => void;
}

type ClassificationFilter = 'ALL' | SignalDirection;

function classificationBadgeClass(cls: SignalDirection): string {
  if (cls === 'Bullish') {
    return 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container';
  }
  if (cls === 'Bearish') {
    return 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container';
  }
  return 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';
}

export function CandlestickScannerPage({ onNavigate }: CandlestickScannerPageProps) {
  const [filter, setFilter] = useState<ClassificationFilter>('ALL');
  const [highlightedTag, setHighlightedTag] = useState<string | null>(null);

  const visiblePatterns = useMemo(() => {
    return DETECTED_PATTERNS.filter(
      (p) => filter === 'ALL' || p.classification === filter
    );
  }, [filter]);

  const isTagHighlighted = (tag: string) => highlightedTag === tag;

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Annotated Candlestick Chart Showing Detected Patterns */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Live Pattern Overlay · NIFTY 50 (15m)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              AI-annotated reversal and continuation formations (Illustrative sample data)
            </p>
          </div>
          <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
            10 Patterns Tracked
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 880 260"
            className="w-full h-64 min-w-[640px]"
            role="img"
            aria-label="Candlestick chart with detected pattern markers"
          >
            <line
              x1="50"
              y1="40"
              x2="850"
              y2="40"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeDasharray="4 4"
            />
            <line
              x1="50"
              y1="110"
              x2="850"
              y2="110"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeDasharray="4 4"
            />
            <line
              x1="50"
              y1="180"
              x2="850"
              y2="180"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeDasharray="4 4"
            />

            {/* Lead-in Candle */}
            <line x1="90" y1="140" x2="90" y2="185" stroke="#BF0715" strokeWidth="1.5" />
            <rect x="82" y="148" width="16" height="28" rx="2" fill="#BF0715" />

            {/* Hammer */}
            <g
              onMouseEnter={() => setHighlightedTag('Hammer')}
              onMouseLeave={() => setHighlightedTag(null)}
              className="cursor-pointer"
              opacity={highlightedTag && !isTagHighlighted('Hammer') ? 0.45 : 1}
            >
              <line x1="150" y1="168" x2="150" y2="215" stroke="#006E2D" strokeWidth="1.5" />
              <rect x="142" y="168" width="16" height="12" rx="2" fill="#006E2D" />
              <rect x="108" y="220" width="84" height="20" rx="4" fill="#DCFCE7" />
              <text
                x="150"
                y="234"
                textAnchor="middle"
                fill="#002109"
                fontSize="11"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                Hammer
              </text>
            </g>

            {/* Bullish Engulfing */}
            <g
              onMouseEnter={() => setHighlightedTag('Bullish Engulfing')}
              onMouseLeave={() => setHighlightedTag(null)}
              className="cursor-pointer"
              opacity={highlightedTag && !isTagHighlighted('Bullish Engulfing') ? 0.45 : 1}
            >
              <line x1="250" y1="145" x2="250" y2="178" stroke="#BF0715" strokeWidth="1.5" />
              <rect x="242" y="152" width="16" height="18" rx="2" fill="#BF0715" />
              <line x1="280" y1="120" x2="280" y2="180" stroke="#006E2D" strokeWidth="1.5" />
              <rect x="272" y="128" width="16" height="44" rx="2" fill="#006E2D" />
              <rect x="215" y="92" width="110" height="20" rx="4" fill="#DCFCE7" />
              <text
                x="270"
                y="106"
                textAnchor="middle"
                fill="#002109"
                fontSize="11"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                Bullish Engulfing
              </text>
            </g>

            {/* Three White Soldiers */}
            <g
              onMouseEnter={() => setHighlightedTag('3 White Soldiers')}
              onMouseLeave={() => setHighlightedTag(null)}
              className="cursor-pointer"
              opacity={highlightedTag && !isTagHighlighted('3 White Soldiers') ? 0.45 : 1}
            >
              <line x1="380" y1="108" x2="380" y2="142" stroke="#006E2D" strokeWidth="1.5" />
              <rect x="372" y="114" width="14" height="22" rx="2" fill="#006E2D" />
              <line x1="406" y1="88" x2="406" y2="124" stroke="#006E2D" strokeWidth="1.5" />
              <rect x="398" y="94" width="14" height="24" rx="2" fill="#006E2D" />
              <line x1="432" y1="68" x2="432" y2="104" stroke="#006E2D" strokeWidth="1.5" />
              <rect x="424" y="74" width="14" height="24" rx="2" fill="#006E2D" />
              <rect x="345" y="42" width="122" height="20" rx="4" fill="#EDE5FF" />
              <text
                x="406"
                y="56"
                textAnchor="middle"
                fill="#1F0060"
                fontSize="11"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                3 White Soldiers
              </text>
            </g>

            {/* Doji */}
            <g
              onMouseEnter={() => setHighlightedTag('Doji')}
              onMouseLeave={() => setHighlightedTag(null)}
              className="cursor-pointer"
              opacity={highlightedTag && !isTagHighlighted('Doji') ? 0.45 : 1}
            >
              <line x1="530" y1="62" x2="530" y2="96" stroke="#64748B" strokeWidth="1.5" />
              <rect x="522" y="78" width="16" height="3" fill="#64748B" />
              <rect x="502" y="102" width="56" height="20" rx="4" fill="#F1F5F9" />
              <text
                x="530"
                y="116"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="11"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                Doji
              </text>
            </g>

            {/* Shooting Star */}
            <g
              onMouseEnter={() => setHighlightedTag('Shooting Star')}
              onMouseLeave={() => setHighlightedTag(null)}
              className="cursor-pointer"
              opacity={highlightedTag && !isTagHighlighted('Shooting Star') ? 0.45 : 1}
            >
              <line x1="650" y1="36" x2="650" y2="90" stroke="#BF0715" strokeWidth="1.5" />
              <rect x="642" y="76" width="16" height="12" rx="2" fill="#BF0715" />
              <rect x="605" y="12" width="90" height="20" rx="4" fill="#FEE2E2" />
              <text
                x="650"
                y="26"
                textAnchor="middle"
                fill="#410002"
                fontSize="11"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                Shooting Star
              </text>
            </g>

            {/* Bullish Marubozu */}
            <g
              onMouseEnter={() => setHighlightedTag('Marubozu')}
              onMouseLeave={() => setHighlightedTag(null)}
              className="cursor-pointer"
              opacity={highlightedTag && !isTagHighlighted('Marubozu') ? 0.45 : 1}
            >
              <rect x="760" y="54" width="18" height="58" rx="2" fill="#006E2D" />
              <rect x="728" y="120" width="84" height="20" rx="4" fill="#DCFCE7" />
              <text
                x="770"
                y="134"
                textAnchor="middle"
                fill="#002109"
                fontSize="11"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                Marubozu
              </text>
            </g>
          </svg>
        </div>
      </section>

      {/* All 10 Detected Candlestick Patterns Table */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm flex flex-col">
        <div className="p-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Detected Patterns Across NSE/BSE
          </h2>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div
              role="group"
              aria-label="Filter pattern classification"
              className="inline-flex rounded bg-light-surface-container dark:bg-dark-surface-container p-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant"
            >
              {(['ALL', 'Bullish', 'Bearish', 'Neutral'] as ClassificationFilter[]).map((cls) => {
                const active = filter === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setFilter(cls)}
                    className={`px-gutter-sm py-0.5 rounded-sm font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {cls === 'ALL' ? 'All' : cls}
                  </button>
                );
              })}
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {visiblePatterns.length} Patterns
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Pattern Name
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Symbol
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Classification
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Strength
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Volume Conf.
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Trend Conf.
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Expected Move
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {visiblePatterns.map((pat) => {
                const isRowHighlighted = Boolean(pat.chartTag && highlightedTag === pat.chartTag);
                return (
                  <tr
                    key={pat.id}
                    onMouseEnter={() => {
                      if (pat.chartTag) setHighlightedTag(pat.chartTag);
                    }}
                    onMouseLeave={() => setHighlightedTag(null)}
                    className={`transition-colors ${
                      isRowHighlighted
                        ? 'bg-light-primary-container/40 dark:bg-dark-primary-container/25'
                        : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                    }`}
                  >
                    <td className="px-gutter-md py-gutter-sm font-title text-title-md">
                      {pat.patternName}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono">
                      <button
                        type="button"
                        onClick={() =>
                          pat.stockSymbol
                            ? onNavigate('stock-analysis', pat.stockSymbol)
                            : onNavigate('ai-intraday-signals')
                        }
                        className="text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                      >
                        {pat.symbol}
                      </button>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span
                        className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${classificationBadgeClass(
                          pat.classification
                        )}`}
                      >
                        {pat.classification}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">{pat.strength}</td>
                    <td
                      className={`px-gutter-md py-gutter-sm ${
                        pat.volumePositive
                          ? 'text-light-gain dark:text-dark-gain'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {pat.volumeConf}
                    </td>
                    <td className="px-gutter-md py-gutter-sm">{pat.trendConf}</td>
                    <td
                      className={`px-gutter-md py-gutter-sm text-right font-mono tabular-nums ${
                        pat.classification === 'Bullish'
                          ? 'text-light-gain dark:text-dark-gain'
                          : pat.classification === 'Bearish'
                          ? 'text-light-loss dark:text-dark-loss'
                          : ''
                      }`}
                    >
                      {pat.expectedMove}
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
