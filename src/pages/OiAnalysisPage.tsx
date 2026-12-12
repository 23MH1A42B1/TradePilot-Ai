import React, { useState } from 'react';
import {
  CHANGE_IN_OI_ROWS,
  IV_SKEW_POINTS,
  OI_STRIKE_BARS,
  OPTION_GREEKS_ROWS,
  PCR_TREND_POINTS,
} from '../data/derivativesData';

const BAR_POSITIONS = [
  { x: 45, callY: 130, callH: 30, putY: 55, putH: 105 },
  { x: 125, callY: 122, callH: 38, putY: 88, putH: 72 },
  { x: 205, callY: 110, callH: 50, putY: 70, putH: 90 },
  { x: 285, callY: 92, callH: 68, putY: 76, putH: 84 },
  { x: 365, callY: 84, callH: 76, putY: 112, putH: 48 },
];

const PCR_COORDS = [
  { x: 50, y: 130 },
  { x: 115, y: 122 },
  { x: 180, y: 108 },
  { x: 245, y: 96 },
  { x: 310, y: 82 },
  { x: 375, y: 64 },
  { x: 435, y: 52 },
];

const IV_COORDS = [
  { x: 40, y: 42 },
  { x: 120, y: 58 },
  { x: 200, y: 76 },
  { x: 280, y: 86 },
  { x: 360, y: 82 },
  { x: 430, y: 74 },
];

