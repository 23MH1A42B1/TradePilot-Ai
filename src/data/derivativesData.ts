import type { SignalDirection } from '../types/market';

export type IntradayTimeframe = '1m' | '3m' | '5m' | '15m' | '30m' | '60m';

export interface IntradayFactor {
  name: string;
  detail: string;
  bias: SignalDirection;
}

export interface IntradaySignalInstrument {
  id: string;
  optionLabel: string;
  symbol: string;
  direction: 'UP' | 'DOWN' | 'SIDEWAYS';
  expectedMove: string;
  expectedRange: string;
  entryZone: string;
  target1: string;
  target2: string;
  stopLoss: string;
  supportResistance: string;
  confidence: number;
  factors: IntradayFactor[];
}

export interface OptionChainRow {
  strike: number;
  moneyness: 'ITM' | 'ATM' | 'OTM';
  ceOi: string;
  ceChgOi: string;
  ceChgPositive: boolean;
  ceVol: string;
  ceIv: string;
  ceLtp: number;
  peLtp: number;
  peIv: string;
  peVol: string;
  peChgOi: string;
  peChgPositive: boolean;
  peOi: string;
  highlightCeOi?: boolean;
  highlightPeOi?: boolean;
}

export interface OptionChainInstrument {
  id: string;
  optionLabel: string;
  displaySymbol: string;
  spotPrice: string;
  atmStrike: string;
  range5Label: string;
  range10Label: string;
  pcr: number;
  pcrBias: SignalDirection;
  pcrNote: string;
  maxPain: string;
  maxPainNote: string;
  highestCallOiStrike: string;
  highestCallOiMeta: string;
  highestPutOiStrike: string;
  highestPutOiMeta: string;
  oiBuildupLabel: string;
  oiBuildupMeta: string;
  rows: OptionChainRow[];
}

export interface OptionSignalCardData {
  id: string;
  optionType: 'CE' | 'PE';
  strategy: 'BUY' | 'SELL';
  contract: string;
  symbol: string;
  expiry: string;
  predictedDirection: string;
  confidence: number;
  premium: string;
  moveLabel: string;
  moveValue: string;
  riskReward: string;
  entryLabel: string;
  entryValue: string;
  targets: string;
  stopLoss: string;
  volume: string;
  oi: string;
  delta: string;
  iv: string;
}

export interface OiStrikeBar {
  strike: string;
  callOiLakhs: number;
  putOiLakhs: number;
  isAtm?: boolean;
}

export interface PcrTrendPoint {
  time: string;
  pcr: number;
}

export interface ChangeInOiRow {
  strike: string;
  side: 'CE' | 'PE';
  changeText: string;
  widthPct: number;
}

export interface IvSkewPoint {
  strike: string;
  iv: number;
  isAtm?: boolean;
}

export interface OptionGreekRow {
  contract: string;
  delta: string;
  gamma: string;
  theta: string;
  vega: string;
  iv: string;
}

export interface DetectedPatternRow {
  id: string;
  patternName: string;
  symbol: string;
  stockSymbol?: string;
  classification: SignalDirection;
  strength: string;
  volumeConf: string;
  volumePositive: boolean;
  trendConf: string;
  expectedMove: string;
  chartTag?: string;
}

export const INTRADAY_TIMEFRAMES: IntradayTimeframe[] = ['1m', '3m', '5m', '15m', '30m', '60m'];

