import React, { useMemo, useState } from 'react';
import { STOCKS_MAP } from '../data/marketData';
import type { PageId, PredictionHistoryRecord } from '../types/market';

interface PredictionHistoryPageProps {
  records: PredictionHistoryRecord[];
  onNavigate: (page: PageId, symbol?: string) => void;
}

export function PredictionHistoryPage({ records, onNavigate }: PredictionHistoryPageProps) {
  const [outcomeFilter, setOutcomeFilter] = useState<'ALL' | PredictionHistoryRecord['outcome']>(
    'ALL'
  );

  const filteredRecords = useMemo(() => {
    if (outcomeFilter === 'ALL') return records;
    return records.filter((r) => r.outcome === outcomeFilter);
  }, [records, outcomeFilter]);

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Historical Model Performance KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            30-Day Directional Accuracy
          </span>
          <p className="font-headline text-headline-lg text-brand-purple tabular-nums">76.4%</p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            113 / 148 signals matched close
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Range Hit Rate
          </span>
          <p className="font-headline text-headline-lg text-light-gain dark:text-dark-gain tabular-nums">
            69.8%
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Actual close inside predicted band
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Average Confidence
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            74.2%
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Calibrated across NIFTY 100
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Model Version
          </span>
          <p className="font-mono text-headline-md text-light-on-surface dark:text-dark-on-surface">
            TP-ML v4.2
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Past accuracy ≠ future returns
          </span>
        </article>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Logged Signal Outcomes
        </h2>
        <div
          role="group"
          aria-label="Filter predictions by outcome"
          className="inline-flex flex-wrap rounded bg-light-surface-container dark:bg-dark-surface-container p-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-xs"
        >
          {(['ALL', 'Target Hit', 'Missed', 'Live Session'] as const).map((opt) => {
            const active = outcomeFilter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setOutcomeFilter(opt)}
                className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {opt === 'ALL' ? 'All Records' : opt}
              </button>
            );
          })}
        </div>
      </section>

      {/* Historical Predictions Table */}
      <section>
        <div className="w-full overflow-x-auto bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Symbol
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Prediction Date
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Predicted Direction
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Predicted Range
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Actual Close
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Outcome
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    No prediction records match this outcome filter. Run a fresh forecast on AI
                    Predictions to log a live session entry.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => {
                  const dirColor =
                    rec.direction === 'Bullish'
                      ? 'text-light-gain dark:text-dark-gain'
                      : rec.direction === 'Bearish'
                        ? 'text-light-loss dark:text-dark-loss'
                        : 'text-light-secondary dark:text-dark-secondary';

                  const outcomeBadge =
                    rec.outcome === 'Target Hit'
                      ? 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container'
                      : rec.outcome === 'Missed'
                        ? 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container'
                        : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container';

                  return (
                    <tr
                      key={rec.id}
                      onClick={() => {
                        if (STOCKS_MAP[rec.symbol]) {
                          onNavigate('ai-predictions', rec.symbol);
                        }
                      }}
                      className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change cursor-pointer"
                    >
                      <td className="px-gutter-md py-gutter-sm">
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {rec.symbol}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {rec.date}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span className={`font-label text-label-md tabular-nums ${dirColor}`}>
                          {rec.direction} ({rec.confidence}%)
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {rec.rangeText}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {rec.actualClose}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${outcomeBadge}`}
                        >
                          {rec.outcome}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