export function OiAnalysisPage() {
  const [hoveredStrikeIdx, setHoveredStrikeIdx] = useState<number | null>(null);
  const [hoveredPcrIdx, setHoveredPcrIdx] = useState<number | null>(null);
  const [hoveredIvIdx, setHoveredIvIdx] = useState<number | null>(null);

  const activeStrike = hoveredStrikeIdx !== null ? OI_STRIKE_BARS[hoveredStrikeIdx] : null;
  const activePcr = hoveredPcrIdx !== null ? PCR_TREND_POINTS[hoveredPcrIdx] : null;
  const activeIv = hoveredIvIdx !== null ? IV_SKEW_POINTS[hoveredIvIdx] : null;

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Call vs Put Open Interest + Intraday PCR Trend */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <article className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Call vs Put Open Interest (NIFTY)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {activeStrike
                  ? `Strike ${activeStrike.strike}: Call ${activeStrike.callOiLakhs}L · Put ${activeStrike.putOiLakhs}L`
                  : 'Strike-wise OI distribution (Lakhs) · Illustrative sample'}
              </p>
            </div>
            <div className="flex items-center gap-gutter-md font-label text-label-sm">
              <span className="flex items-center gap-1 text-light-loss dark:text-dark-loss">
                <span className="w-2.5 h-2.5 rounded-sm bg-light-loss" /> Call OI
              </span>
              <span className="flex items-center gap-1 text-light-gain dark:text-dark-gain">
                <span className="w-2.5 h-2.5 rounded-sm bg-light-gain" /> Put OI
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 460 190"
            className="w-full h-48"
            role="img"
            aria-label="Call vs Put Open Interest bar chart"
          >
            {OI_STRIKE_BARS.map((bar, idx) => {
              const pos = BAR_POSITIONS[idx];
              const isHovered = hoveredStrikeIdx === idx;
              return (
                <g
                  key={bar.strike}
                  onMouseEnter={() => setHoveredStrikeIdx(idx)}
                  onMouseLeave={() => setHoveredStrikeIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={pos.x - 10}
                    y={30}
                    width={55}
                    height={155}
                    rx={4}
                    fill={isHovered ? 'rgba(112, 71, 235, 0.08)' : 'transparent'}
                  />
                  <rect
                    x={pos.x}
                    y={pos.callY}
                    width="16"
                    height={pos.callH}
                    rx="2"
                    fill="#BF0715"
                  />
                  <rect
                    x={pos.x + 19}
                    y={pos.putY}
                    width="16"
                    height={pos.putH}
                    rx="2"
                    fill="#006E2D"
                  />
                  <text
                    x={pos.x + 17}
                    y="178"
                    textAnchor="middle"
                    fill={bar.isAtm ? '#7047EB' : '#64748B'}
                    fontSize="11"
                    fontWeight={bar.isAtm ? '700' : '400'}
                    fontFamily="Source Code Pro, monospace"
                  >
                    {bar.strike}
                  </text>
                </g>
              );
            })}
          </svg>
        </article>

        {/* PCR Trend & Max Pain */}
        <article className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Intraday PCR Trend &amp; Max Pain
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {activePcr
                  ? `${activePcr.time} IST · Put-Call Ratio: ${activePcr.pcr.toFixed(2)} · Max Pain: 24,850`
                  : 'Put-Call Ratio climbed from 1.08 to 1.24 · Max Pain: 24,850'}
              </p>
            </div>
            <span className="font-mono text-title-md text-light-gain dark:text-dark-gain tabular-nums">
              PCR {activePcr ? activePcr.pcr.toFixed(2) : '1.24'}
            </span>
          </div>

          <svg
            viewBox="0 0 460 190"
            className="w-full h-48"
            role="img"
            aria-label="Intraday PCR trend line chart"
          >
            <line
              x1="40"
              y1="40"
              x2="440"
              y2="40"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeDasharray="4 4"
            />
            <line
              x1="40"
              y1="95"
              x2="440"
              y2="95"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeDasharray="4 4"
            />
            <line
              x1="40"
              y1="150"
              x2="440"
              y2="150"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeDasharray="4 4"
            />
            <text x="6" y="44" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
              1.30
            </text>
            <text x="6" y="99" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
              1.15
            </text>
            <text x="6" y="154" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
              1.00
            </text>
            <polyline
              points={PCR_COORDS.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#7047EB"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {PCR_COORDS.map((pt, idx) => {
              const isLast = idx === PCR_COORDS.length - 1;
              const isHovered = hoveredPcrIdx === idx;
              return (
                <g
                  key={PCR_TREND_POINTS[idx].time}
                  onMouseEnter={() => setHoveredPcrIdx(idx)}
                  onMouseLeave={() => setHoveredPcrIdx(null)}
                  className="cursor-pointer"
                >
                  <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                  {(isLast || isHovered) && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="5"
                      fill="#7047EB"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  )}
                </g>
              );
            })}
            <text x="50" y="176" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
              09:30
            </text>
            <text
              x="235"
              y="176"
              fill="#64748B"
              fontSize="11"
              fontFamily="Source Code Pro, monospace"
            >
              12:00
            </text>
            <text
              x="405"
              y="176"
              fill="#64748B"
              fontSize="11"
              fontFamily="Source Code Pro, monospace"
            >
              14:40
            </text>
          </svg>
        </article>
      </section>

      {/* Change in OI, Strike Volume & IV Distribution */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <article className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Change in OI &amp; Strike-Wise Volume
          </h2>
          <div className="flex flex-col gap-gutter-sm font-mono text-mono-sm tabular-nums text-light-on-surface dark:text-dark-on-surface">
            {CHANGE_IN_OI_ROWS.map((row) => {
              const isCe = row.side === 'CE';
              return (
                <div key={row.strike} className="flex items-center justify-between">
                  <span className="w-16">{row.strike}</span>
                  <div className="flex-1 mx-gutter-sm h-3 bg-light-surface-container dark:bg-dark-surface-container rounded overflow-hidden">
                    <div
                      className={`h-full ${isCe ? 'bg-light-loss' : 'bg-light-gain'}`}
                      style={{ width: `${row.widthPct}%` }}
                    />
                  </div>
                  <span
                    className={`w-24 text-right ${
                      isCe
                        ? 'text-light-loss dark:text-dark-loss'
                        : 'text-light-gain dark:text-dark-gain'
                    }`}
                  >
                    {row.changeText}
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        <article className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              IV Distribution &amp; Skew
            </h2>
            {activeIv && (
              <span className="font-mono text-mono-sm text-brand-teal tabular-nums">
                {activeIv.strike}: {activeIv.iv.toFixed(1)}% IV
              </span>
            )}
          </div>
          <svg
            viewBox="0 0 460 150"
            className="w-full h-36"
            role="img"
            aria-label="Implied Volatility skew chart"
          >
            <polyline
              points={IV_COORDS.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#14B8A6"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {IV_COORDS.map((pt, idx) => {
              const isHovered = hoveredIvIdx === idx;
              const isAtm = IV_SKEW_POINTS[idx].isAtm;
              return (
                <g
                  key={IV_SKEW_POINTS[idx].strike}
                  onMouseEnter={() => setHoveredIvIdx(idx)}
                  onMouseLeave={() => setHoveredIvIdx(null)}
                  className="cursor-pointer"
                >
                  <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                  {(isHovered || isAtm) && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? '5' : '4'}
                      fill={isAtm ? '#7047EB' : '#14B8A6'}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}
            <text x="40" y="132" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
              24,600 (14.6%)
            </text>
            <text
              x="195"
              y="132"
              fill="#7047EB"
              fontSize="11"
              fontFamily="Source Code Pro, monospace"
            >
              24,850 (13.1%)
            </text>
            <text
              x="355"
              y="132"
              fill="#64748B"
              fontSize="11"
              fontFamily="Source Code Pro, monospace"
            >
              25,100 (13.4%)
            </text>
          </svg>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            ATM IV at 13.1% (low-volatility regime); slight downside put skew reflects protective
            hedging.
          </p>
        </article>
      </section>

      {/* Option Greeks Table */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm flex flex-col">
        <div className="p-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Option Greeks Matrix (NIFTY 18 Dec Expiry)
          </h2>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Illustrative Greeks
          </span>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-gutter-sm text-left">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Contract
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Delta
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Gamma
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Theta
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Vega
                  </span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    IV
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {OPTION_GREEKS_ROWS.map((row) => (
                <tr
                  key={row.contract}
                  className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
                >
                  <td className="px-gutter-md py-gutter-sm text-left font-title text-title-md">
                    {row.contract}
                  </td>
                  <td className="px-gutter-md py-gutter-sm">{row.delta}</td>
                  <td className="px-gutter-md py-gutter-sm">{row.gamma}</td>
                  <td className="px-gutter-md py-gutter-sm text-light-loss dark:text-dark-loss">
                    {row.theta}
                  </td>
                  <td className="px-gutter-md py-gutter-sm">{row.vega}</td>
                  <td className="px-gutter-md py-gutter-sm">{row.iv}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
