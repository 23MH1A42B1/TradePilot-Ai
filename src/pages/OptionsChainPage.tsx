import React, { useMemo, useState } from 'react';
import { OPTIONS_CHAIN_DATA } from '../data/derivativesData';

type OptionSideFocus = 'BOTH' | 'CE' | 'PE';
type MoneynessFilter = 'ALL' | 'ATM' | 'ITM' | 'OTM';
type ExpiryOption = '18 Dec 2026 (Weekly)' | '24 Dec 2026 (Monthly)' | '31 Dec 2026';

const EXPIRY_PREMIUM_MULTIPLIER: Record<ExpiryOption, number> = {
  '18 Dec 2026 (Weekly)': 1,
  '24 Dec 2026 (Monthly)': 1.24,
  '31 Dec 2026': 1.46,
};

function formatPremium(val: number): string {
  return `₹${val.toFixed(2)}`;
}

export function OptionsChainPage() {
  const [instrumentId, setInstrumentId] = useState<string>('NIFTY');
  const [expiry, setExpiry] = useState<ExpiryOption>('18 Dec 2026 (Weekly)');
  const [strikeRange, setStrikeRange] = useState<'5' | '10'>('5');
  const [sideFocus, setSideFocus] = useState<OptionSideFocus>('BOTH');
  const [moneyness, setMoneyness] = useState<MoneynessFilter>('ALL');

  const instrument = OPTIONS_CHAIN_DATA[instrumentId] ?? OPTIONS_CHAIN_DATA.NIFTY;
  const premiumMultiplier = EXPIRY_PREMIUM_MULTIPLIER[expiry];

  const visibleRows = useMemo(() => {
    return instrument.rows.filter((row) => moneyness === 'ALL' || row.moneyness === moneyness);
  }, [instrument.rows, moneyness]);

  const dimCe = sideFocus === 'PE';
  const dimPe = sideFocus === 'CE';

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Sample Data Notice */}
      <div
        role="note"
        className="px-gutter-md py-gutter-sm rounded-md bg-light-primary-container/60 dark:bg-dark-primary-container/30 border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm"
      >
        <div className="flex items-center gap-gutter-sm">
          <span
            className="material-symbols-outlined text-title-md text-light-on-primary-container dark:text-dark-on-primary-container shrink-0"
            aria-hidden="true"
          >
            info
          </span>
          <p className="font-body text-body-sm text-light-on-primary-container dark:text-dark-on-primary-container">
            Illustrative sample options chain data shown for NIFTY, BANK NIFTY, SENSEX, BANKEX &amp;
            F&amp;O stocks. No automated trading.
          </p>
        </div>
        <span className="font-mono text-mono-sm text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums">
          Spot: {instrument.spotPrice} · ATM: {instrument.atmStrike}
        </span>
      </div>

      {/* Instrument & Filter Controls */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-end">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Instrument
          </span>
          <select
            value={instrumentId}
            onChange={(e) => setInstrumentId(e.target.value)}
            className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-title text-title-md px-gutter-sm py-gutter-xs focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple cursor-pointer"
          >
            {Object.values(OPTIONS_CHAIN_DATA).map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.optionLabel}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Expiry Date
          </span>
          <select
            value={expiry}
            onChange={(e) => setExpiry(e.target.value as ExpiryOption)}
            className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm py-gutter-xs focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple cursor-pointer"
          >
            <option value="18 Dec 2026 (Weekly)">18 Dec 2026 (Weekly)</option>
            <option value="24 Dec 2026 (Monthly)">24 Dec 2026 (Monthly)</option>
            <option value="31 Dec 2026">31 Dec 2026</option>
          </select>
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Strike Range
          </span>
          <select
            value={strikeRange}
            onChange={(e) => setStrikeRange(e.target.value as '5' | '10')}
            className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm py-gutter-xs focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple cursor-pointer"
          >
            <option value="5">{instrument.range5Label}</option>
            <option value="10">{instrument.range10Label}</option>
          </select>
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Option Type (CE / PE)
          </span>
          <select
            value={sideFocus}
            onChange={(e) => setSideFocus(e.target.value as OptionSideFocus)}
            className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm py-gutter-xs focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple cursor-pointer"
          >
            <option value="BOTH">Both CE &amp; PE</option>
            <option value="CE">Call (CE) Focus</option>
            <option value="PE">Put (PE) Focus</option>
          </select>
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Moneyness
          </span>
          <select
            value={moneyness}
            onChange={(e) => setMoneyness(e.target.value as MoneynessFilter)}
            className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md px-gutter-sm py-gutter-xs focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple cursor-pointer"
          >
            <option value="ALL">All (ATM / ITM / OTM)</option>
            <option value="ATM">ATM Only</option>
            <option value="ITM">ITM Strikes</option>
            <option value="OTM">OTM Strikes</option>
          </select>
        </label>
      </section>

      {/* Key OI Metrics Bar */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Put-Call Ratio (PCR)
          </span>
          <div className="flex items-center justify-between">
            <p className="font-headline text-headline-md text-light-gain dark:text-dark-gain tabular-nums">
              {instrument.pcr.toFixed(2)}
            </p>
            <span className="font-label text-label-sm px-gutter-sm py-0.5 rounded-full bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container">
              {instrument.pcrBias}
            </span>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {instrument.pcrNote}
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Max Pain Strike
          </span>
          <p className="font-mono text-headline-md text-brand-purple tabular-nums">
            {instrument.maxPain}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {instrument.maxPainNote}
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Highest Call OI (Res.)
          </span>
          <p className="font-mono text-headline-md text-light-loss dark:text-dark-loss tabular-nums">
            {instrument.highestCallOiStrike}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {instrument.highestCallOiMeta}
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Highest Put OI (Sup.)
          </span>
          <p className="font-mono text-headline-md text-light-gain dark:text-dark-gain tabular-nums">
            {instrument.highestPutOiStrike}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {instrument.highestPutOiMeta}
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            OI Buildup / Unwinding
          </span>
          <p className="font-title text-title-md text-light-gain dark:text-dark-gain">
            {instrument.oiBuildupLabel}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {instrument.oiBuildupMeta}
          </span>
        </article>
      </section>

      {/* Detailed Options Chain Table */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm flex flex-col">
        <div className="p-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Live Options Chain ({instrument.displaySymbol})
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Shaded ITM zones · Highlighted ATM strike · OI &amp; Volume in contracts/lakhs
            </p>
          </div>
          <div className="flex items-center gap-gutter-md font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-light-primary-container dark:bg-dark-primary-container border border-brand-purple" />
              ATM Strike
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-light-gain-container/60 dark:bg-dark-gain-container/30" />
              ITM
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant" />
              OTM
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimCe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    CE OI
                  </span>
                </th>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimCe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Chg OI
                  </span>
                </th>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimCe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    CE Vol
                  </span>
                </th>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimCe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    CE IV
                  </span>
                </th>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimCe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    CE LTP
                  </span>
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm text-center bg-light-surface-container dark:bg-dark-surface-container"
                >
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Strike
                  </span>
                </th>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimPe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    PE LTP
                  </span>
                </th>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimPe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    PE IV
                  </span>
                </th>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimPe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    PE Vol
                  </span>
                </th>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimPe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Chg OI
                  </span>
                </th>
                <th scope="col" className={`px-gutter-sm py-gutter-sm ${dimPe ? 'opacity-40' : ''}`}>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    PE OI
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-mono text-mono-sm tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {visibleRows.map((row) => {
                const isAtm = row.moneyness === 'ATM';
                const ceItmBg =
                  row.moneyness === 'ITM'
                    ? 'bg-light-gain-container/30 dark:bg-dark-gain-container/20'
                    : '';
                const peItmBg =
                  row.moneyness === 'OTM'
                    ? 'bg-light-gain-container/30 dark:bg-dark-gain-container/20'
                    : '';
                const ceDimClass = dimCe ? 'opacity-35' : '';
                const peDimClass = dimPe ? 'opacity-35' : '';

                return (
                  <tr
                    key={row.strike}
                    className={
                      isAtm
                        ? 'bg-light-primary-container/50 dark:bg-dark-primary-container/30'
                        : 'hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60 transition-colors'
                    }
                  >
                    <td
                      className={`px-gutter-sm py-gutter-sm ${ceItmBg} ${ceDimClass} ${
                        row.highlightCeOi ? 'font-semibold' : ''
                      }`}
                    >
                      {row.ceOi}
                    </td>
                    <td
                      className={`px-gutter-sm py-gutter-sm ${ceItmBg} ${ceDimClass} ${
                        row.ceChgPositive
                          ? 'text-light-gain dark:text-dark-gain'
                          : 'text-light-loss dark:text-dark-loss'
                      }`}
                    >
                      {row.ceChgOi}
                    </td>
                    <td className={`px-gutter-sm py-gutter-sm ${ceItmBg} ${ceDimClass}`}>
                      {row.ceVol}
                    </td>
                    <td className={`px-gutter-sm py-gutter-sm ${ceItmBg} ${ceDimClass}`}>
                      {row.ceIv}
                    </td>
                    <td
                      className={`px-gutter-sm py-gutter-sm ${ceItmBg} ${ceDimClass} ${
                        isAtm
                          ? 'font-bold text-light-primary dark:text-dark-primary'
                          : 'font-semibold text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {formatPremium(row.ceLtp * premiumMultiplier)}
                    </td>
                    <td
                      className={`px-gutter-md py-gutter-sm text-center font-bold whitespace-nowrap ${
                        isAtm
                          ? 'bg-brand-purple text-light-on-primary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {row.strike.toLocaleString('en-IN')}
                      {isAtm ? ' · ATM' : ''}
                    </td>
                    <td
                      className={`px-gutter-sm py-gutter-sm ${peItmBg} ${peDimClass} ${
                        isAtm
                          ? 'font-bold text-light-primary dark:text-dark-primary'
                          : 'font-semibold text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {formatPremium(row.peLtp * premiumMultiplier)}
                    </td>
                    <td className={`px-gutter-sm py-gutter-sm ${peItmBg} ${peDimClass}`}>
                      {row.peIv}
                    </td>
                    <td className={`px-gutter-sm py-gutter-sm ${peItmBg} ${peDimClass}`}>
                      {row.peVol}
                    </td>
                    <td
                      className={`px-gutter-sm py-gutter-sm ${peItmBg} ${peDimClass} ${
                        row.peChgPositive
                          ? 'text-light-gain dark:text-dark-gain'
                          : 'text-light-loss dark:text-dark-loss'
                      }`}
                    >
                      {row.peChgOi}
                    </td>
                    <td
                      className={`px-gutter-sm py-gutter-sm ${peItmBg} ${peDimClass} ${
                        row.highlightPeOi ? 'font-semibold' : ''
                      }`}
                    >
                      {row.peOi}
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