export const INTRADAY_SIGNALS: Record<string, IntradaySignalInstrument> = {
  NIFTY: {
    id: 'NIFTY',
    optionLabel: 'NIFTY 50 (Spot: 24,865.40)',
    symbol: 'NIFTY 50',
    direction: 'UP',
    expectedMove: '+85 pts',
    expectedRange: '24,890 – 24,960',
    entryZone: '24,855 – 24,870',
    target1: '24,920',
    target2: '24,965',
    stopLoss: '24,815',
    supportResistance: '24,800 / 24,980',
    confidence: 84,
    factors: [
      { name: 'VWAP Position', detail: 'Price trading +42 pts above VWAP', bias: 'Bullish' },
      { name: 'EMA 9 / EMA 21', detail: '9 EMA crossed above 21 EMA', bias: 'Bullish' },
      { name: 'RSI Momentum (14)', detail: 'RSI at 62.8 with rising slope', bias: 'Bullish' },
      { name: 'MACD Crossover', detail: 'Positive histogram expansion', bias: 'Bullish' },
      { name: 'Candlestick Pattern', detail: 'Bullish Engulfing on 15m chart', bias: 'Bullish' },
      { name: 'Call & Put OI Buildup', detail: 'Heavy 24,800 PE writing (+19.2L)', bias: 'Bullish' },
      { name: 'PCR Movement', detail: 'PCR climbed from 1.08 to 1.24', bias: 'Bullish' },
      { name: 'Volume Breakout', detail: 'Spot volume 1.12x 20-bar avg', bias: 'Neutral' },
      { name: 'S/R Breakout', detail: '25,000 CE Call wall overhead', bias: 'Bearish' },
    ],
  },
  BANKNIFTY: {
    id: 'BANKNIFTY',
    optionLabel: 'BANK NIFTY (Spot: 53,418.90)',
    symbol: 'BANK NIFTY',
    direction: 'UP',
    expectedMove: '+240 pts',
    expectedRange: '53,510 – 53,720',
    entryZone: '53,400 – 53,440',
    target1: '53,600',
    target2: '53,740',
    stopLoss: '53,260',
    supportResistance: '53,200 / 53,800',
    confidence: 81,
    factors: [
      { name: 'VWAP Position', detail: 'Holding +115 pts above intraday VWAP', bias: 'Bullish' },
      { name: 'EMA 9 / EMA 21', detail: 'Golden alignment on 15m & 30m', bias: 'Bullish' },
      { name: 'RSI Momentum (14)', detail: 'RSI at 64.1 with strong breadth', bias: 'Bullish' },
      { name: 'MACD Crossover', detail: 'Signal line breakout sustained', bias: 'Bullish' },
      { name: 'Candlestick Pattern', detail: 'Morning Star confirmation near 53,280', bias: 'Bullish' },
      { name: 'Call & Put OI Buildup', detail: 'Strong 53,300 PE writing (+14.8L)', bias: 'Bullish' },
      { name: 'PCR Movement', detail: 'PCR steady upward at 1.18', bias: 'Bullish' },
      { name: 'Volume Breakout', detail: 'PSU & private bank flows 1.38x avg', bias: 'Bullish' },
      { name: 'S/R Breakout', detail: '54,000 CE heavy call supply cap', bias: 'Bearish' },
    ],
  },
  SENSEX: {
    id: 'SENSEX',
    optionLabel: 'SENSEX (Spot: 81,742.65)',
    symbol: 'SENSEX',
    direction: 'UP',
    expectedMove: '+260 pts',
    expectedRange: '81,820 – 82,050',
    entryZone: '81,720 – 81,760',
    target1: '81,920',
    target2: '82,060',
    stopLoss: '81,580',
    supportResistance: '81,500 / 82,150',
    confidence: 79,
    factors: [
      { name: 'VWAP Position', detail: 'Trading +128 pts above VWAP', bias: 'Bullish' },
      { name: 'EMA 9 / EMA 21', detail: '9 EMA maintaining upward spread', bias: 'Bullish' },
      { name: 'RSI Momentum (14)', detail: 'RSI at 60.4 in bullish territory', bias: 'Bullish' },
      { name: 'MACD Crossover', detail: 'Mild bullish expansion on 15m', bias: 'Bullish' },
      { name: 'Candlestick Pattern', detail: 'Higher-low hammer bounce at 81,620', bias: 'Bullish' },
      { name: 'Call & Put OI Buildup', detail: '81,500 PE accumulation (+11.2L)', bias: 'Bullish' },
      { name: 'PCR Movement', detail: 'PCR improved from 1.02 to 1.15', bias: 'Neutral' },
      { name: 'Volume Breakout', detail: 'Index heavyweights at 1.08x avg', bias: 'Neutral' },
      { name: 'S/R Breakout', detail: 'Supply pocket near 82,100 zone', bias: 'Bearish' },
    ],
  },
  BANKEX: {
    id: 'BANKEX',
    optionLabel: 'BANKEX (Spot: 60,120.30)',
    symbol: 'BANKEX',
    direction: 'UP',
    expectedMove: '+190 pts',
    expectedRange: '60,210 – 60,380',
    entryZone: '60,100 – 60,140',
    target1: '60,280',
    target2: '60,390',
    stopLoss: '59,980',
    supportResistance: '59,900 / 60,450',
    confidence: 76,
    factors: [
      { name: 'VWAP Position', detail: 'Reclaimed VWAP after midday dip', bias: 'Bullish' },
      { name: 'EMA 9 / EMA 21', detail: '9 EMA curling above 21 EMA', bias: 'Bullish' },
      { name: 'RSI Momentum (14)', detail: 'RSI at 58.6 showing steady bids', bias: 'Bullish' },
      { name: 'MACD Crossover', detail: 'Zero-line bullish cross', bias: 'Bullish' },
      { name: 'Candlestick Pattern', detail: 'Inside-bar upside break on 15m', bias: 'Bullish' },
      { name: 'Call & Put OI Buildup', detail: '60,000 PE base building (+9.4L)', bias: 'Bullish' },
      { name: 'PCR Movement', detail: 'PCR holding at 1.11', bias: 'Neutral' },
      { name: 'Volume Breakout', detail: 'Moderate liquidity at 1.05x avg', bias: 'Neutral' },
      { name: 'S/R Breakout', detail: '60,500 CE writers defending high', bias: 'Bearish' },
    ],
  },
  RELIANCE: {
    id: 'RELIANCE',
    optionLabel: 'RELIANCE (₹1,450.00)',
    symbol: 'RELIANCE',
    direction: 'UP',
    expectedMove: '+₹22',
    expectedRange: '₹1,460 – ₹1,482',
    entryZone: '₹1,448 – ₹1,452',
    target1: '₹1,468',
    target2: '₹1,484',
    stopLoss: '₹1,436',
    supportResistance: '₹1,432 / ₹1,490',
    confidence: 82,
    factors: [
      { name: 'VWAP Position', detail: 'Price ₹8.40 above intraday VWAP', bias: 'Bullish' },
      { name: 'EMA 9 / EMA 21', detail: 'Clean bullish stack on 15m chart', bias: 'Bullish' },
      { name: 'RSI Momentum (14)', detail: 'RSI at 64.2 without overbought lag', bias: 'Bullish' },
      { name: 'MACD Crossover', detail: 'MACD +4.10 above signal line', bias: 'Bullish' },
      { name: 'Candlestick Pattern', detail: 'Hammer support bounce at ₹1,438', bias: 'Bullish' },
      { name: 'Call & Put OI Buildup', detail: '1,440 PE put writing (+6.8L)', bias: 'Bullish' },
      { name: 'PCR Movement', detail: 'Stock PCR expanded to 1.21', bias: 'Bullish' },
      { name: 'Volume Breakout', detail: 'Cash delivery & F&O 1.28x avg', bias: 'Bullish' },
      { name: 'S/R Breakout', detail: '1,490 CE call resistance cluster', bias: 'Bearish' },
    ],
  },
};

