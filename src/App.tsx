import React, { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import {
  INITIAL_ALERTS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_PORTFOLIO_HOLDINGS,
  INITIAL_PREDICTION_HISTORY,
  INITIAL_PREFERENCES,
  INITIAL_WATCHLIST,
} from './data/marketData';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { AiIntradaySignalsPage } from './pages/AiIntradaySignalsPage';
import { AiPredictionsPage } from './pages/AiPredictionsPage';
import { CandlestickScannerPage } from './pages/CandlestickScannerPage';
import { DashboardPage } from './pages/DashboardPage';
import { MarketOverviewPage } from './pages/MarketOverviewPage';
import { NewsInsightsPage } from './pages/NewsInsightsPage';
import { OiAnalysisPage } from './pages/OiAnalysisPage';
import { OptionsChainPage } from './pages/OptionsChainPage';
import { OptionsSignalsPage } from './pages/OptionsSignalsPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { PredictionHistoryPage } from './pages/PredictionHistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { StockAnalysisPage } from './pages/StockAnalysisPage';
import { WatchlistPage } from './pages/WatchlistPage';
import type {
  ChatMessage,
  Exchange,
  MarketAlert,
  PageId,
  PortfolioHolding,
  PredictionHistoryRecord,
  UserPreferences,
  WatchlistItem,
} from './types/market';

const VALID_PAGES: PageId[] = [
  'dashboard',
  'market-overview',
  'ai-predictions',
  'ai-intraday-signals',
  'options-chain',
  'options-signals',
  'oi-analysis',
  'candlestick-scanner',
  'stock-analysis',
  'watchlist',
  'portfolio',
  'ai-assistant',
  'news-insights',
  'prediction-history',
  'settings',
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getInitialPage(): PageId {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'dashboard';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('RELIANCE');
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    readStorage('tp_preferences_v1', INITIAL_PREFERENCES)
  );
  const [exchange, setExchange] = useState<Exchange>(() => preferences.defaultExchange);
  const [isDark, setIsDark] = useState<boolean>(() => readStorage('tp_dark_mode_v1', false));

  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() =>
    readStorage('tp_watchlist_v1', INITIAL_WATCHLIST)
  );
  const [holdings, setHoldings] = useState<PortfolioHolding[]>(() =>
    readStorage('tp_portfolio_v1', INITIAL_PORTFOLIO_HOLDINGS)
  );
  const [predictionHistory, setPredictionHistory] = useState<PredictionHistoryRecord[]>(() =>
    readStorage('tp_pred_history_v1', INITIAL_PREDICTION_HISTORY)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [alerts, setAlerts] = useState<MarketAlert[]>(INITIAL_ALERTS);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem('tp_dark_mode_v1', JSON.stringify(isDark));
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Persist user collections in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem('tp_watchlist_v1', JSON.stringify(watchlist));
    } catch {
      // ignore
    }
  }, [watchlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem('tp_portfolio_v1', JSON.stringify(holdings));
    } catch {
      // ignore
    }
  }, [holdings]);

  useEffect(() => {
    try {
      window.localStorage.setItem('tp_pred_history_v1', JSON.stringify(predictionHistory));
    } catch {
      // ignore
    }
  }, [predictionHistory]);

  useEffect(() => {
    try {
      window.localStorage.setItem('tp_preferences_v1', JSON.stringify(preferences));
    } catch {
      // ignore
    }
  }, [preferences]);

  // Listen to browser hashchange for back/forward support
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
      if (VALID_PAGES.includes(hash)) {
        setActivePage(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback((page: PageId, symbol?: string) => {
    if (symbol) {
      setSelectedSymbol(symbol);
    }
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', `#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleAlertClick = useCallback(
    (alert: MarketAlert) => {
      setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, unread: false } : a)));
      handleNavigate(alert.targetPage, alert.symbol);
    },
    [handleNavigate]
  );

  const handleMarkAllAlertsRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
  }, []);

  const handleAddWatchlistItem = useCallback((item: WatchlistItem) => {
    setWatchlist((prev) => {
      if (prev.some((w) => w.symbol === item.symbol)) return prev;
      return [...prev, item];
    });
  }, []);

  const handleRemoveWatchlistItem = useCallback((symbol: string) => {
    setWatchlist((prev) => prev.filter((w) => w.symbol !== symbol));
  }, []);

  const handleAddHolding = useCallback((holding: PortfolioHolding) => {
    setHoldings((prev) => {
      const existing = prev.find((h) => h.symbol === holding.symbol);
      if (existing) {
        const totalQty = existing.qty + holding.qty;
        const blendedAvg = Number(
          ((existing.qty * existing.avgBuy + holding.qty * holding.avgBuy) / totalQty).toFixed(2)
        );
        return prev.map((h) =>
          h.symbol === holding.symbol ? { ...h, qty: totalQty, avgBuy: blendedAvg } : h
        );
      }
      return [...prev, holding];
    });
  }, []);

  const handleRemoveHolding = useCallback((symbol: string) => {
    setHoldings((prev) => prev.filter((h) => h.symbol !== symbol));
  }, []);

  const handleRecordPrediction = useCallback((record: PredictionHistoryRecord) => {
    setPredictionHistory((prev) => [record, ...prev]);
  }, []);

  const handleAppendChatMessage = useCallback((msg: ChatMessage) => {
    setChatMessages((prev) => [...prev, msg]);
  }, []);

  const handleAskAiAboutNews = useCallback(
    (headline: string) => {
      setPendingAiPrompt(`Analyze the market impact of this news: "${headline}"`);
      handleNavigate('ai-assistant');
    },
    [handleNavigate]
  );

  const handleSavePreferences = useCallback((nextPrefs: UserPreferences) => {
    setPreferences(nextPrefs);
    setExchange(nextPrefs.defaultExchange);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage exchange={exchange} onNavigate={handleNavigate} />;
      case 'market-overview':
        return <MarketOverviewPage exchange={exchange} onNavigate={handleNavigate} />;
      case 'ai-predictions':
        return (
          <AiPredictionsPage
            exchange={exchange}
            selectedSymbol={selectedSymbol}
            onSelectSymbol={setSelectedSymbol}
            onNavigate={handleNavigate}
            onRecordPrediction={handleRecordPrediction}
          />
        );
      case 'ai-intraday-signals':
        return <AiIntradaySignalsPage />;
      case 'options-chain':
        return <OptionsChainPage />;
      case 'options-signals':
        return <OptionsSignalsPage />;
      case 'oi-analysis':
        return <OiAnalysisPage />;
      case 'candlestick-scanner':
        return <CandlestickScannerPage onNavigate={handleNavigate} />;
      case 'stock-analysis':
        return (
          <StockAnalysisPage
            exchange={exchange}
            selectedSymbol={selectedSymbol}
            onSelectSymbol={setSelectedSymbol}
            onNavigate={handleNavigate}
          />
        );
      case 'watchlist':
        return (
          <WatchlistPage
            exchange={exchange}
            items={watchlist}
            onAddItem={handleAddWatchlistItem}
            onRemoveItem={handleRemoveWatchlistItem}
            onNavigate={handleNavigate}
          />
        );
      case 'portfolio':
        return (
          <PortfolioPage
            exchange={exchange}
            holdings={holdings}
            onAddHolding={handleAddHolding}
            onRemoveHolding={handleRemoveHolding}
            onNavigate={handleNavigate}
          />
        );
      case 'ai-assistant':
        return (
          <AiAssistantPage
            exchange={exchange}
            messages={chatMessages}
            onAppendMessage={handleAppendChatMessage}
            pendingPrompt={pendingAiPrompt}
            onConsumePendingPrompt={() => setPendingAiPrompt(null)}
          />
        );
      case 'news-insights':
        return (
          <NewsInsightsPage
            exchange={exchange}
            onNavigate={handleNavigate}
            onAskAiAboutNews={handleAskAiAboutNews}
          />
        );
      case 'prediction-history':
        return (
          <PredictionHistoryPage records={predictionHistory} onNavigate={handleNavigate} />
        );
      case 'settings':
        return (
          <SettingsPage preferences={preferences} onSavePreferences={handleSavePreferences} />
        );
      default:
        return <DashboardPage exchange={exchange} onNavigate={handleNavigate} />;
    }
  };

  return (
    <AppShell
      activePage={activePage}
      onNavigate={handleNavigate}
      exchange={exchange}
      onExchangeChange={setExchange}
      isDark={isDark}
      onToggleTheme={() => setIsDark((prev) => !prev)}
      alerts={alerts}
      onAlertClick={handleAlertClick}
      onMarkAllAlertsRead={handleMarkAllAlertsRead}
    >
      {renderPage()}
    </AppShell>
  );
}
