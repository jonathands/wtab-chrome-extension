<script>
import { onMount, onDestroy } from 'svelte';
import { updateWidget } from '../../../lib/stores/widgets.js';
import CurrencySettingsModal from './CurrencySettingsModal.svelte';

  export let widget;

  const DEFAULT_TARGETS = ['EUR', 'GBP', 'JPY', 'CAD', 'BTC', 'ETH'];
  const BASE_OPTIONS = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'BTC'];
  const CURRENCY_INFO = {
    USD: { symbol: '$', label: 'US Dollar' },
    EUR: { symbol: '€', label: 'Euro' },
    GBP: { symbol: '£', label: 'British Pound' },
    JPY: { symbol: '¥', label: 'Japanese Yen' },
    CAD: { symbol: 'C$', label: 'Canadian Dollar' },
    AUD: { symbol: 'A$', label: 'Australian Dollar' },
    BTC: { symbol: '₿', label: 'Bitcoin' },
    ETH: { symbol: 'Ξ', label: 'Ethereum' }
  };

  if (!widget.data.title) widget.data.title = 'Exchange Rates';
  if (!widget.data.baseCurrency) widget.data.baseCurrency = 'USD';
  if (!widget.data.targets) widget.data.targets = DEFAULT_TARGETS;
  if (!widget.data.refreshMinutes || widget.data.refreshMinutes < 1) widget.data.refreshMinutes = 5;
  if (!widget.data.rates) widget.data.rates = {};
  if (!widget.data.previousRates) widget.data.previousRates = {};
  if (!widget.data.lastUpdated) widget.data.lastUpdated = null;

  let isLoading = false;
  let error = null;
  let refreshTimer;
  let showSettings = false;

  async function loadRates() {
    isLoading = true;
    error = null;

    try {
      const response = await fetch(`https://api.coinbase.com/v2/exchange-rates?currency=${widget.data.baseCurrency}`);
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const json = await response.json();
      const data = json?.data?.rates || {};

      const filtered = {};
      widget.data.targets.forEach((symbol) => {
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

  $: scheduleRefresh();

  function formatRate(rate) {
    if (!rate) return '—';
    const numeric = Number(rate);
    if (Number.isNaN(numeric)) return rate;
    if (numeric >= 1) return numeric.toFixed(2);
    return numeric.toPrecision(4);
  }

  function getCurrencyLabel(code) {
    const info = CURRENCY_INFO[code] || {};
    return info.symbol ? `${info.symbol} ${code}` : code;
  }

  function describeBase(code) {
    const info = CURRENCY_INFO[code];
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
    const { baseCurrency, refreshMinutes, targets } = event.detail;
    showSettings = false;
    updateWidget(widget.id, {
      data: {
        ...widget.data,
        baseCurrency,
        refreshMinutes: Math.max(1, refreshMinutes),
        targets: targets && targets.length > 0 ? targets : widget.data.targets
      }
    });
    loadRates();
    scheduleRefresh();
  }

  function handleSettingsCancel() {
    showSettings = false;
  }

  $: lastUpdatedDisplay = widget.data.lastUpdated
    ? new Date(widget.data.lastUpdated).toLocaleTimeString()
    : '—';
</script>

<div class="currency-widget">
  <div class="header-row">
    <div class="base-info">
      <span class="base-chip">Base: {describeBase(widget.data.baseCurrency)}</span>
      <span class="timestamp">Last update {lastUpdatedDisplay}</span>
    </div>
    <div class="icon-buttons">
      <button class="icon-btn" title="Refresh now" on:click={loadRates} disabled={isLoading}>
        <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94" />
        </svg>
      </button>
      <button class="icon-btn" title="Settings" on:click={toggleSettings}>
        <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 3a1.5 1.5 0 00-1.473 1.224l-.153.917a1.5 1.5 0 01-1.046 1.18l-.862.258a1.5 1.5 0 00-.948 1.948L5.7 9.9a1.5 1.5 0 010 1.2l-.432 1.073a1.5 1.5 0 00.948 1.948l.862.258a1.5 1.5 0 011.046 1.18l.153.917A1.5 1.5 0 009.75 21h4.5a1.5 1.5 0 001.473-1.224l.153-.917a1.5 1.5 0 011.046-1.18l.862-.258a1.5 1.5 0 00.948-1.948L18.3 11.1a1.5 1.5 0 010-1.2l.432-1.073a1.5 1.5 0 00-.948-1.948l-.862-.258a1.5 1.5 0 01-1.046-1.18l-.153-.917A1.5 1.5 0 0014.25 3h-4.5z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
    </div>
  </div>

  {#if error}
    <div class="error">{error}</div>
  {/if}

  <div class="rates-grid">
    {#each widget.data.targets as symbol}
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
        <div class="rate-symbol">{getCurrencyLabel(symbol)}</div>
        <div class="rate-value">{formatRate(widget.data.rates[symbol])}</div>
      </div>
    {/each}
  </div>

  {#if showSettings}
    <CurrencySettingsModal
      baseCurrency={widget.data.baseCurrency}
      refreshMinutes={widget.data.refreshMinutes}
      options={BASE_OPTIONS}
      targets={widget.data.targets}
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

  .header-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: flex-start;
  }

  .base-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .base-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: 18px;
    background: rgba(0, 0, 0, 0.06);
    font-size: 12px;
    font-weight: 600;
    color: #333;
  }

  .timestamp {
    font-size: 11px;
    color: #777;
  }

  .icon-buttons {
    display: flex;
    gap: 6px;
  }

  .icon-btn {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: none;
    background: rgba(0, 0, 0, 0.08);
    color: #333;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.2s, opacity 0.2s;
  }

  .icon-btn:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .icon-btn svg {
    width: 18px;
    height: 18px;
  }

  .icon-btn:hover:not(:disabled) {
    transform: translateY(-1px);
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
    padding: 14px;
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

  .rate-symbol {
    font-size: 12px;
    color: #666;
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
    background: rgba(255, 255, 255, 0.08);
    color: #eee;
  }

  :global(body[data-theme="dark"]) .timestamp {
    color: #999;
  }

  :global(body[data-theme="dark"]) .icon-btn {
    background: rgba(255, 255, 255, 0.12);
    color: #ddd;
  }

  :global(body[data-theme="dark"]) .rate-card {
    background: rgba(255, 255, 255, 0.05);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .rate-code,
  :global(body[data-theme="dark"]) .rate-symbol,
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

  :global(body[data-theme="glass"]) .icon-btn {
    background: rgba(255, 255, 255, 0.25);
    color: rgba(255, 255, 255, 0.9);
  }

  :global(body[data-theme="glass"]) .rate-card {
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"]) .rate-symbol,
  :global(body[data-theme="glass"]) .rate-value {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .rate-indicator.same {
    color: rgba(255, 255, 255, 0.7);
  }

  :global(body[data-theme="glass"]) .error {
    background: rgba(255, 80, 80, 0.25);
    color: #ffdada;
  }
</style>