export const TIMEFRAME_CONFIDENCE_OFFSET: Record<IntradayTimeframe, number> = {
  '1m': -7,
  '3m': -4,
  '5m': -2,
  '15m': 0,
  '30m': 2,
  '60m': 3,
};

export const OPTIONS_CHAIN_DATA: Record<string, OptionChainInstrument> = {
  NIFTY: {
    id: 'NIFTY',
    optionLabel: 'NIFTY (NSE)',
    displaySymbol: 'NIFTY',
    spotPrice: '24,865.40',
    atmStrike: '24,850',
    range5Label: '24,600 – 25,100 (±5 Strikes)',
    range10Label: '24,400 – 25,300 (±10 Strikes)',
    pcr: 1.24,
    pcrBias: 'Bullish',
    pcrNote: 'Put writing exceeds Call writing',
    maxPain: '24,850',
    maxPainNote: 'Pinned near current ATM spot',
    highestCallOiStrike: '25,000 CE',
    highestCallOiMeta: '84.2L OI (+18.4L today)',
    highestPutOiStrike: '24,700 PE',
    highestPutOiMeta: '96.8L OI (+24.1L today)',
    oiBuildupLabel: 'Long Buildup',
    oiBuildupMeta: 'CE Short Covering at 24,800',
    rows: [
      {
        strike: 24700,
        moneyness: 'ITM',
        ceOi: '18.4L',
        ceChgOi: '-2.4L',
        ceChgPositive: false,
        ceVol: '14.2L',
        ceIv: '14.1%',
        ceLtp: 242.5,
        peLtp: 64.2,
        peIv: '13.8%',
        peVol: '48.6L',
        peChgOi: '+24.1L',
        peChgPositive: true,
        peOi: '96.8L',
        highlightPeOi: true,
      },
      {
        strike: 24750,
        moneyness: 'ITM',
        ceOi: '22.1L',
        ceChgOi: '-1.8L',
        ceChgPositive: false,
        ceVol: '19.5L',
        ceIv: '13.9%',
        ceLtp: 201.8,
        peLtp: 81.45,
        peIv: '13.5%',
        peVol: '41.2L',
        peChgOi: '+14.6L',
        peChgPositive: true,
        peOi: '64.2L',
      },
      {
        strike: 24800,
        moneyness: 'ITM',
        ceOi: '31.5L',
        ceChgOi: '-4.2L',
        ceChgPositive: false,
        ceVol: '36.4L',
        ceIv: '13.4%',
        ceLtp: 164.1,
        peLtp: 104.3,
        peIv: '13.2%',
        peVol: '54.8L',
        peChgOi: '+19.2L',
        peChgPositive: true,
        peOi: '78.4L',
      },
      {
        strike: 24850,
        moneyness: 'ATM',
        ceOi: '48.2L',
        ceChgOi: '-1.1L',
        ceChgPositive: false,
        ceVol: '62.8L',
        ceIv: '13.1%',
        ceLtp: 129.6,
        peLtp: 118.9,
        peIv: '13.0%',
        peVol: '68.1L',
        peChgOi: '+16.4L',
        peChgPositive: true,
        peOi: '71.9L',
      },
      {
        strike: 24900,
        moneyness: 'OTM',
        ceOi: '56.4L',
        ceChgOi: '+8.4L',
        ceChgPositive: true,
        ceVol: '51.2L',
        ceIv: '12.9%',
        ceLtp: 98.4,
        peLtp: 146.2,
        peIv: '13.3%',
        peVol: '32.4L',
        peChgOi: '+6.2L',
        peChgPositive: true,
        peOi: '42.1L',
      },
      {
        strike: 25000,
        moneyness: 'OTM',
        ceOi: '84.2L',
        ceChgOi: '+18.4L',
        ceChgPositive: true,
        ceVol: '74.9L',
        ceIv: '12.7%',
        ceLtp: 54.15,
        peLtp: 212.8,
        peIv: '13.8%',
        peVol: '18.2L',
        peChgOi: '-1.4L',
        peChgPositive: false,
        peOi: '21.6L',
        highlightCeOi: true,
      },
    ],
  },
  BANKNIFTY: {
    id: 'BANKNIFTY',
    optionLabel: 'BANK NIFTY (NSE)',
    displaySymbol: 'BANKNIFTY',
    spotPrice: '53,418.90',
    atmStrike: '53,400',
    range5Label: '52,900 – 53,900 (±5 Strikes)',
    range10Label: '52,400 – 54,400 (±10 Strikes)',
    pcr: 1.18,
    pcrBias: 'Bullish',
    pcrNote: 'Strong 53,200–53,400 Put base',
    maxPain: '53,400',
    maxPainNote: 'Aligned with Bank Nifty spot',
    highestCallOiStrike: '54,000 CE',
    highestCallOiMeta: '58.6L OI (+11.2L today)',
    highestPutOiStrike: '53,200 PE',
    highestPutOiMeta: '64.4L OI (+15.9L today)',
    oiBuildupLabel: 'Long Buildup',
    oiBuildupMeta: 'Fresh Put writing at 53,400',
    rows: [
      {
        strike: 53200,
        moneyness: 'ITM',
        ceOi: '14.2L',
        ceChgOi: '-3.1L',
        ceChgPositive: false,
        ceVol: '21.4L',
        ceIv: '15.2%',
        ceLtp: 468.4,
        peLtp: 182.6,
        peIv: '14.9%',
        peVol: '49.8L',
        peChgOi: '+15.9L',
        peChgPositive: true,
        peOi: '64.4L',
        highlightPeOi: true,
      },
      {
        strike: 53300,
        moneyness: 'ITM',
        ceOi: '19.8L',
        ceChgOi: '-2.2L',
        ceChgPositive: false,
        ceVol: '26.5L',
        ceIv: '14.9%',
        ceLtp: 398.2,
        peLtp: 214.1,
        peIv: '14.6%',
        peVol: '44.0L',
        peChgOi: '+12.4L',
        peChgPositive: true,
        peOi: '52.1L',
      },
      {
        strike: 53400,
        moneyness: 'ATM',
        ceOi: '34.6L',
        ceChgOi: '-0.8L',
        ceChgPositive: false,
        ceVol: '54.2L',
        ceIv: '14.5%',
        ceLtp: 334.75,
        peLtp: 256.4,
        peIv: '14.4%',
        peVol: '58.6L',
        peChgOi: '+14.8L',
        peChgPositive: true,
        peOi: '49.7L',
      },
      {
        strike: 53500,
        moneyness: 'OTM',
        ceOi: '42.8L',
        ceChgOi: '+6.1L',
        ceChgPositive: true,
        ceVol: '47.9L',
        ceIv: '14.3%',
        ceLtp: 274.1,
        peLtp: 302.9,
        peIv: '14.5%',
        peVol: '31.5L',
        peChgOi: '+4.8L',
        peChgPositive: true,
        peOi: '34.2L',
      },
      {
        strike: 53700,
        moneyness: 'OTM',
        ceOi: '48.9L',
        ceChgOi: '+8.9L',
        ceChgPositive: true,
        ceVol: '39.4L',
        ceIv: '14.6%',
        ceLtp: 196.3,
        peLtp: 418.2,
        peIv: '14.8%',
        peVol: '18.6L',
        peChgOi: '-1.2L',
        peChgPositive: false,
        peOi: '19.4L',
      },
      {
        strike: 54000,
        moneyness: 'OTM',
        ceOi: '58.6L',
        ceChgOi: '+11.2L',
        ceChgPositive: true,
        ceVol: '41.0L',
        ceIv: '14.8%',
        ceLtp: 142.0,
        peLtp: 615.5,
        peIv: '15.2%',
        peVol: '9.4L',
        peChgOi: '-2.0L',
        peChgPositive: false,
        peOi: '12.8L',
        highlightCeOi: true,
      },
    ],
  },
  SENSEX: {
    id: 'SENSEX',
    optionLabel: 'SENSEX (BSE)',
    displaySymbol: 'SENSEX',
    spotPrice: '81,742.65',
    atmStrike: '81,700',
    range5Label: '81,200 – 82,200 (±5 Strikes)',
    range10Label: '80,700 – 82,700 (±10 Strikes)',
    pcr: 1.15,
    pcrBias: 'Bullish',
    pcrNote: 'Put writers defending 81,500',
    maxPain: '81,700',
    maxPainNote: 'Balanced near weekly ATM',
    highestCallOiStrike: '82,000 CE',
    highestCallOiMeta: '46.2L OI (+9.8L today)',
    highestPutOiStrike: '81,500 PE',
    highestPutOiMeta: '52.6L OI (+11.2L today)',
    oiBuildupLabel: 'Long Buildup',
    oiBuildupMeta: 'BSE index call unwinding below 81,600',
    rows: [
      {
        strike: 81500,
        moneyness: 'ITM',
        ceOi: '12.4L',
        ceChgOi: '-1.9L',
        ceChgPositive: false,
        ceVol: '16.2L',
        ceIv: '13.6%',
        ceLtp: 492.4,
        peLtp: 184.2,
        peIv: '13.4%',
        peVol: '38.4L',
        peChgOi: '+11.2L',
        peChgPositive: true,
        peOi: '52.6L',
        highlightPeOi: true,
      },
      {
        strike: 81600,
        moneyness: 'ITM',
        ceOi: '18.6L',
        ceChgOi: '-1.2L',
        ceChgPositive: false,
        ceVol: '21.8L',
        ceIv: '13.4%',
        ceLtp: 421.8,
        peLtp: 221.6,
        peIv: '13.2%',
        peVol: '33.1L',
        peChgOi: '+8.4L',
        peChgPositive: true,
        peOi: '41.2L',
      },
      {
        strike: 81700,
        moneyness: 'ATM',
        ceOi: '29.4L',
        ceChgOi: '+1.4L',
        ceChgPositive: true,
        ceVol: '42.6L',
        ceIv: '13.1%',
        ceLtp: 356.2,
        peLtp: 268.9,
        peIv: '13.0%',
        peVol: '45.8L',
        peChgOi: '+9.6L',
        peChgPositive: true,
        peOi: '39.4L',
      },
      {
        strike: 81800,
        moneyness: 'OTM',
        ceOi: '34.2L',
        ceChgOi: '+5.2L',
        ceChgPositive: true,
        ceVol: '38.0L',
        ceIv: '12.9%',
        ceLtp: 294.5,
        peLtp: 322.4,
        peIv: '13.2%',
        peVol: '26.2L',
        peChgOi: '+3.1L',
        peChgPositive: true,
        peOi: '27.8L',
      },
      {
        strike: 82000,
        moneyness: 'OTM',
        ceOi: '46.2L',
        ceChgOi: '+9.8L',
        ceChgPositive: true,
        ceVol: '49.5L',
        ceIv: '12.8%',
        ceLtp: 186.4,
        peLtp: 448.0,
        peIv: '13.5%',
        peVol: '14.1L',
        peChgOi: '-0.9L',
        peChgPositive: false,
        peOi: '15.2L',
        highlightCeOi: true,
      },
    ],
  },
  BANKEX: {
    id: 'BANKEX',
    optionLabel: 'BANKEX (BSE)',
    displaySymbol: 'BANKEX',
    spotPrice: '60,120.30',
    atmStrike: '60,100',
    range5Label: '59,600 – 60,600 (±5 Strikes)',
    range10Label: '59,100 – 61,100 (±10 Strikes)',
    pcr: 1.11,
    pcrBias: 'Bullish',
    pcrNote: 'Steady Put accumulation at 60,000',
    maxPain: '60,100',
    maxPainNote: 'Near intraday VWAP equilibrium',
    highestCallOiStrike: '60,500 CE',
    highestCallOiMeta: '28.4L OI (+6.2L today)',
    highestPutOiStrike: '60,000 PE',
    highestPutOiMeta: '34.8L OI (+9.4L today)',
    oiBuildupLabel: 'Long Buildup',
    oiBuildupMeta: 'Moderate call covering at 60,100',
    rows: [
      {
        strike: 59900,
        moneyness: 'ITM',
        ceOi: '8.4L',
        ceChgOi: '-1.1L',
        ceChgPositive: false,
        ceVol: '10.2L',
        ceIv: '14.4%',
        ceLtp: 412.6,
        peLtp: 148.2,
        peIv: '14.2%',
        peVol: '21.4L',
        peChgOi: '+5.4L',
        peChgPositive: true,
        peOi: '24.6L',
      },
      {
        strike: 60000,
        moneyness: 'ITM',
        ceOi: '12.6L',
        ceChgOi: '-1.8L',
        ceChgPositive: false,
        ceVol: '16.5L',
        ceIv: '14.1%',
        ceLtp: 344.1,
        peLtp: 186.4,
        peIv: '13.9%',
        peVol: '29.2L',
        peChgOi: '+9.4L',
        peChgPositive: true,
        peOi: '34.8L',
        highlightPeOi: true,
      },
      {
        strike: 60100,
        moneyness: 'ATM',
        ceOi: '18.9L',
        ceChgOi: '-0.6L',
        ceChgPositive: false,
        ceVol: '24.8L',
        ceIv: '13.8%',
        ceLtp: 282.5,
        peLtp: 231.0,
        peIv: '13.7%',
        peVol: '27.6L',
        peChgOi: '+6.1L',
        peChgPositive: true,
        peOi: '26.4L',
      },
      {
        strike: 60300,
        moneyness: 'OTM',
        ceOi: '22.4L',
        ceChgOi: '+4.2L',
        ceChgPositive: true,
        ceVol: '20.1L',
        ceIv: '13.9%',
        ceLtp: 182.8,
        peLtp: 342.5,
        peIv: '14.0%',
        peVol: '14.8L',
        peChgOi: '+1.8L',
        peChgPositive: true,
        peOi: '16.1L',
      },
      {
        strike: 60500,
        moneyness: 'OTM',
        ceOi: '28.4L',
        ceChgOi: '+6.2L',
        ceChgPositive: true,
        ceVol: '23.4L',
        ceIv: '14.2%',
        ceLtp: 118.4,
        peLtp: 478.2,
        peIv: '14.5%',
        peVol: '8.2L',
        peChgOi: '-0.7L',
        peChgPositive: false,
        peOi: '9.8L',
        highlightCeOi: true,
      },
    ],
  },
  RELIANCE: {
    id: 'RELIANCE',
    optionLabel: 'RELIANCE (F&O)',
    displaySymbol: 'RELIANCE',
    spotPrice: '1,450.00',
    atmStrike: '1,450',
    range5Label: '1,400 – 1,500 (±5 Strikes)',
    range10Label: '1,360 – 1,540 (±10 Strikes)',
    pcr: 1.21,
    pcrBias: 'Bullish',
    pcrNote: 'Institutional Put support at 1,440',
    maxPain: '1,450',
    maxPainNote: 'Monthly expiry pin near ₹1,450',
    highestCallOiStrike: '1,480 CE',
    highestCallOiMeta: '42.6L OI (+7.4L today)',
    highestPutOiStrike: '1,440 PE',
    highestPutOiMeta: '51.2L OI (+11.8L today)',
    oiBuildupLabel: 'Long Buildup',
    oiBuildupMeta: 'O2C & Retail momentum inflow',
    rows: [
      {
        strike: 1420,
        moneyness: 'ITM',
        ceOi: '9.4L',
        ceChgOi: '-1.2L',
        ceChgPositive: false,
        ceVol: '6.8L',
        ceIv: '21.4%',
        ceLtp: 48.2,
        peLtp: 11.4,
        peIv: '20.8%',
        peVol: '18.2L',
        peChgOi: '+4.8L',
        peChgPositive: true,
        peOi: '32.4L',
      },
      {
        strike: 1440,
        moneyness: 'ITM',
        ceOi: '15.8L',
        ceChgOi: '-2.1L',
        ceChgPositive: false,
        ceVol: '12.4L',
        ceIv: '20.6%',
        ceLtp: 34.6,
        peLtp: 18.9,
        peIv: '20.2%',
        peVol: '26.4L',
        peChgOi: '+11.8L',
        peChgPositive: true,
        peOi: '51.2L',
        highlightPeOi: true,
      },
      {
        strike: 1450,
        moneyness: 'ATM',
        ceOi: '24.6L',
        ceChgOi: '-0.9L',
        ceChgPositive: false,
        ceVol: '22.8L',
        ceIv: '20.1%',
        ceLtp: 28.4,
        peLtp: 23.6,
        peIv: '19.9%',
        peVol: '24.1L',
        peChgOi: '+6.8L',
        peChgPositive: true,
        peOi: '38.4L',
      },
      {
        strike: 1460,
        moneyness: 'OTM',
        ceOi: '31.2L',
        ceChgOi: '+4.6L',
        ceChgPositive: true,
        ceVol: '19.5L',
        ceIv: '19.8%',
        ceLtp: 22.8,
        peLtp: 29.4,
        peIv: '20.1%',
        peVol: '14.2L',
        peChgOi: '+2.1L',
        peChgPositive: true,
        peOi: '21.6L',
      },
      {
        strike: 1480,
        moneyness: 'OTM',
        ceOi: '42.6L',
        ceChgOi: '+7.4L',
        ceChgPositive: true,
        ceVol: '25.1L',
        ceIv: '19.6%',
        ceLtp: 14.1,
        peLtp: 42.8,
        peIv: '20.5%',
        peVol: '7.4L',
        peChgOi: '-0.8L',
        peChgPositive: false,
        peOi: '12.4L',
        highlightCeOi: true,
      },
    ],
  },
  HDFCBANK: {
    id: 'HDFCBANK',
    optionLabel: 'HDFCBANK (F&O)',
    displaySymbol: 'HDFCBANK',
    spotPrice: '1,742.50',
    atmStrike: '1,740',
    range5Label: '1,700 – 1,780 (±5 Strikes)',
    range10Label: '1,660 – 1,820 (±10 Strikes)',
    pcr: 1.16,
    pcrBias: 'Bullish',
    pcrNote: 'Morning Star reversal lifting Put OI',
    maxPain: '1,740',
    maxPainNote: 'Anchored at ₹1,740 strike',
    highestCallOiStrike: '1,780 CE',
    highestCallOiMeta: '38.4L OI (+6.1L today)',
    highestPutOiStrike: '1,720 PE',
    highestPutOiMeta: '44.9L OI (+9.6L today)',
    oiBuildupLabel: 'Long Buildup',
    oiBuildupMeta: 'Bank credit inflows supporting 1,740',
    rows: [
      {
        strike: 1720,
        moneyness: 'ITM',
        ceOi: '11.2L',
        ceChgOi: '-1.5L',
        ceChgPositive: false,
        ceVol: '8.4L',
        ceIv: '18.2%',
        ceLtp: 42.8,
        peLtp: 14.2,
        peIv: '17.9%',
        peVol: '22.6L',
        peChgOi: '+9.6L',
        peChgPositive: true,
        peOi: '44.9L',
        highlightPeOi: true,
      },
      {
        strike: 1740,
        moneyness: 'ATM',
        ceOi: '21.4L',
        ceChgOi: '-0.8L',
        ceChgPositive: false,
        ceVol: '19.8L',
        ceIv: '17.6%',
        ceLtp: 29.4,
        peLtp: 22.8,
        peIv: '17.4%',
        peVol: '21.4L',
        peChgOi: '+7.2L',
        peChgPositive: true,
        peOi: '34.2L',
      },
      {
        strike: 1760,
        moneyness: 'OTM',
        ceOi: '29.8L',
        ceChgOi: '+3.9L',
        ceChgPositive: true,
        ceVol: '17.2L',
        ceIv: '17.4%',
        ceLtp: 19.6,
        peLtp: 34.1,
        peIv: '17.8%',
        peVol: '11.8L',
        peChgOi: '+1.4L',
        peChgPositive: true,
        peOi: '18.6L',
      },
      {
        strike: 1780,
        moneyness: 'OTM',
        ceOi: '38.4L',
        ceChgOi: '+6.1L',
        ceChgPositive: true,
        ceVol: '21.6L',
        ceIv: '17.3%',
        ceLtp: 12.2,
        peLtp: 48.6,
        peIv: '18.1%',
        peVol: '6.2L',
        peChgOi: '-0.6L',
        peChgPositive: false,
        peOi: '10.4L',
        highlightCeOi: true,
      },
    ],
  },
};

