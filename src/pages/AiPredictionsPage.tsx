import React, { useMemo, useState } from 'react';
import { ALL_STOCKS, formatINR, getExchangePrice, STOCKS_MAP } from '../data/marketData';
import type {
  Exchange,
  PageId,
  PredictionHistoryRecord,
  SignalDirection,
  StockPrediction,
} from '../types/market';

interface AiPredictionsPageProps {
  exchange: Exchange;
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  onNavigate: (page: PageId, symbol?: string) => void;
  onRecordPrediction: (record: PredictionHistoryRecord) => void;
}

interface LivePredictionOverride {
  direction: SignalDirection;
  biasLabel: string;
  rangeLow: number;
  rangeHigh: number;
  expectedMove: string;
  confidence: number;
  convictionLabel: string;
  rationale: string;
  updatedAt: string;
}

export function AiPredictionsPage({
  exchange,
  selectedSymbol,
  onSelectSymbol,
  onNavigate,
  onRecordPrediction,
}: AiPredictionsPageProps) {
  const stock = STOCKS_MAP[selectedSymbol] ?? STOCKS_MAP.RELIANCE;
  const price = getExchangePrice(stock, exchange);

  const [overrides, setOverrides] = useState<Record<string, LivePredictionOverride>>({});
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const liveOverride = overrides[stock.symbol];
  const pred: StockPrediction = useMemo(() => {
    if (!liveOverride) return stock.prediction;
    const mid = (liveOverride.rangeLow + liveOverride.rangeHigh) / 2;
    return {
      ...stock.prediction,
      direction: liveOverride.direction,
      biasLabel: liveOverride.biasLabel,
      rangeLow: liveOverride.rangeLow,
      rangeHigh: liveOverride.rangeHigh,
      expectedMove: liveOverride.expectedMove,
      confidence: liveOverride.confidence,
      convictionLabel: liveOverride.convictionLabel,
      rationale: liveOverride.rationale,
      forecastUpper: liveOverride.rangeHigh,
      forecastLower: liveOverride.rangeLow,
      forecastMedian: [
        { time: '14:40', price },
        { time: '15:00', price: Number((price + (mid - price) * 0.35).toFixed(2)) },
        { time: '15:15', price: Number((price + (mid - price) * 0.7).toFixed(2)) },
        { time: '15:30', price: Number(mid.toFixed(2)) },
      ],
    };
  }, [liveOverride, price, stock.prediction]);

  const handleRunLiveForecast = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: stock.symbol,
          companyName: stock.name,
          exchange,
          price,
          changePct: stock.changePct,
          rsi: stock.prediction.rsi,
          macd: stock.prediction.macd,
          ema20: stock.prediction.ema20,
          sma50: stock.prediction.sma50,
          s1: stock.prediction.s1,
          r1: stock.prediction.r1,
          sector: stock.sector,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate live AI forecast.');
      }
      const p = data.prediction;
      const validDir: SignalDirection =
        p.direction === 'Bearish' || p.direction === 'Neutral' ? p.direction : 'Bullish';
      const rangeLow = Number(p.rangeLow) || stock.prediction.rangeLow;
      const rangeHigh = Number(p.rangeHigh) || stock.prediction.rangeHigh;
      const conf = Math.min(95, Math.max(50, Math.round(Number(p.confidence) || 75)));
      const nowLabel = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());

      setOverrides((prev) => ({
        ...prev,
        [stock.symbol]: {
          direction: validDir,
          biasLabel: String(p.biasLabel || `${validDir} Bias`),
          rangeLow: Math.min(rangeLow, rangeHigh),
          rangeHigh: Math.max(rangeLow, rangeHigh),
          expectedMove: String(p.expectedMoveText || stock.prediction.expectedMove),
          confidence: conf,
          convictionLabel: String(p.convictionLabel || 'AI Recalibrated'),
          rationale: String(p.rationale || stock.prediction.rationale),
          updatedAt: `${nowLabel} IST`,
        },
      }));

      const todayDate = new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date());

      onRecordPrediction({
        id: `ph-live-${Date.now()}`,
        symbol: stock.symbol,
        date: todayDate,
        direction: validDir,
        confidence: conf,
        rangeText: `${formatINR(Math.min(rangeLow, rangeHigh), 0)} – ${formatINR(
          Math.max(rangeLow, rangeHigh),
          0
        )}`,
        actualClose: `${formatINR(price)} (Live)`,
        outcome: 'Live Session',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI forecast service.');
    } finally {
      setLoading(false);
    }
  };

  // Compute dynamic SVG coordinates for the Forecast Cone chart
  const chartData = useMemo(() => {
    const actual = pred.intradayTicks;
    const forecast = pred.forecastMedian;
    const allPrices = [
      ...actual.map((t) => t.price),
      ...forecast.map((t) => t.price),
      pred.forecastUpper,
      pred.forecastLower,
    ];
    const minP = Math.min(...allPrices);
    const maxP = Math.max(...allPrices);
    const pad = Math.max((maxP - minP) * 0.16, price * 0.004);
    const yMin = minP - pad;
    const yMax = maxP + pad;

    const toY = (val: number) => {
      const ratio = (val - yMin) / (yMax - yMin || 1);
      return Number((195 - ratio * 165).toFixed(1));
    };

    const actualPts = actual.map((pt, idx) => ({
      ...pt,
      x: Number((58 + (idx * (480 - 58)) / (actual.length - 1)).toFixed(1)),
      y: toY(pt.price),
    }));

    const forecastPts = forecast.map((pt, idx) => ({
      ...pt,
      x: Number((480 + (idx * (700 - 480)) / (forecast.length - 1)).toFixed(1)),
      y: toY(pt.price),
    }));

    const yTicks = [0, 1, 2, 3].map((i) => {
      const val = yMax - (i * (yMax - yMin)) / 3;
      return {
        y: 30 + i * 55,
        label: formatINR(val, val >= 1000 ? 0 : 1),
      };
    });

    const upperY = toY(pred.forecastUpper);
    const lowerY = toY(pred.forecastLower);
    const nowY = actualPts[actualPts.length - 1].y;

    return {
      actualPts,
      forecastPts,
      yTicks,
      nowY,
      conePoints: `480,${nowY} 700,${upperY} 700,${lowerY}`,
      actualPolyline: actualPts.map((p) => `${p.x},${p.y}`).join(' '),
      forecastPolyline: forecastPts.map((p) => `${p.x},${p.y}`).join(' '),
    };
  }, [pred, price]);

  const directionColor =
    pred.direction === 'Bullish'
      ? 'text-light-gain dark:text-dark-gain'
      : pred.direction === 'Bearish'
        ? 'text-light-loss dark:text-dark-loss'
        : 'text-light-secondary dark:text-dark-secondary';

  const directionBadge =
    pred.direction === 'Bullish'
      ? 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container'
      : pred.direction === 'Bearish'
        ? 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container'
        : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';

  const isChangeGain = stock.changePct >= 0;

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Prominent Regulatory & Estimation Disclaimer */}
      <div
        role="note"
        className="p-gutter-md rounded-md bg-light-warning-container dark:bg-dark-warning-container border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-gutter-sm"
      >
        <span
          className="material-symbols-outlined text-title-lg text-light-on-warning-container dark:text-dark-on-warning-container shrink-0 mt-0.5"
          aria-hidden="true"
        >
          info
        </span>
        <p className="font-body text-body-md text-light-on-warning-container dark:text-dark-on-warning-container">
          <strong>Disclaimer:</strong> AI predictions are statistical estimates generated from
          historical market patterns and technical indicators—not guaranteed outcomes or financial
          advice. TradePilot AI does not execute automatic trades; you make all investment
          decisions.
        </p>
      </div>

      {/* Stock Selector & Exchange Control Bar */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <label
            htmlFor="stock-select"
            className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Select Stock:
          </label>
          <select
            id="stock-select"
            value={stock.symbol}
            onChange={(e) => {
              onSelectSymbol(e.target.value);
              setErrorMsg(null);
            }}
            className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-title text-title-md px-gutter-md py-gutter-xs focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple cursor-pointer"
          >
            {ALL_STOCKS.map((s) => (
              <option key={s.symbol} value={s.symbol}>
                {s.symbol} — {s.name}
              </option>
            ))}
          </select>
          <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {exchange}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Horizon:
            </span>
            <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container whitespace-nowrap">
              Intraday (Today)
            </span>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={handleRunLiveForecast}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-brand-purple disabled:opacity-60 transition-colors duration-state-change shadow-sm whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {loading ? 'progress_activity' : 'auto_awesome'}
            </span>
            <span className="font-label text-label-md">
              {loading ? 'Running Model...' : 'Refresh AI Forecast'}
            </span>
          </button>
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="p-gutter-md rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm"
        >
          <span className="font-body text-body-md">{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="font-label text-label-sm underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Prediction Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Current Price
          </span>
          <p className="font-headline text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {formatINR(price)}
          </p>
          <span
            className={`font-label text-label-md tabular-nums ${
              isChangeGain
                ? 'text-light-gain dark:text-dark-gain'
                : 'text-light-loss dark:text-dark-loss'
            }`}
          >
            {isChangeGain ? '+' : ''}
            {stock.changePct.toFixed(2)}% today
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            AI Intraday Prediction
          </span>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className={`font-headline text-display-lg-mobile ${directionColor}`}>
              {pred.direction}
            </span>
            <span
              className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${directionBadge}`}
            >
              {pred.biasLabel}
            </span>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {pred.expectedMove}
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Predicted Price Range
          </span>
          <p className="font-mono text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {formatINR(pred.rangeLow, 0)} – {formatINR(pred.rangeHigh, 0)}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {liveOverride ? `Live AI run · ${liveOverride.updatedAt}` : 'Illustrative 1-sigma ML band'}
          </span>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Model Confidence Score
          </span>
          <div className="flex items-center justify-between gap-2">
            <p className="font-headline text-display-lg-mobile text-brand-purple tabular-nums">
              {pred.confidence}%
            </p>
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary whitespace-nowrap">
              {pred.convictionLabel}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
            <div
              className="h-full bg-brand-purple rounded-full transition-all duration-300"
              style={{ width: `${pred.confidence}%` }}
            />
          </div>
        </article>
      </section>

      {/* Trajectory Chart + Support/Resistance & Technicals */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Predicted Trajectory Chart */}
        <article className="lg:col-span-8 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Intraday Price &amp; AI Forecast Cone
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Actual session ticks (09:15–14:40 IST) vs. ML projected close range
              </p>
            </div>
            <div className="flex items-center gap-gutter-md font-label text-label-sm">
              <span className="flex items-center gap-gutter-xs text-light-on-surface dark:text-dark-on-surface">
                <span className="w-3 h-0.5 bg-brand-teal inline-block" /> Actual
              </span>
              <span className="flex items-center gap-gutter-xs text-brand-purple">
                <span className="w-3 h-0.5 bg-brand-purple inline-block" /> AI Forecast
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 720 260"
              className="w-full h-64 min-w-[520px]"
              role="img"
              aria-label={`Intraday price and AI forecast cone chart for ${stock.symbol}`}
              onMouseLeave={() => setHoverIdx(null)}
            >
              {/* Grid lines */}
              {chartData.yTicks.map((tick) => (
                <g key={tick.y}>
                  <line
                    x1="58"
                    y1={tick.y}
                    x2="700"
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

              {/* Forecast confidence cone */}
              <polygon points={chartData.conePoints} fill="#7047EB" fillOpacity="0.14" />

              {/* Actual historical path */}
              <polyline
                points={chartData.actualPolyline}
                fill="none"
                stroke="#14B8A6"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* AI Forecast median line */}
              <polyline
                points={chartData.forecastPolyline}
                fill="none"
                stroke="#7047EB"
                strokeWidth="2.5"
                strokeDasharray="6 4"
                strokeLinecap="round"
              />

              {/* Interactive actual points */}
              {chartData.actualPts.map((pt, i) => (
                <g key={pt.time} onMouseEnter={() => setHoverIdx(i)} className="cursor-pointer">
                  <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                  {hoverIdx === i && (
                    <>
                      <line
                        x1={pt.x}
                        y1="25"
                        x2={pt.x}
                        y2="205"
                        stroke="#7047EB"
                        strokeOpacity="0.4"
                        strokeDasharray="2 2"
                      />
                      <circle cx={pt.x} cy={pt.y} r="4.5" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2" />
                    </>
                  )}
                </g>
              ))}

              {/* Current node */}
              <circle cx="480" cy={chartData.nowY} r="5" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2" />

              {/* Hover readout label */}
              {hoverIdx !== null && chartData.actualPts[hoverIdx] && (
                <g>
                  <rect
                    x={Math.min(chartData.actualPts[hoverIdx].x - 52, 580)}
                    y="6"
                    width="116"
                    height="20"
                    rx="4"
                    fill="#101828"
                  />
                  <text
                    x={Math.min(chartData.actualPts[hoverIdx].x + 6, 638)}
                    y="19"
                    textAnchor="middle"
                    fill="#F1F5F9"
                    fontSize="10"
                    fontFamily="Source Code Pro, monospace"
                  >
                    {chartData.actualPts[hoverIdx].time} ·{' '}
                    {formatINR(chartData.actualPts[hoverIdx].price, 1)}
                  </text>
                </g>
              )}

              {/* X-axis labels */}
              <text x="58" y="232" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
                09:15
              </text>
              <text x="235" y="232" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
                11:30
              </text>
              <text x="455" y="232" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
                14:40 (Now)
              </text>
              <text x="660" y="232" fill="#7047EB" fontSize="11" fontFamily="Source Code Pro, monospace">
                15:30
              </text>
            </svg>
          </div>

          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <strong>Model Rationale:</strong> {pred.rationale}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('ai-assistant', stock.symbol)}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap cursor-pointer"
            >
              Ask AI Assistant →
            </button>
          </div>
        </article>

        {/* Support/Resistance & Technical Indicators */}
        <article className="lg:col-span-4 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-sm">
              Key Levels &amp; Technicals
            </h2>
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Resistance 2 (R2)
                </span>
                <span className="font-mono text-mono-md text-light-loss dark:text-dark-loss tabular-nums">
                  {formatINR(pred.r2)}
                </span>
              </div>
              <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Resistance 1 (R1)
                </span>
                <span className="font-mono text-mono-md text-light-loss dark:text-dark-loss tabular-nums">
                  {formatINR(pred.r1)}
                </span>
              </div>
              <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Support 1 (S1)
                </span>
                <span className="font-mono text-mono-md text-light-gain dark:text-dark-gain tabular-nums">
                  {formatINR(pred.s1)}
                </span>
              </div>
              <div className="flex items-center justify-between py-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Support 2 (S2)
                </span>
                <span className="font-mono text-mono-md text-light-gain dark:text-dark-gain tabular-nums">
                  {formatINR(pred.s2)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Indicator Signals
            </h3>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                RSI (14)
              </span>
              <span
                className={`font-mono text-mono-md tabular-nums ${
                  pred.rsi >= 55
                    ? 'text-light-gain dark:text-dark-gain'
                    : pred.rsi <= 45
                      ? 'text-light-loss dark:text-dark-loss'
                      : 'text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {pred.rsi.toFixed(1)} · {pred.rsiLabel}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                MACD (12, 26)
              </span>
              <span
                className={`font-mono text-mono-md tabular-nums ${
                  pred.macd >= 0
                    ? 'text-light-gain dark:text-dark-gain'
                    : 'text-light-loss dark:text-dark-loss'
                }`}
              >
                {pred.macd >= 0 ? '+' : ''}
                {pred.macd.toFixed(2)} · {pred.macdLabel}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                EMA 20 / 50
              </span>
              <span
                className={`font-mono text-mono-md ${
                  pred.maLabel === 'Above Both'
                    ? 'text-light-gain dark:text-dark-gain'
                    : pred.maLabel === 'Below Both'
                      ? 'text-light-loss dark:text-dark-loss'
                      : 'text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {pred.maLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('stock-analysis', stock.symbol)}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change cursor-pointer"
          >
            <span className="font-label text-label-lg">Open Technical Chart</span>
          </button>
        </article>
      </section>
    </main>
  );
}
