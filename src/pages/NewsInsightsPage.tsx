import React, { useMemo, useState } from 'react';
import { NEWS_ARTICLES, STOCKS_MAP } from '../data/marketData';
import type { Exchange, PageId, SignalDirection } from '../types/market';

interface NewsInsightsPageProps {
  exchange: Exchange;
  onNavigate: (page: PageId, symbol?: string) => void;
  onAskAiAboutNews: (headline: string) => void;
}

export function NewsInsightsPage({
  exchange,
  onNavigate,
  onAskAiAboutNews,
}: NewsInsightsPageProps) {
  const [impactFilter, setImpactFilter] = useState<'ALL' | SignalDirection>('ALL');

  const filteredNews = useMemo(() => {
    if (impactFilter === 'ALL') return NEWS_ARTICLES;
    return NEWS_ARTICLES.filter((n) => n.impactType === impactFilter);
  }, [impactFilter]);

  const getImpactBadgeClass = (type: SignalDirection) => {
    if (type === 'Bullish') {
      return 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container';
    }
    if (type === 'Bearish') {
      return 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container';
    }
    return 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* AI News Sentiment Banner */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-10 h-10 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              auto_awesome
            </span>
          </span>
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              AI News Sentiment Pulse
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Aggregated across 140+ {exchange} corporate filings, RBI updates, and brokerage notes
              today
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div
            role="group"
            aria-label="Filter news by sentiment"
            className="inline-flex rounded bg-light-surface-container dark:bg-dark-surface-container p-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-xs"
          >
            {(['ALL', 'Bullish', 'Bearish', 'Neutral'] as const).map((opt) => {
              const active = impactFilter === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setImpactFilter(opt)}
                  className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {opt === 'ALL' ? 'All' : opt}
                </button>
              );
            })}
          </div>
          <span className="font-label text-label-md px-gutter-md py-gutter-xs rounded-full bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container whitespace-nowrap">
            Net Positive (64%)
          </span>
        </div>
      </section>

      {/* News & Insights Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
        {filteredNews.map((article) => (
          <article
            key={article.id}
            className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-brand-purple">
                  {article.category}
                </span>
                <span
                  className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap ${getImpactBadgeClass(
                    article.impactType
                  )}`}
                >
                  {article.impact}
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {article.headline}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <strong>AI Summary:</strong> {article.aiSummary}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <div className="flex flex-wrap items-center gap-1">
                <span>Affected:</span>
                {article.affected.map((ticker, i) => {
                  const isKnownStock = Boolean(STOCKS_MAP[ticker]);
                  return (
                    <React.Fragment key={ticker}>
                      <button
                        type="button"
                        onClick={() =>
                          isKnownStock
                            ? onNavigate('stock-analysis', ticker)
                            : onNavigate('market-overview')
                        }
                        className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                      >
                        {ticker}
                      </button>
                      {i < article.affected.length - 1 && <span>,</span>}
                    </React.Fragment>
                  );
                })}
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => onAskAiAboutNews(article.headline)}
                  className="font-label text-label-sm text-brand-purple hover:underline cursor-pointer whitespace-nowrap"
                >
                  Ask AI →
                </button>
                <span>{article.timeAgo}</span>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
