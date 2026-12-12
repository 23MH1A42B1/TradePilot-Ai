import React, { useMemo, useState } from 'react';
import {
  INTRADAY_SIGNALS,
  INTRADAY_TIMEFRAMES,
  TIMEFRAME_CONFIDENCE_OFFSET,
  type IntradayTimeframe,
} from '../data/derivativesData';
import type { SignalDirection } from '../types/market';

function biasBadgeClass(bias: SignalDirection): string {
  if (bias === 'Bullish') {
    return 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container';
  }
  if (bias === 'Bearish') {
    return 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container';
  }
  return 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';
}

export function AiIntradaySignalsPage() {
  const [selectedInst, setSelectedInst] = useState<string>('NIFTY');
  const [timeframe, setTimeframe] = useState<IntradayTimeframe>('15m');

  const signal = INTRADAY_SIGNALS[selectedInst] ?? INTRADAY_SIGNALS.NIFTY;

  const adjustedConfidence = useMemo(() => {
    const raw = signal.confidence + (TIMEFRAME_CONFIDENCE_OFFSET[timeframe] ?? 0);
    return Math.max(60, Math.min(95, raw));
  }, [signal.confidence, timeframe]);

  const factorCounts = useMemo(() => {
    let bullish = 0;
    let neutral = 0;
    let bearish = 0;
    for (const f of signal.factors) {
      if (f.bias === 'Bullish') bullish += 1;
      else if (f.bias === 'Bearish') bearish += 1;
      else neutral += 1;
    }
    return { bullish, neutral, bearish };
  }, [signal.factors]);

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Instrument + Intraday Timeframe Selector */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <label
            htmlFor="intraday-inst"
            className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Instrument:
          </label>
          <select
            id="intraday-inst"
            value={selectedInst}
            onChange={(e) => setSelectedInst(e.target.value)}
            className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-title text-title-md px-gutter-md py-gutter-xs focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple cursor-pointer"
          >
            {Object.values(INTRADAY_SIGNALS).map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.optionLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Prediction Timeframe:
          </span>
          <div
            role="group"
            aria-label="Intraday timeframe"
            className="inline-flex flex-wrap rounded bg-light-surface-container dark:bg-dark-surface-container p-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-xs"
          >
            {INTRADAY_TIMEFRAMES.map((tf) => {
              const active = timeframe === tf;
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tf}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Visually Prominent AI Prediction Card */}
      <section
        aria-labelledby="ai-signal-hero"
        className="bg-light-surface dark:bg-dark-surface border-2 border-brand-purple rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-11 h-11 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                bolt
              </span>
            </span>
            <div>
              <h2
                id="ai-signal-hero"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                {signal.symbol} · {timeframe} Intraday AI Forecast
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Illustrative sample forecast · Not guaranteed · Manual decision required
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <div className="px-gutter-md py-gutter-xs rounded-full bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                trending_up
              </span>
              <span className="font-headline text-title-md">DIRECTION: {signal.direction}</span>
            </div>
            <span className="font-label text-label-lg px-gutter-md py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums">
              {adjustedConfidence}% Confidence
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Expected Move
            </span>
            <p className="font-mono text-title-lg text-light-gain dark:text-dark-gain tabular-nums mt-1">
              {signal.expectedMove}
            </p>
          </div>
          <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Expected Range
            </span>
            <p className="font-mono text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
              {signal.expectedRange}
            </p>
          </div>
          <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Entry Zone
            </span>
            <p className="font-mono text-title-md text-brand-purple tabular-nums mt-1">
              {signal.entryZone}
            </p>
          </div>
          <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Target 1
            </span>
            <p className="font-mono text-title-lg text-light-gain dark:text-dark-gain tabular-nums mt-1">
              {signal.target1}
            </p>
          </div>
          <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Target 2
            </span>
            <p className="font-mono text-title-lg text-light-gain dark:text-dark-gain tabular-nums mt-1">
              {signal.target2}
            </p>
          </div>
          <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Stop-Loss Zone
            </span>
            <p className="font-mono text-title-lg text-light-loss dark:text-dark-loss tabular-nums mt-1">
              {signal.stopLoss}
            </p>
          </div>
          <div className="p-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sup. / Res.
            </span>
            <p className="font-mono text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
              {signal.supportResistance}
            </p>
          </div>
        </div>
      </section>

      {/* WHY IS AI PREDICTING THIS? Market Reasoning Panel */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              WHY IS AI PREDICTING THIS?
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              9-factor technical, order-flow, and options OI reasoning matrix
            </p>
          </div>
          <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container">
            {factorCounts.bullish} Bullish · {factorCounts.neutral} Neutral · {factorCounts.bearish}{' '}
            Bearish
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {signal.factors.map((factor) => (
            <div
              key={factor.name}
              className="p-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm"
            >
              <div>
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {factor.name}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {factor.detail}
                </p>
              </div>
              <span
                className={`font-label text-label-sm px-gutter-sm py-0.5 rounded-full shrink-0 ${biasBadgeClass(
                  factor.bias
                )}`}
              >
                {factor.bias}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