export const OPTION_SIGNALS_DATA: OptionSignalCardData[] = [
  {
    id: 'ce-nifty-24850',
    optionType: 'CE',
    strategy: 'BUY',
    contract: 'NIFTY 24,850 CE',
    symbol: 'NIFTY',
    expiry: '18 Dec 2026',
    predictedDirection: 'UP',
    confidence: 84,
    premium: '₹129.60',
    moveLabel: 'Exp. Move',
    moveValue: '+34% (+₹44)',
    riskReward: '1 : 2.4',
    entryLabel: 'Entry Range',
    entryValue: '₹126 – ₹132',
    targets: '₹158 / ₹176',
    stopLoss: '₹110',
    volume: '62.8L',
    oi: '48.2L',
    delta: '0.52',
    iv: '13.1%',
  },
  {
    id: 'ce-banknifty-54000',
    optionType: 'CE',
    strategy: 'SELL',
    contract: 'BANK NIFTY 54,000 CE',
    symbol: 'BANKNIFTY',
    expiry: '18 Dec 2026',
    predictedDirection: 'SIDEWAYS / CAP',
    confidence: 77,
    premium: '₹142.00',
    moveLabel: 'Exp. Decay',
    moveValue: '-42% (-₹60)',
    riskReward: '1 : 1.8',
    entryLabel: 'Sell Entry',
    entryValue: '₹140 – ₹146',
    targets: '₹105 / ₹82',
    stopLoss: '₹175',
    volume: '41.0L',
    oi: '58.6L',
    delta: '0.28',
    iv: '14.8%',
  },
  {
    id: 'pe-wipro-560',
    optionType: 'PE',
    strategy: 'BUY',
    contract: 'WIPRO 560 PE',
    symbol: 'WIPRO',
    expiry: '24 Dec 2026',
    predictedDirection: 'DOWN',
    confidence: 75,
    premium: '₹14.20',
    moveLabel: 'Exp. Move',
    moveValue: '+38% (+₹5.4)',
    riskReward: '1 : 2.1',
    entryLabel: 'Entry Range',
    entryValue: '₹13.8 – ₹14.5',
    targets: '₹17.5 / ₹19.8',
    stopLoss: '₹11.6',
    volume: '12.4L',
    oi: '28.9L',
    delta: '-0.44',
    iv: '21.4%',
  },
  {
    id: 'pe-nifty-24700',
    optionType: 'PE',
    strategy: 'SELL',
    contract: 'NIFTY 24,700 PE',
    symbol: 'NIFTY',
    expiry: '18 Dec 2026',
    predictedDirection: 'UP / SUPPORT',
    confidence: 86,
    premium: '₹64.20',
    moveLabel: 'Exp. Decay',
    moveValue: '-50% (-₹32)',
    riskReward: '1 : 1.9',
    entryLabel: 'Sell Entry',
    entryValue: '₹63 – ₹67',
    targets: '₹42 / ₹30',
    stopLoss: '₹82',
    volume: '48.6L',
    oi: '96.8L',
    delta: '-0.24',
    iv: '13.8%',
  },
];

