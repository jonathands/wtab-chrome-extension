<script>
import { onMount, onDestroy } from 'svelte';
import { updateWidget } from '../../../lib/stores/widgets.js';
import CurrencySettingsModal from './CurrencySettingsModal.svelte';
import {
  DEFAULT_BASE_CURRENCY,
  DEFAULT_TARGET_CURRENCIES,
  BASE_CURRENCY_OPTIONS,
  getCurrencyInfo
} from './currencyConfig.js';
import { fetchWithTimeout } from '../../../lib/utils/helpers.js';

  export let widget;

  if (!widget.data.title) widget.data.title = 'Exchange Rates';
  if (!widget.data.baseCurrency) widget.data.baseCurrency = DEFAULT_BASE_CURRENCY;
  if (!widget.data.targets) widget.data.targets = DEFAULT_TARGET_CURRENCIES;
  if (!widget.data.refreshMinutes || widget.data.refreshMinutes < 1) widget.data.refreshMinutes = 5;
  if (!widget.data.rates) widget.data.rates = {};
  if (!widget.data.previousRates) widget.data.previousRates = {};
  if (!widget.data.lastUpdated) widget.data.lastUpdated = null;
  if (!widget.data.customCurrencies) widget.data.customCurrencies = [];

  let isLoading = false;
  let error = null;
  let refreshTimer;
  let showSettings = false;
  let isRefreshing = false;

  async function loadRates() {
    isLoading = true;
    isRefreshing = true;
    error = null;

    try {
      const response = await fetchWithTimeout(`https://api.coinbase.com/v2/exchange-rates?currency=${widget.data.baseCurrency}`, {}, 10000);
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const json = await response.json();
      const data = json?.data?.rates || {};

      const filtered = {};
      const targetSet = new Set(widget.data.targets);
      widget.data.customCurrencies.forEach(code => targetSet.add(code));

      targetSet.forEach((symbol) => {
        if (data[symbol]) {
          filtered[symbol] = data[symbol];
        }
      });

      updateWidget(widget.id, {
        data: {
          ...widget.data,
          previousRates: widget.data.rates || {},
          rates: filtered,
          lastUpdated: new Date().toISOString()
        }
      });
    } catch (err) {
      console.error('Failed to load exchange rates', err);
      error = err.message || 'Failed to load rates';
    } finally {
      isLoading = false;
      // Keep animation visible for at least 600ms
      setTimeout(() => {
        isRefreshing = false;
      }, 600);
    }
  }

  function scheduleRefresh() {
    if (refreshTimer) {
      clearInterval(refreshTimer);
      refreshTimer = null;
    }
    const interval = Math.max(1, widget.data.refreshMinutes || 5) * 60_000;
    refreshTimer = setInterval(loadRates, interval);
  }

  onMount(() => {
    loadRates();
    scheduleRefresh();
  });

  onDestroy(() => {
    if (refreshTimer) {
      clearInterval(refreshTimer);
    }
  });

  // Only reschedule when refresh interval changes
  $: if (widget.data.refreshMinutes) {
    scheduleRefresh();
  }

  function formatRate(rate) {
    if (!rate) return '—';
    const numeric = Number(rate);
    if (Number.isNaN(numeric)) return rate;
    if (numeric >= 1) return numeric.toFixed(2);
    return numeric.toPrecision(4);
  }

  function getCurrencyLabel(code) {
    const info = getCurrencyInfo(code);
    if (info?.symbol) return `${info.symbol} ${code}`;
    return code;
  }

  function describeBase(code) {
    const info = getCurrencyInfo(code);
    if (!info) return code;
    return `${info.label} (${info.symbol})`;
  }

  function rateDirection(code) {
    const current = Number(widget.data.rates?.[code]);
    const previous = Number(widget.data.previousRates?.[code]);
    if (!current || !previous || Number.isNaN(current) || Number.isNaN(previous)) return 'same';
    if (Math.abs(current - previous) < Number.EPSILON * 5) return 'same';
    return current > previous ? 'up' : 'down';
  }

  function toggleSettings() {
    showSettings = true;
  }

function handleSettingsSave(event) {
    const { baseCurrency, refreshMinutes, targets, customCurrencies } = event.detail;
    showSettings = false;
    const uniqueTargets = Array.from(new Set((targets && targets.length > 0 ? targets : widget.data.targets)));
    const uniqueCustom = Array.from(new Set(customCurrencies || []));
    const cleanedBase = baseCurrency || DEFAULT_BASE_CURRENCY;
    updateWidget(widget.id, {
      data: {
        ...widget.data,
        baseCurrency: cleanedBase,
        refreshMinutes: Math.max(1, refreshMinutes),
        targets: uniqueTargets,
        customCurrencies: uniqueCustom
      }
    });
    loadRates();
    scheduleRefresh();
}

