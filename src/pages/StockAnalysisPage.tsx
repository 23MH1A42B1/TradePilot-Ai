import React, { useMemo, useState } from 'react';
import {
  ALL_STOCKS,
  buildCandlestickSeries,
  formatINR,
  formatNumberIN,
  getExchangePrice,
  STOCKS_MAP,
} from '../data/marketData';
import type { Exchange, PageId, Timeframe } from '../types/market';

interface StockAnalysisPageProps {
  exchange: Exchange;
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  onNavigate: (page: PageId, symbol?: string) => void;
}

const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '3M', '6M', '1Y'];

export function StockAnalysisPage({
  exchange,
  selectedSymbol,
  onSelectSymbol,
  onNavigate,
}: StockAnalysisPageProps) {
  const stock = STOCKS_MAP[selectedSymbol] ?? STOCKS_MAP.RELIANCE;
  const price = getExchangePrice(stock, exchange);
  const isGain = stock.changePct >= 0;

  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [showEma, setShowEma] = useState(true);
  const [showBollinger, setShowBollinger] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const candles = useMemo(
    () => buildCandlestickSeries(stock, timeframe, exchange),
    [stock, timeframe, exchange]
  );

  const chart = useMemo(() => {
    const lows = candles.map((c) => c.low);
    const highs = candles.map((c) => c.high);
    const minP = Math.min(...lows);
    const maxP = Math.max(...highs);
    const pad = Math.max((maxP - minP) * 0.14, price * 0.005);
    const yMin = minP - pad;
    const yMax = maxP + pad;

    const toY = (val: number) => {
      const ratio = (val - yMin) / (yMax - yMin || 1);
      return Number((210 - ratio * 180).toFixed(1));
    };

    const plotted = candles.map((c, idx) => {
      const x = 90 + idx * 60;
      const openY = toY(c.open);
      const closeY = toY(c.close);
      const highY = toY(c.high);
      const lowY = toY(c.low);
      const bullish = c.close >= c.open;
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.max(Math.abs(closeY - openY), 6);
      const volHeight = Math.round((c.volume / 100) * 56);
      return {
        ...c,
        x,
        openY,
        closeY,
        highY,
        lowY,
        bullish,
        bodyTop,
        bodyHeight,
        volHeight,
        volY: 290 - volHeight,
      };
    });

    // Smooth EMA-20 curve
    const emaPoints = plotted.map((p, idx) => {
      const windowSlice = plotted.slice(Math.max(0, idx - 2), idx + 1);
      const avgY =
        windowSlice.reduce((acc, item) => acc + (item.openY + item.closeY) / 2, 0) /
        windowSlice.length;
      return { x: p.x, y: Number((avgY + 6).toFixed(1)) };
    });

    // Bollinger Band upper/lower envelopes
    const bbUpper = emaPoints.map((pt) => ({ x: pt.x, y: Number(Math.max(24, pt.y - 36).toFixed(1)) }));
    const bbLower = emaPoints.map((pt) => ({ x: pt.x, y: Number(Math.min(218, pt.y + 38).toFixed(1)) }));
    const bbPolygon = [
      ...bbUpper.map((p) => `${p.x},${p.y}`),
      ...[...bbLower].reverse().map((p) => `${p.x},${p.y}`),
    ].join(' ');

    const yTicks = [0, 1, 2, 3].map((i) => {
      const val = yMax - (i * (yMax - yMin)) / 3;
      return {
        y: 30 + i * 60,
        label: formatINR(val, val >= 1000 ? 0 : 1),
      };
    });

    return {
      plotted,
      emaPolyline: emaPoints.map((p) => `${p.x},${p.y}`).join(' '),
      bbUpperPolyline: bbUpper.map((p) => `${p.x},${p.y}`).join(' '),
      bbLowerPolyline: bbLower.map((p) => `${p.x},${p.y}`).join(' '),
      bbPolygon,
      yTicks,
    };
  }, [candles, price]);

  const activeCandle =
    hoveredIdx !== null && candles[hoveredIdx]
      ? candles[hoveredIdx]
      : {
          open: timeframe === '1D' ? stock.dayOpen : candles[0].open,
          high: timeframe === '1D' ? stock.dayHigh : Math.max(...candles.map((c) => c.high)),
          low: timeframe === '1D' ? stock.dayLow : Math.min(...candles.map((c) => c.low)),
          close: price,
        };

  const pred = stock.prediction;
  const rsiBadgeTone =
    pred.rsi >= 55
      ? 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container'
      : pred.rsi <= 45
        ? 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container'
        : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';

  const macdBadgeTone =
    pred.macd >= 0
      ? 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container'
      : 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container';

  const maBadgeTone =
    pred.maLabel === 'Above Both'
      ? 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container'
      : pred.maLabel === 'Below Both'
        ? 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container'
        : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Ticker Header & Timeframe Controls */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-baseline gap-gutter-md">
          <div>
            <div className="flex items-center gap-gutter-sm">
              <select
                aria-label="Select ticker for technical analysis"
                value={stock.symbol}
                onChange={(e) => {
                  onSelectSymbol(e.target.value);
                  setHoveredIdx(null);
                }}
                className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface bg-transparent border-0 p-0 pr-6 focus:ring-0 cursor-pointer"
              >
                {ALL_STOCKS.map((s) => (
                  <option
                    key={s.symbol}
                    value={s.symbol}
                    className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface text-title-md"
                  >
                    {s.symbol}
                  </option>
                ))}
              </select>
              <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {exchange}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {stock.name} · {stock.sector}
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {formatINR(price)}
            </span>
            <span
              className={`font-label text-label-md tabular-nums ${
                isGain
                  ? 'text-light-gain dark:text-dark-gain'
                  : 'text-light-loss dark:text-dark-loss'
              }`}
            >
              {isGain ? '+' : '-'}
              {formatINR(Math.abs(stock.changePts))} ({isGain ? '+' : ''}
              {stock.changePct.toFixed(2)}%)
            </span>
          </div>
        </div>

        {/* Timeframe Filter Buttons + AI Prediction Link */}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div
            role="group"
            aria-label="Chart timeframe"
            className="inline-flex flex-wrap rounded bg-light-surface-container dark:bg-dark-surface-container p-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-xs"
          >
            {TIMEFRAMES.map((tf) => {
              const active = timeframe === tf;
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => {
                    setTimeframe(tf);
                    setHoveredIdx(null);
                  }}
                  className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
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
          <button
            type="button"
            onClick={() => onNavigate('ai-predictions', stock.symbol)}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              auto_awesome
            </span>
            <span>AI Forecast</span>
          </button>
        </div>
      </section>

      {/* Interactive Candlestick + Overlays Chart */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-md">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Price &amp; Volume (<span>{timeframe}</span>)
            </span>
            <label className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-brand-purple cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showEma}
                onChange={(e) => setShowEma(e.target.checked)}
                className="rounded border-light-outline text-brand-purple focus:ring-brand-purple accent-brand-purple"
              />
              <span>EMA (20)</span>
            </label>
            <label className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-secondary dark:text-dark-secondary cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showBollinger}
                onChange={(e) => setShowBollinger(e.target.checked)}
                className="rounded border-light-outline text-brand-teal focus:ring-brand-teal accent-brand-teal"
              />
              <span>Bollinger Bands</span>
            </label>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            O: {formatNumberIN(activeCandle.open, 2)} · H: {formatNumberIN(activeCandle.high, 2)} ·
            L: {formatNumberIN(activeCandle.low, 2)} · C: {formatNumberIN(activeCandle.close, 2)}
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 880 320"
            className="w-full h-80 min-w-[640px]"
            role="img"
            aria-label={`Interactive candlestick chart with volume and Bollinger Bands for ${stock.symbol}`}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {/* Price Grid */}
            {chart.yTicks.map((tick) => (
              <g key={tick.y}>
                <line
                  x1="62"
                  y1={tick.y}
                  x2="855"
                  y2={tick.y}
                  stroke="#94A3B8"
                  strokeOpacity="0.3"
                  strokeDasharray="4 4"
                />
                <text
                  x="4"
                  y={tick.y + 4}
                  fill="#64748B"
                  fontSize="11"
                  fontFamily="Source Code Pro, monospace"
                >
                  {tick.label}
                </text>
              </g>
            ))}

            {/* Bollinger Band Shaded Area */}
            {showBollinger && (
              <g>
                <polygon points={chart.bbPolygon} fill="#14B8A6" fillOpacity="0.08" />
                <polyline
                  points={chart.bbUpperPolyline}
                  fill="none"
                  stroke="#14B8A6"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <polyline
                  points={chart.bbLowerPolyline}
                  fill="none"
                  stroke="#14B8A6"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
              </g>
            )}

            {/* Candlesticks + Volume Bars */}
            {chart.plotted.map((bar, idx) => {
              const color = bar.bullish ? '#006E2D' : '#BF0715';
              const isHovered = hoveredIdx === idx;
              return (
                <g
                  key={`${bar.label}-${idx}`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className="cursor-pointer"
                >
                  {isHovered && (
                    <rect
                      x={bar.x - 24}
                      y="22"
                      width="48"
                      height="272"
                      rx="4"
                      fill="#7047EB"
                      fillOpacity="0.07"
                    />
                  )}
                  <rect x={bar.x - 24} y="22" width="48" height="272" fill="transparent" />
                  {/* Wick */}
                  <line x1={bar.x} y1={bar.highY} x2={bar.x} y2={bar.lowY} stroke={color} strokeWidth="1.5" />
                  {/* Body */}
                  <rect
                    x={bar.x - 8}
                    y={bar.bodyTop}
                    width="16"
                    height={bar.bodyHeight}
                    rx="2"
                    fill={color}
                  />
                  {/* Volume Bar */}
                  <rect
                    x={bar.x - 8}
                    y={bar.volY}
                    width="16"
                    height={bar.volHeight}
                    fill={color}
                    fillOpacity={isHovered ? 0.65 : idx === chart.plotted.length - 1 ? 0.45 : 0.35}
                  />
                </g>
              );
            })}

            {/* EMA 20 Overlay */}
            {showEma && (
              <polyline
                points={chart.emaPolyline}
                fill="none"
                stroke="#7047EB"
                strokeWidth="2"
                strokeLinecap="round"
                pointerEvents="none"
              />
            )}

            {/* X-axis Labels */}
            {[0, 4, 8, 12].map((i) => {
              const item = chart.plotted[i];
              if (!item) return null;
              return (
                <text
                  key={item.label}
                  x={item.x}
                  y="310"
                  textAnchor="middle"
                  fill="#64748B"
                  fontSize="11"
                  fontFamily="Source Code Pro, monospace"
                >
                  {item.label}
                </text>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Sub-Indicator Panels: RSI, MACD, Moving Averages, Support & Resistance */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              RSI (14)
            </h3>
            <span
              className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap ${rsiBadgeTone}`}
            >
              {pred.rsiLabel}
            </span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {pred.rsi.toFixed(2)}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {pred.rsi >= 50
              ? 'Above 50 centerline, below 70 overbought threshold.'
              : 'Below 50 centerline; monitor 30 oversold support zone.'}
          </p>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              MACD (12,26,9)
            </h3>
            <span
              className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap ${macdBadgeTone}`}
            >
              {pred.macd >= 0 ? 'Buy' : 'Sell'}
            </span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {pred.macd >= 0 ? '+' : ''}
            {pred.macd.toFixed(2)}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Signal line at {pred.macdSignal >= 0 ? '+' : ''}
            {pred.macdSignal.toFixed(2)};{' '}
            {pred.macd >= pred.macdSignal
              ? 'positive histogram expanding.'
              : 'momentum softening below signal.'}
          </p>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              SMA / EMA
            </h3>
            <span
              className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap ${maBadgeTone}`}
            >
              {pred.maLabel === 'Above Both'
                ? 'Strong'
                : pred.maLabel === 'Below Both'
                  ? 'Weak'
                  : 'Neutral'}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs font-mono text-mono-md tabular-nums">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                EMA 20:
              </span>
              <span className="text-light-on-surface dark:text-dark-on-surface">
                {formatINR(pred.ema20)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                SMA 50:
              </span>
              <span className="text-light-on-surface dark:text-dark-on-surface">
                {formatINR(pred.sma50)}
              </span>
            </div>
          </div>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Support &amp; Resistance
            </h3>
            <span className="font-label text-label-sm text-brand-purple">Pivot</span>
          </div>
          <div className="flex flex-col gap-gutter-xs font-mono text-mono-md tabular-nums">
            <div className="flex justify-between">
              <span className="text-light-loss dark:text-dark-loss">R1 / R2:</span>
              <span className="text-light-on-surface dark:text-dark-on-surface">
                {formatINR(pred.r1, 0)} / {formatINR(pred.r2, 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-gain dark:text-dark-gain">S1 / S2:</span>
              <span className="text-light-on-surface dark:text-dark-on-surface">
                {formatINR(pred.s1, 0)} / {formatINR(pred.s2, 0)}
              </span>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