export const OI_STRIKE_BARS: OiStrikeBar[] = [
  { strike: '24,700', callOiLakhs: 18.4, putOiLakhs: 96.8 },
  { strike: '24,750', callOiLakhs: 22.1, putOiLakhs: 64.2 },
  { strike: '24,800', callOiLakhs: 31.5, putOiLakhs: 78.4 },
  { strike: '24,850', callOiLakhs: 48.2, putOiLakhs: 71.9, isAtm: true },
  { strike: '24,900', callOiLakhs: 56.4, putOiLakhs: 42.1 },
];

export const PCR_TREND_POINTS: PcrTrendPoint[] = [
  { time: '09:30', pcr: 1.08 },
  { time: '10:20', pcr: 1.1 },
  { time: '11:10', pcr: 1.13 },
  { time: '12:00', pcr: 1.15 },
  { time: '12:50', pcr: 1.18 },
  { time: '13:45', pcr: 1.22 },
  { time: '14:40', pcr: 1.24 },
];

export const CHANGE_IN_OI_ROWS: ChangeInOiRow[] = [
  { strike: '25,000', side: 'CE', changeText: '+18.4L CE', widthPct: 78 },
  { strike: '24,900', side: 'CE', changeText: '+8.4L CE', widthPct: 45 },
  { strike: '24,850', side: 'PE', changeText: '+16.4L PE', widthPct: 68 },
  { strike: '24,800', side: 'PE', changeText: '+19.2L PE', widthPct: 82 },
  { strike: '24,700', side: 'PE', changeText: '+24.1L PE', widthPct: 96 },
];

