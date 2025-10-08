<script>
  import { onMount, onDestroy } from 'svelte';
  import { updateWidget } from '../../../lib/stores/widgets.js';

  export let widget;

  const DEFAULT_TARGETS = ['EUR', 'GBP', 'JPY', 'CAD', 'BTC', 'ETH'];
  const BASE_OPTIONS = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'BTC'];

  if (!widget.data.title) widget.data.title = 'Exchange Rates';
  if (!widget.data.baseCurrency) widget.data.baseCurrency = 'USD';
  if (!widget.data.targets) widget.data.targets = DEFAULT_TARGETS;
  if (!widget.data.refreshMinutes || widget.data.refreshMinutes < 1) widget.data.refreshMinutes = 5;
  if (!widget.data.rates) widget.data.rates = {};
  if (!widget.data.lastUpdated) widget.data.lastUpdated = null;

  let isLoading = false;
  let error = null;
  let refreshTimer;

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

  function updateBaseCurrency(event) {
    const base = event.target.value;
    updateWidget(widget.id, {
      data: { ...widget.data, baseCurrency: base }
    });
    loadRates();
  }

  function updateRefreshMinutes(event) {
    const minutes = Math.max(1, parseInt(event.target.value, 10) || 1);
    updateWidget(widget.id, {
      data: { ...widget.data, refreshMinutes: minutes }
    });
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

  $: lastUpdatedDisplay = widget.data.lastUpdated
    ? new Date(widget.data.lastUpdated).toLocaleTimeString()
    : '—';
</script>

<div class="currency-widget">
  <div class="widget-controls">
    <label>
      Base
      <select bind:value={widget.data.baseCurrency} on:change={updateBaseCurrency}>
        {#each BASE_OPTIONS as option}
          <option value={option}>{option}</option>
        {/each}
      </select>
    </label>

    <label>
      Refresh (min)
      <input
        type="number"
        min="1"
        max="120"
        value={widget.data.refreshMinutes}
        on:change={updateRefreshMinutes}
      />
    </label>

    <button class="refresh-btn" on:click={loadRates} disabled={isLoading}>
      {#if isLoading}
        Loading…
      {:else}
        Refresh
      {/if}
    </button>
  </div>

  {#if error}
    <div class="error">{error}</div>
  {/if}

  <div class="rates-grid">
    {#each widget.data.targets as symbol}
      <div class="rate-card">
        <div class="rate-symbol">{symbol}</div>
        <div class="rate-value">{formatRate(widget.data.rates[symbol])}</div>
      </div>
    {/each}
  </div>

  <div class="footer">
    <span>Last update: {lastUpdatedDisplay}</span>
    <span>Source: Coinbase</span>
  </div>
</div>

<style>
  .currency-widget {
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: 100%;
  }

  .widget-controls {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 12px;
    align-items: end;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #555;
  }

  select,
  input[type="number"] {
    width: 100%;
    padding: 8px;
    border-radius: 6px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    font-size: 13px;
    background: rgba(255, 255, 255, 0.85);
  }

  .refresh-btn {
    padding: 10px 14px;
    border-radius: 8px;
    border: none;
    background: var(--accent-color);
    color: white;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s, opacity 0.2s;
  }

  .refresh-btn:hover:enabled {
    transform: translateY(-1px);
    opacity: 0.9;
  }

  .refresh-btn:disabled {
    opacity: 0.6;
    cursor: default;
  }

  .rates-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
    gap: 12px;
    flex: 1;
    overflow-y: auto;
    padding-right: 4px;
  }

  .rate-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 12px;
    border-radius: 10px;
    background: rgba(0, 0, 0, 0.04);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }

  .rate-symbol {
    font-size: 12px;
    font-weight: 600;
    color: #666;
    letter-spacing: 0.4px;
    text-transform: uppercase;
  }

  .rate-value {
    font-size: 18px;
    font-weight: 600;
    color: #222;
  }

  .footer {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: #777;
  }

  .error {
    padding: 10px 12px;
    border-radius: 8px;
    background: #ffe8e8;
    color: #d22;
    font-size: 12px;
  }

  :global(body[data-theme="dark"]) label {
    color: #ccc;
  }

  :global(body[data-theme="dark"]) select,
  :global(body[data-theme="dark"]) input[type="number"] {
    background: rgba(40, 40, 40, 0.9);
    border-color: rgba(255, 255, 255, 0.15);
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .rate-card {
    background: rgba(255, 255, 255, 0.05);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .rate-value {
    color: #f5f5f5;
  }

  :global(body[data-theme="dark"]) .footer {
    color: #999;
  }

  :global(body[data-theme="glass"]) select,
  :global(body[data-theme="glass"]) input[type="number"] {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.3);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .rate-card {
    background: rgba(255, 255, 255, 0.18);
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .rate-symbol {
    color: rgba(255, 255, 255, 0.75);
  }

  :global(body[data-theme="glass"]) .rate-value {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .footer {
    color: rgba(255, 255, 255, 0.75);
  }
</style>
