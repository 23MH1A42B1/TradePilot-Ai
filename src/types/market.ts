export type PageId =
  | 'dashboard'
  | 'market-overview'
  | 'ai-predictions'
  | 'ai-intraday-signals'
  | 'options-chain'
  | 'options-signals'
  | 'oi-analysis'
  | 'candlestick-scanner'
  | 'stock-analysis'
  | 'watchlist'
  | 'portfolio'
  | 'ai-assistant'
  | 'news-insights'
  | 'prediction-history'
  | 'settings';

export type Exchange = 'NSE' | 'BSE';

export type SignalDirection = 'Bullish' | 'Bearish' | 'Neutral';

export type Timeframe = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y';

export interface MarketIndex {
  id: string;
  name: string;
  value: number;
  changePts: number;
  changePct: number;
  sparkline: number[];
  exchange: Exchange | 'BOTH';
}

export interface CandlePoint {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number; // relative 0-100 scale
}

export interface StockPrediction {
  direction: SignalDirection;
  biasLabel: string;
  expectedMove: string;
  rangeLow: number;
  rangeHigh: number;
  confidence: number;
  convictionLabel: string;
  rationale: string;
  r2: number;
  r1: number;
  s1: number;
  s2: number;
  rsi: number;
  rsiLabel: string;
  macd: number;
  macdSignal: number;
  macdLabel: string;
  ema20: number;
  sma50: number;
  maLabel: string;
  intradayTicks: Array<{ time: string; price: number }>;
  forecastMedian: Array<{ time: string; price: number }>;
  forecastUpper: number;
  forecastLower: number;
}

export interface StockRecord {
  symbol: string;
  name: string;
  sector: string;
  shortSector: string;
  ltp: number;
  bseOffset: number;
  changePts: number;
  changePct: number;
  volumeM: number;
  dayOpen: number;
  dayHigh: number;
  dayLow: number;
  defaultAlert: string;
  prediction: StockPrediction;
}

export interface SectorPerformance {
  name: string;
  changePct: number;
  aiScore: number;
  leaders: string[];
  tone: 'gain' | 'neutral' | 'loss';
}

export interface BroaderIndex {
  name: string;
  last: number;
  dayHigh: number;
  dayLow: number;
  changePct: number;
}

export interface WatchlistItem {
  symbol: string;
  priceAlert: string;
}

export interface PortfolioHolding {
  symbol: string;
  qty: number;
  avgBuy: number;
  sectorGroup: 'Banking & Finance' | 'Energy & Telecom' | 'IT Services' | 'Auto & Consumer';
}

export interface NewsArticle {
  id: string;
  category: string;
  impact: 'Bullish Impact' | 'Bearish Impact' | 'Neutral Impact';
  impactType: SignalDirection;
  headline: string;
  aiSummary: string;
  affected: string[];
  timeAgo: string;
}

export interface PredictionHistoryRecord {
  id: string;
  symbol: string;
  date: string;
  direction: SignalDirection;
  confidence: number;
  rangeText: string;
  actualClose: string;
  outcome: 'Target Hit' | 'Missed' | 'Live Session';
}

export interface MarketAlert {
  id: string;
  title: string;
  meta: string;
  symbol?: string;
  targetPage: PageId;
  unread: boolean;
}

export interface StructuredAiBrief {
  title: string;
  bias: SignalDirection;
  confidence: number;
  summary: string;
  technicalDrivers: string[];
  riskFactors: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  brief?: StructuredAiBrief;
  error?: string;
  timestamp: string;
}

export interface UserPreferences {
  defaultExchange: Exchange;
  minConfidenceAlert: number;
  intradayPriceAlerts: boolean;
  aiNewsDigests: boolean;
}