function handleSettingsCancel() {
  showSettings = false;
}

export function openSettings() {
  showSettings = true;
}

export function refresh() {
  loadRates();
}

  $: lastUpdatedDisplay = widget.data.lastUpdated
    ? new Date(widget.data.lastUpdated).toLocaleTimeString()
    : '—';

  // Combine targets and custom currencies for display
  $: allDisplayCurrencies = [...new Set([...widget.data.targets, ...widget.data.customCurrencies])];
</script>

<div class="currency-widget">

  <div class="header-info">
    <span class="base-chip">{widget.data.baseCurrency}</span>
    <span class="timestamp">
      {#if isRefreshing}
        <svg class="refresh-icon spinning" viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94" />
        </svg>
      {/if}
      Updated {lastUpdatedDisplay}
    </span>
    <span class="source">Coinbase</span>
  </div>


  {#if error}
    <div class="error">{error}</div>
  {/if}

  <div class="rates-grid">
    {#each allDisplayCurrencies as symbol}
      <div class="rate-card">
        <div class="rate-header">
          <span class="rate-code">{symbol}</span>
          <span class={`rate-indicator ${rateDirection(symbol)}`}>
            {#if rateDirection(symbol) === 'up'}
              ▲
            {:else if rateDirection(symbol) === 'down'}
              ▼
            {:else}
              •
            {/if}
          </span>
        </div>
        <div class="rate-value">{formatRate(widget.data.rates[symbol])}</div>
      </div>
    {/each}
  </div>

  {#if showSettings}
    <CurrencySettingsModal
      baseCurrency={widget.data.baseCurrency}
      refreshMinutes={widget.data.refreshMinutes}
      options={[...new Set([...BASE_CURRENCY_OPTIONS, ...widget.data.targets, ...widget.data.customCurrencies])].sort()}
      targets={widget.data.targets}
      customCurrencies={widget.data.customCurrencies}
      on:save={handleSettingsSave}
      on:cancel={handleSettingsCancel}
    />
  {/if}
</div>

<style>
  .currency-widget {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: 100%;
  }

  .header-info {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 11px;
  }

  .base-chip {
    display: inline-flex;
    align-items: center;
    padding: 4px 8px;
    border-radius: 6px;
    background: rgba(0, 0, 0, 0.08);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.5px;
    color: #333;
  }

  .timestamp {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: #777;
  }

  .refresh-icon {
    width: 14px;
    height: 14px;
    color: var(--accent-color);
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .spinning {
    animation: spin 0.6s linear infinite;
  }

  .source {
    font-size: 11px;
    color: #999;
    margin-left: auto;
  }

  .rates-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 14px;
    flex: 1;
    overflow-y: auto;
    padding-right: 4px;
  }

  .rate-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 14px 14px 10px 14px;
    border-radius: 12px;
    background: rgba(0, 0, 0, 0.04);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }

  .rate-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .rate-code {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.4px;
    color: #444;
  }

  .rate-indicator {
    font-size: 12px;
    font-weight: 700;
  }

  .rate-indicator.up {
    color: #1fa37a;
  }

  .rate-indicator.down {
    color: #e53935;
  }

  .rate-indicator.same {
    color: #999;
  }

  .rate-value {
    font-size: 22px;
    font-weight: 600;
    color: #222;
  }

  .error {
    padding: 10px 12px;
    border-radius: 8px;
    background: #ffe8e8;
    color: #d22;
    font-size: 12px;
  }

  :global(body[data-theme="dark"]) .base-chip {
    background: rgba(255, 255, 255, 0.12);
    color: #eee;
  }

  :global(body[data-theme="dark"]) .timestamp {
    color: #999;
  }

  :global(body[data-theme="dark"]) .source {
    color: #777;
  }

  :global(body[data-theme="dark"]) .rate-card {
    background: rgba(255, 255, 255, 0.05);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .rate-code,
  :global(body[data-theme="dark"]) .rate-value {
    color: #f2f2f2;
  }

  :global(body[data-theme="dark"]) .rate-indicator.same {
    color: #bbb;
  }

  :global(body[data-theme="glass"]) .base-chip {
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .timestamp {
    color: rgba(255, 255, 255, 0.75);
  }

  :global(body[data-theme="glass"]) .source {
    color: rgba(255, 255, 255, 0.65);
  }

  :global(body[data-theme="glass"]) .rate-card {
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"]) .rate-value {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .rate-code {
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .rate-indicator.same {
    color: rgba(255, 255, 255, 0.7);
  }

  :global(body[data-theme="glass"]) .error {
    background: rgba(255, 80, 80, 0.25);
    color: #ffdada;
  }
</style>
