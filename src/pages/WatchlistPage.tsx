import React, { useMemo, useState } from 'react';
import { ALL_STOCKS, formatINR, getExchangePrice, STOCKS_MAP } from '../data/marketData';
import type { Exchange, PageId, SignalDirection, WatchlistItem } from '../types/market';

interface WatchlistPageProps {
  exchange: Exchange;
  items: WatchlistItem[];
  onAddItem: (item: WatchlistItem) => void;
  onRemoveItem: (symbol: string) => void;
  onNavigate: (page: PageId, symbol?: string) => void;
}

export function WatchlistPage({
  exchange,
  items,
  onAddItem,
  onRemoveItem,
  onNavigate,
}: WatchlistPageProps) {
  const [filterText, setFilterText] = useState('');
  const [signalFilter, setSignalFilter] = useState<'ALL' | SignalDirection>('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  const availableToAdd = useMemo(
    () => ALL_STOCKS.filter((s) => !items.some((item) => item.symbol === s.symbol)),
    [items]
  );

  const [newSymbol, setNewSymbol] = useState<string>(() => availableToAdd[0]?.symbol ?? 'ICICIBANK');
  const [newAlert, setNewAlert] = useState<string>(
    () => (availableToAdd[0]?.defaultAlert ?? 'Above ₹1,340')
  );

  const openAddModal = () => {
    const first = availableToAdd[0];
    if (first) {
      setNewSymbol(first.symbol);
      setNewAlert(first.defaultAlert);
    }
    setModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol || items.some((i) => i.symbol === newSymbol)) return;
    onAddItem({
      symbol: newSymbol,
      priceAlert: newAlert.trim() || STOCKS_MAP[newSymbol]?.defaultAlert || 'Price target set',
    });
    setModalOpen(false);
  };

  const filteredItems = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return items.filter((item) => {
      const stock = STOCKS_MAP[item.symbol];
      if (!stock) return false;
      const matchesText =
        !q ||
        stock.symbol.toLowerCase().includes(q) ||
        stock.name.toLowerCase().includes(q) ||
        stock.shortSector.toLowerCase().includes(q);
      const matchesSignal = signalFilter === 'ALL' || stock.prediction.direction === signalFilter;
      return matchesText && matchesSignal;
    });
  }, [items, filterText, signalFilter]);

  const getSignalBadgeClass = (dir: SignalDirection) => {
    if (dir === 'Bullish') {
      return 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container';
    }
    if (dir === 'Bearish') {
      return 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container';
    }
    return 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Toolbar: Filter, Search, Add Stock */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter watchlist..."
            className="px-gutter-md py-gutter-xs rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline text-body-md font-body focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple"
          />
          <select
            aria-label="Filter by AI signal"
            value={signalFilter}
            onChange={(e) => setSignalFilter(e.target.value as 'ALL' | SignalDirection)}
            className="px-gutter-md py-gutter-xs rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-body-md font-body focus:border-brand-purple focus:outline-none cursor-pointer"
          >
            <option value="ALL">All AI Signals</option>
            <option value="Bullish">Bullish Only</option>
            <option value="Bearish">Bearish Only</option>
            <option value="Neutral">Neutral Only</option>
          </select>
        </div>

        <button
          type="button"
          disabled={availableToAdd.length === 0}
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-brand-purple disabled:opacity-50 transition-colors duration-state-change shadow-sm whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Add Stock</span>
        </button>
      </section>

      {/* Watchlist Table */}
      <section>
        <div className="w-full overflow-x-auto bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm">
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
                    Live Price
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Day Change
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                    AI Signal
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Price Alert
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-right">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Actions
                  </span>
                </th>
              </tr>
            </thead>
            {filteredItems.length > 0 && (
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filteredItems.map((item) => {
                  const stock = STOCKS_MAP[item.symbol];
                  if (!stock) return null;
                  const price = getExchangePrice(stock, exchange);
                  const isGain = stock.changePct >= 0;
                  return (
                    <tr
                      key={item.symbol}
                      className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-md py-gutter-sm">
                        <button
                          type="button"
                          onClick={() => onNavigate('stock-analysis', stock.symbol)}
                          className="flex flex-col text-left hover:underline cursor-pointer"
                        >
                          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {stock.symbol}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {exchange} · {stock.shortSector}
                          </span>
                        </button>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {formatINR(price)}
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
                          {stock.changePct.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <button
                          type="button"
                          onClick={() => onNavigate('ai-predictions', stock.symbol)}
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm tabular-nums whitespace-nowrap cursor-pointer hover:opacity-90 ${getSignalBadgeClass(
                            stock.prediction.direction
                          )}`}
                        >
                          {stock.prediction.direction} ({stock.prediction.confidence}%)
                        </button>
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {item.priceAlert}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onNavigate('stock-analysis', stock.symbol)}
                            aria-label={`Analyze ${stock.symbol}`}
                            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-purple p-1 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-lg">
                              candlestick_chart
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(stock.symbol)}
                            aria-label={`Remove ${stock.symbol}`}
                            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-loss dark:hover:text-dark-loss p-1 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-lg">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            )}
          </table>

          {/* Empty State */}
          {filteredItems.length === 0 && (
            <div className="p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-display-lg text-light-outline dark:text-dark-outline"
                aria-hidden="true"
              >
                bookmark_border
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                No matching stocks in watchlist
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Clear your filter or add an NSE/BSE ticker to track live AI signals.
              </p>
              {(filterText || signalFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterText('');
                    setSignalFilter('ALL');
                  }}
                  className="mt-1 px-gutter-md py-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Add Stock Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-sidebar-navy/60 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-watchlist-title"
        >
          <div className="w-full max-w-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2
                id="add-watchlist-title"
                className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Add Stock to Watchlist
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

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Select {exchange} Stock
                </span>
                <select
                  value={newSymbol}
                  onChange={(e) => {
                    const sym = e.target.value;
                    setNewSymbol(sym);
                    setNewAlert(STOCKS_MAP[sym]?.defaultAlert || '');
                  }}
                  className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-brand-purple focus:outline-none"
                >
                  {availableToAdd.map((s) => (
                    <option key={s.symbol} value={s.symbol}>
                      {s.symbol} — {s.name} ({formatINR(getExchangePrice(s, exchange))})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Price Alert Condition
                </span>
                <input
                  type="text"
                  value={newAlert}
                  onChange={(e) => setNewAlert(e.target.value)}
                  placeholder="e.g., Above ₹1,340"
                  className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-mono text-mono-md focus:border-brand-purple focus:outline-none"
                />
              </label>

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
                  Add to Watchlist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
