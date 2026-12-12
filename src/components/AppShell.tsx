import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_STOCKS, formatINR, getExchangePrice } from '../data/marketData';
import type { Exchange, MarketAlert, PageId } from '../types/market';

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId, symbol?: string) => void;
  exchange: Exchange;
  onExchangeChange: (ex: Exchange) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  alerts: MarketAlert[];
  onAlertClick: (alert: MarketAlert) => void;
  onMarkAllAlertsRead: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'market-overview', label: 'Market Overview', icon: 'monitoring' },
  { id: 'ai-predictions', label: 'AI Predictions', icon: 'auto_awesome' },
  { id: 'ai-intraday-signals', label: 'AI Intraday Signals', icon: 'bolt' },
  { id: 'options-chain', label: 'Options Chain', icon: 'table_chart' },
  { id: 'options-signals', label: 'Options Signals', icon: 'call_split' },
  { id: 'oi-analysis', label: 'OI Analysis', icon: 'bar_chart' },
  { id: 'candlestick-scanner', label: 'Candlestick Scanner', icon: 'analytics' },
  { id: 'stock-analysis', label: 'Stock Analysis', icon: 'candlestick_chart' },
  { id: 'watchlist', label: 'Watchlist', icon: 'bookmark' },
  { id: 'portfolio', label: 'Portfolio', icon: 'account_balance_wallet' },
  { id: 'ai-assistant', label: 'AI Assistant', icon: 'smart_toy' },
  { id: 'news-insights', label: 'News & Insights', icon: 'newspaper' },
  { id: 'prediction-history', label: 'Prediction History', icon: 'history' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  'market-overview': 'Market Overview',
  'ai-predictions': 'AI Stock Predictions',
  'ai-intraday-signals': 'AI Intraday Signals',
  'options-chain': 'Options Chain Analysis',
  'options-signals': 'CE / PE Options Signals',
  'oi-analysis': 'Options Market Intelligence (OI Analysis)',
  'candlestick-scanner': 'Candlestick Pattern Scanner',
  'stock-analysis': 'Advanced Stock Analysis',
  watchlist: 'Watchlist',
  portfolio: 'Portfolio',
  'ai-assistant': 'AI Trading Assistant',
  'news-insights': 'News & Market Insights',
  'prediction-history': 'Prediction History',
  settings: 'Settings',
};

const SEARCH_PLACEHOLDERS: Partial<Record<PageId, string>> = {
  'ai-intraday-signals': 'Search NIFTY, BANK NIFTY, SENSEX, RELIANCE...',
  'options-chain': 'Search NSE/BSE F&O instruments...',
  'options-signals': 'Search CE/PE opportunities...',
  'oi-analysis': 'Search OI & Greeks by instrument...',
  'candlestick-scanner': 'Search patterns or tickers...',
};

function getISTClock(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '14:42';
  }
}

