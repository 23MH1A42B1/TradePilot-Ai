import React, { useEffect, useState } from 'react';
import type { Exchange, UserPreferences } from '../types/market';

interface SettingsPageProps {
  preferences: UserPreferences;
  onSavePreferences: (prefs: UserPreferences) => void;
}

export function SettingsPage({ preferences, onSavePreferences }: SettingsPageProps) {
  const [draft, setDraft] = useState<UserPreferences>(preferences);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setDraft(preferences);
  }, [preferences]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePreferences(draft);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-4xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Profile Identity Card */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <span className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shrink-0">
            AM
          </span>
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Aarav Mehta
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              aarav.mehta@tradepilot.in · Pro Research Plan
            </p>
          </div>
        </div>
        <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container whitespace-nowrap">
          NSE &amp; BSE Enabled
        </span>
      </section>

      {/* Preferences Form */}
      <form
        onSubmit={handleSave}
        className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md"
      >
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Trading &amp; AI Preferences
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Default Exchange
            </span>
            <select
              value={draft.defaultExchange}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, defaultExchange: e.target.value as Exchange }))
              }
              className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-brand-purple focus:outline-none cursor-pointer"
            >
              <option value="NSE">NSE (National Stock Exchange)</option>
              <option value="BSE">BSE (Bombay Stock Exchange)</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Minimum AI Confidence Alert
            </span>
            <select
              value={draft.minConfidenceAlert}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  minConfidenceAlert: Number(e.target.value),
                }))
              }
              className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-brand-purple focus:outline-none cursor-pointer"
            >
              <option value={70}>70% and above</option>
              <option value={75}>75% and above</option>
              <option value={80}>80% and above</option>
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
            <div>
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Intraday Price Target Alerts
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Notify when watchlist stocks cross support or resistance levels
              </p>
            </div>
            <input
              type="checkbox"
              checked={draft.intradayPriceAlerts}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, intradayPriceAlerts: e.target.checked }))
              }
              className="rounded border-light-outline text-brand-purple focus:ring-brand-purple accent-brand-purple w-4 h-4 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
            <div>
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                AI News Impact Digests
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Receive pre-market NSE/BSE corporate filing summaries at 08:45 IST
              </p>
            </div>
            <input
              type="checkbox"
              checked={draft.aiNewsDigests}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, aiNewsDigests: e.target.checked }))
              }
              className="rounded border-light-outline text-brand-purple focus:ring-brand-purple accent-brand-purple w-4 h-4 cursor-pointer"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="min-h-5">
            {savedBanner && (
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-gain dark:text-dark-gain"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_circle
                </span>
                Preferences saved ({draft.defaultExchange} default, ≥{draft.minConfidenceAlert}%
                alerts)
              </span>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-brand-purple transition-colors duration-state-change shadow-sm whitespace-nowrap cursor-pointer"
          >
            <span className="font-label text-label-lg">Save Preferences</span>
          </button>
        </div>
      </form>
    </main>
  );
}
