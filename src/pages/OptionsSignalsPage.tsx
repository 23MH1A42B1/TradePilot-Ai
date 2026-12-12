import React, { useMemo, useState } from 'react';
import { OPTION_SIGNALS_DATA, type OptionSignalCardData } from '../data/derivativesData';

type StrategyFilter = 'ALL' | 'BUY' | 'SELL';

function SignalCard({ card }: { card: OptionSignalCardData }) {
  const isBuy = card.strategy === 'BUY';

  return (
    <article className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {card.contract}
            </h3>
            <span
              className={`font-label text-label-sm px-gutter-sm py-0.5 rounded-full ${
                isBuy
                  ? 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container'
                  : 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container'
              }`}
            >
              {isBuy ? 'BUYING STRATEGY' : 'SELLING STRATEGY'}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Expiry: {card.expiry} · Predicted Direction: {card.predictedDirection}
          </p>
        </div>
        <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums">
          {card.confidence}% AI Conf.
        </span>
      </div>

      <div className="grid grid-cols-3 gap-gutter-sm">
        <div className="p-gutter-xs rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Premium
          </span>
          <p className="font-mono text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {card.premium}
          </p>
        </div>
        <div className="p-gutter-xs rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {card.moveLabel}
          </span>
          <p className="font-mono text-title-md text-light-gain dark:text-dark-gain tabular-nums">
            {card.moveValue}
          </p>
        </div>
        <div className="p-gutter-xs rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Risk / Reward
          </span>
          <p className="font-mono text-title-md text-brand-purple tabular-nums">
            {card.riskReward}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-gutter-sm text-body-sm font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
        <div>
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant block font-label text-label-sm">
            {card.entryLabel}
          </span>
          {card.entryValue}
        </div>
        <div>
          <span className="text-light-gain dark:text-dark-gain block font-label text-label-sm">
            Targets
          </span>
          {card.targets}
        </div>
        <div>
          <span className="text-light-loss dark:text-dark-loss block font-label text-label-sm">
            Stop Loss
          </span>
          {card.stopLoss}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
        <span>Vol: {card.volume}</span>
        <span>OI: {card.oi}</span>
        <span>Delta: {card.delta}</span>
        <span>IV: {card.iv}</span>
      </div>
    </article>
  );
}

export function OptionsSignalsPage() {
  const [strategyFilter, setStrategyFilter] = useState<StrategyFilter>('ALL');

  const ceCards = useMemo(
    () =>
      OPTION_SIGNALS_DATA.filter(
        (c) => c.optionType === 'CE' && (strategyFilter === 'ALL' || c.strategy === strategyFilter)
      ),
    [strategyFilter]
  );

  const peCards = useMemo(
    () =>
      OPTION_SIGNALS_DATA.filter(
        (c) => c.optionType === 'PE' && (strategyFilter === 'ALL' || c.strategy === strategyFilter)
      ),
    [strategyFilter]
  );

  const filterButtons: Array<{ id: StrategyFilter; label: string }> = [
    { id: 'ALL', label: 'All Strategies' },
    { id: 'BUY', label: 'Option Buying' },
    { id: 'SELL', label: 'Option Selling' },
  ];

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Strategy Filter & Disclaimer */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {filterButtons.map((btn) => {
            const active = strategyFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setStrategyFilter(btn.id)}
                className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Illustrative sample setups · Manual execution only
        </span>
      </section>

      {/* CALL OPTION (CE) vs PUT OPTION (PE) Two-Column Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {/* CALL OPTION (CE) COLUMN */}
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-xs">
            <h2 className="font-headline text-title-lg text-light-gain dark:text-dark-gain">
              CALL OPTION (CE)
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {ceCards.length} Active {ceCards.length === 1 ? 'Setup' : 'Setups'}
            </span>
          </div>
          {ceCards.map((card) => (
            <SignalCard key={card.id} card={card} />
          ))}
        </div>

        {/* PUT OPTION (PE) COLUMN */}
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-xs">
            <h2 className="font-headline text-title-lg text-light-loss dark:text-dark-loss">
              PUT OPTION (PE)
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {peCards.length} Active {peCards.length === 1 ? 'Setup' : 'Setups'}
            </span>
          </div>
          {peCards.map((card) => (
            <SignalCard key={card.id} card={card} />
          ))}
        </div>
      </section>
    </main>
  );
}