export function AppShell({
  activePage,
  onNavigate,
  exchange,
  onExchangeChange,
  isDark,
  onToggleTheme,
  alerts,
  onAlertClick,
  onMarkAllAlertsRead,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [istTime, setIstTime] = useState<string>(() => getISTClock());

  const notifRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setIstTime(getISTClock()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = useMemo(() => alerts.filter((a) => a.unread).length, [alerts]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_STOCKS.slice(0, 6);
    return ALL_STOCKS.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q)
    ).slice(0, 7);
  }, [searchQuery]);

  const handleSelectNav = (id: PageId) => {
    onNavigate(id);
    setSidebarOpen(false);
  };

  const handleSelectStockFromSearch = (symbol: string, target: PageId = 'stock-analysis') => {
    onNavigate(target, symbol);
    setSearchQuery('');
    setSearchFocused(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-sidebar-navy/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Dark Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 min-h-screen bg-sidebar-navy text-on-sidebar-navy flex flex-col justify-between transform transition-transform duration-surface-enter ease-surface-enter shrink-0 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-gutter-md p-gutter-md overflow-y-auto">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => handleSelectNav('dashboard')}
              className="flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple rounded"
            >
              <svg
                className="w-8 h-8 shrink-0"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="32" height="32" rx="8" fill="#7047EB" />
                <path
                  d="M8 21L13.5 15.5L17.5 18.5L24 11"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M19.5 11H24V15.5"
                  stroke="#14B8A6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-on-sidebar-navy leading-none whitespace-nowrap">
                  TradePilot AI
                </span>
                <span className="font-label text-label-sm text-brand-teal mt-1 whitespace-nowrap">
                  NSE · BSE Intelligence
                </span>
              </div>
            </button>
            <button
              type="button"
              className="lg:hidden text-sidebar-muted hover:text-on-sidebar-navy p-1 rounded"
              aria-label="Close navigation"
              onClick={() => setSidebarOpen(false)}
            >
              <span className="material-symbols-outlined text-title-lg">close</span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Main navigation" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded font-label text-label-md transition-colors duration-state-change text-left whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-brand-purple text-light-on-primary'
                      : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-on-sidebar-navy'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-md shrink-0 ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Status */}
        <div className="p-gutter-md border-t border-sidebar-hover">
          <div className="p-gutter-sm rounded bg-sidebar-hover flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-xs">
                <span
                  role="status"
                  aria-label="Market live"
                  className="inline-block w-2 h-2 rounded-full bg-brand-teal shrink-0"
                />
                <span className="font-label text-label-sm text-on-sidebar-navy whitespace-nowrap">
                  Market Open · IST
                </span>
              </div>
              <span className="font-mono text-mono-sm text-brand-teal tabular-nums">
                {istTime}
              </span>
            </div>
            <p className="font-body text-body-sm text-sidebar-muted">
              AI research only. No automated order execution.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 h-16 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0 cursor-pointer"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <span className="material-symbols-outlined text-title-lg">menu</span>
            </button>
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
              {PAGE_TITLES[activePage]}
            </h1>
          </div>

          {/* Global Stock Search */}
          <div ref={searchRef} className="hidden md:flex flex-1 max-w-md relative">
            <label className="w-full">
              <span className="sr-only font-label text-label-md">Search NSE or BSE stocks</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant text-title-lg pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setSearchFocused(false);
                    } else if (e.key === 'Enter' && searchResults.length > 0) {
                      handleSelectStockFromSearch(searchResults[0].symbol);
                    }
                  }}
                  placeholder={
                    SEARCH_PLACEHOLDERS[activePage] ??
                    'Search NSE/BSE stocks (RELIANCE, TCS, INFY)...'
                  }
                  className="w-full pl-10 pr-gutter-md py-gutter-xs rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:bg-light-surface dark:focus:bg-dark-surface focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple text-body-md font-body"
                />
              </div>
            </label>

            {searchFocused && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-lg overflow-hidden z-40">
                <div className="px-gutter-md py-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {searchQuery.trim() ? 'Matching Tickers' : `Popular ${exchange} Tickers`}
                  </span>
                  <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline">
                    Enter to open
                  </span>
                </div>
                {searchResults.length === 0 ? (
                  <div className="p-gutter-md text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No matching NSE/BSE tickers found for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-72 overflow-y-auto">
                    {searchResults.map((stock) => {
                      const price = getExchangePrice(stock, exchange);
                      const isGain = stock.changePct >= 0;
                      return (
                        <li
                          key={stock.symbol}
                          className="flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change"
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectStockFromSearch(stock.symbol, 'stock-analysis')}
                            className="flex-1 flex items-center justify-between gap-gutter-sm text-left cursor-pointer min-w-0"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-gutter-xs">
                                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                                  {stock.symbol}
                                </span>
                                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  {exchange}
                                </span>
                              </div>
                              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                                {stock.name}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                                {formatINR(price)}
                              </p>
                              <p
                                className={`font-label text-label-sm tabular-nums ${
                                  isGain
                                    ? 'text-light-gain dark:text-dark-gain'
                                    : 'text-light-loss dark:text-dark-loss'
                                }`}
                              >
                                {isGain ? '+' : ''}
                                {stock.changePct.toFixed(2)}%
                              </p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectStockFromSearch(stock.symbol, 'ai-predictions')}
                            title={`AI Prediction for ${stock.symbol}`}
                            className="p-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:opacity-90 shrink-0 cursor-pointer"
                            aria-label={`View AI prediction for ${stock.symbol}`}
                          >
                            <span className="material-symbols-outlined text-title-md">auto_awesome</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            {/* Market Exchange Selector */}
            <div
              role="group"
              aria-label="Select exchange"
              className="inline-flex rounded bg-light-surface-container dark:bg-dark-surface-container p-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant"
            >
              {(['NSE', 'BSE'] as Exchange[]).map((ex) => {
                const active = exchange === ex;
                return (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => onExchangeChange(ex)}
                    className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {ex}
                  </button>
                );
              })}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  notifications
                </span>
              </button>
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums"
                >
                  {unreadCount}
                </span>
              )}

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-lg p-gutter-md z-40">
                  <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      AI Market Alerts
                    </span>
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-label text-label-sm text-brand-purple">
                        {unreadCount > 0 ? `${unreadCount} New` : 'All read'}
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllAlertsRead}
                          className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface underline cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                    {alerts.map((alert) => (
                      <li key={alert.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onAlertClick(alert);
                            setNotifOpen(false);
                          }}
                          className="w-full py-gutter-sm flex flex-col gap-gutter-xs text-left hover:opacity-80 transition-opacity cursor-pointer"
                        >
                          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface flex items-center justify-between gap-2">
                            <span>{alert.title}</span>
                            {alert.unread && (
                              <span className="w-2 h-2 rounded-full bg-brand-purple shrink-0" />
                            )}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {alert.meta}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* User Profile */}
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="flex items-center gap-gutter-sm pl-gutter-xs pr-gutter-sm py-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-sm shrink-0">
                AM
              </span>
              <span className="hidden sm:inline font-label text-label-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                Aarav Mehta
              </span>
            </button>
          </div>
        </header>

        {/* Active Page Viewport */}
        {children}
      </div>
    </div>
  );
}