export const IV_SKEW_POINTS: IvSkewPoint[] = [
  { strike: '24,600', iv: 14.6 },
  { strike: '24,700', iv: 13.8 },
  { strike: '24,750', iv: 13.5 },
  { strike: '24,850', iv: 13.1, isAtm: true },
  { strike: '24,950', iv: 13.2 },
  { strike: '25,100', iv: 13.4 },
];

export const OPTION_GREEKS_ROWS: OptionGreekRow[] = [
  { contract: 'NIFTY 24,800 CE', delta: '0.62', gamma: '0.0014', theta: '-14.20', vega: '11.40', iv: '13.4%' },
  { contract: 'NIFTY 24,850 CE (ATM)', delta: '0.52', gamma: '0.0018', theta: '-16.85', vega: '12.60', iv: '13.1%' },
  { contract: 'NIFTY 24,850 PE (ATM)', delta: '-0.48', gamma: '0.0018', theta: '-15.90', vega: '12.50', iv: '13.0%' },
  { contract: 'NIFTY 24,700 PE', delta: '-0.24', gamma: '0.0011', theta: '-10.45', vega: '9.10', iv: '13.8%' },
];

export const DETECTED_PATTERNS: DetectedPatternRow[] = [
  {
    id: 'pat-1',
    patternName: 'Bullish Engulfing',
    symbol: 'NIFTY 50',
    classification: 'Bullish',
    strength: 'Strong (88%)',
    volumeConf: '1.45x Avg',
    volumePositive: true,
    trendConf: 'Aligned (Uptrend)',
    expectedMove: '+0.8% to +1.4%',
    chartTag: 'Bullish Engulfing',
  },
  {
    id: 'pat-2',
    patternName: 'Bearish Engulfing',
    symbol: 'WIPRO',
    stockSymbol: 'WIPRO',
    classification: 'Bearish',
    strength: 'Strong (84%)',
    volumeConf: '1.32x Avg',
    volumePositive: true,
    trendConf: 'Aligned (Downtrend)',
    expectedMove: '-0.9% to -1.6%',
  },
  {
    id: 'pat-3',
    patternName: 'Hammer',
    symbol: 'RELIANCE',
    stockSymbol: 'RELIANCE',
    classification: 'Bullish',
    strength: 'High (82%)',
    volumeConf: '1.28x Avg',
    volumePositive: true,
    trendConf: 'Support Bounce',
    expectedMove: '+1.0% to +2.2%',
    chartTag: 'Hammer',
  },
  {
    id: 'pat-4',
    patternName: 'Shooting Star',
    symbol: 'TECHM',
    stockSymbol: 'TECHM',
    classification: 'Bearish',
    strength: 'Moderate (74%)',
    volumeConf: '1.18x Avg',
    volumePositive: true,
    trendConf: 'Resistance Reject',
    expectedMove: '-0.6% to -1.2%',
    chartTag: 'Shooting Star',
  },
  {
    id: 'pat-5',
    patternName: 'Morning Star',
    symbol: 'HDFCBANK',
    stockSymbol: 'HDFCBANK',
    classification: 'Bullish',
    strength: 'Strong (86%)',
    volumeConf: '1.52x Avg',
    volumePositive: true,
    trendConf: 'Reversal Confirmed',
    expectedMove: '+1.2% to +2.0%',
  },
  {
    id: 'pat-6',
    patternName: 'Evening Star',
    symbol: 'ASIANPAINT',
    stockSymbol: 'ASIANPAINT',
    classification: 'Bearish',
    strength: 'High (79%)',
    volumeConf: '1.22x Avg',
    volumePositive: true,
    trendConf: 'Top Reversal',
    expectedMove: '-0.8% to -1.5%',
  },
  {
    id: 'pat-7',
    patternName: 'Doji',
    symbol: 'INFY',
    stockSymbol: 'INFY',
    classification: 'Neutral',
    strength: 'Indecision (64%)',
    volumeConf: '0.94x Avg',
    volumePositive: false,
    trendConf: 'Range Bound',
    expectedMove: '-0.3% to +0.4%',
    chartTag: 'Doji',
  },
  {
    id: 'pat-8',
    patternName: 'Marubozu',
    symbol: 'ICICIBANK',
    stockSymbol: 'ICICIBANK',
    classification: 'Bullish',
    strength: 'Very Strong (91%)',
    volumeConf: '1.74x Avg',
    volumePositive: true,
    trendConf: 'Breakout',
    expectedMove: '+1.8% to +2.8%',
    chartTag: 'Marubozu',
  },
  {
    id: 'pat-9',
    patternName: 'Three White Soldiers',
    symbol: 'SBIN',
    stockSymbol: 'SBIN',
    classification: 'Bullish',
    strength: 'Strong (85%)',
    volumeConf: '1.40x Avg',
    volumePositive: true,
    trendConf: 'Sustained Momentum',
    expectedMove: '+1.4% to +2.1%',
    chartTag: '3 White Soldiers',
  },
  {
    id: 'pat-10',
    patternName: 'Three Black Crows',
    symbol: 'SUNPHARMA',
    stockSymbol: 'SUNPHARMA',
    classification: 'Bearish',
    strength: 'High (78%)',
    volumeConf: '1.25x Avg',
    volumePositive: true,
    trendConf: 'Breakdown',
    expectedMove: '-1.0% to -1.7%',
  },
];
