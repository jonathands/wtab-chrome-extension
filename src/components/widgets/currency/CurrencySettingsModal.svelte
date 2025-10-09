<script>
  import { createEventDispatcher } from 'svelte';
  import { DEFAULT_BASE_CURRENCY } from './currencyConfig.js';

  export let baseCurrency = 'USD';
  export let refreshMinutes = 5;
  export let options = [];
  export let targets = [];
  export let customCurrencies = [];

  const dispatch = createEventDispatcher();

  let localBase = baseCurrency;
  let localRefresh = refreshMinutes;
  let localTargets = [...new Set([...targets, ...customCurrencies])];
  let localCustom = [...customCurrencies];
  let search = '';
  let newCurrencyCode = '';

  $: allOptions = Array.from(new Set([...options, ...localCustom])).sort();
  $: filteredOptions = allOptions.filter((option) =>
    option.toLowerCase().includes(search.toLowerCase())
  );

  function toggleTarget(code) {
    if (localTargets.includes(code)) {
      localTargets = localTargets.filter((item) => item !== code);
    } else {
      localTargets = [...localTargets, code];
    }
  }

  function formatCode(code) {
    return code.trim().toUpperCase();
  }

  function handleAddCurrency() {
    const code = formatCode(newCurrencyCode);
    if (!code) return;
    if (!/^[A-Z0-9]{2,8}$/.test(code)) return;
    if (!localCustom.includes(code)) {
      localCustom = [...localCustom, code];
    }
    if (!localTargets.includes(code)) {
      localTargets = [...localTargets, code];
    }
    newCurrencyCode = '';
  }

  function removeCustom(code) {
    localCustom = localCustom.filter(item => item !== code);
    localTargets = localTargets.filter(item => item !== code);
    if (localBase === code) {
      localBase = DEFAULT_BASE_CURRENCY;
    }
  }

  function handleSave() {
    dispatch('save', {
      baseCurrency: localBase,
      refreshMinutes: Math.max(1, parseInt(localRefresh, 10) || 1),
      targets: localTargets,
      customCurrencies: localCustom
    });
  }

  function handleCancel() {
    dispatch('cancel');
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      handleCancel();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleSave();
  }
</script>

<div
  class="currency-settings-backdrop"
  role="presentation"
  on:click={handleBackdropClick}
>
  <form
    class="currency-settings"
    role="dialog"
    aria-modal="true"
    aria-label="Exchange settings"
    on:submit={handleSubmit}
  >
    <header>
      <h3>Exchange Settings</h3>
      <button type="button" class="close" on:click={handleCancel} aria-label="Close">×</button>
    </header>

    <section>
      <label>
        Base currency
        <select bind:value={localBase}>
          {#each allOptions as option}
            <option value={option}>{option}</option>
          {/each}
        </select>
      </label>

      <label>
        Refresh interval (minutes)
        <input type="number" min="1" max="120" bind:value={localRefresh} />
      </label>

      <div class="targets">
        <div class="targets-header">
          <span>Displayed currencies</span>
          <input
            type="text"
            placeholder="Search currencies"
            bind:value={search}
          />
        </div>

        <div class="custom-add">
          <input
            type="text"
            placeholder="Add custom currency code (e.g., TRY, ZAR)"
            bind:value={newCurrencyCode}
            on:keydown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCurrency();
              }
            }}
          />
          <button type="button" class="chip-button" on:click={handleAddCurrency}>Add</button>
        </div>
        <p class="hint custom-hint">Enter any currency code supported by Coinbase (2-8 uppercase characters). Press Enter or click Add.</p>

        <div class="targets-grid">
          {#each filteredOptions as option}
            <label class:active={localTargets.includes(option)}>
              <input
                type="checkbox"
                value={option}
                checked={localTargets.includes(option)}
                on:change={() => toggleTarget(option)}
              />
              {option}
            </label>
          {/each}
        </div>
        <p class="hint">Select the currencies you’d like to track. Unselected entries are hidden.</p>

        {#if localCustom.length > 0}
          <div class="custom-list">
            <span class="custom-heading">Custom currencies</span>
            <div class="custom-tags">
              {#each localCustom as custom}
                <span class="custom-tag">
                  {custom}
                  <button type="button" aria-label={`Remove ${custom}`} on:click={() => removeCustom(custom)}>×</button>
                </span>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    </section>

    <footer>
      <button type="button" class="btn cancel" on:click={handleCancel}>Cancel</button>
      <button type="submit" class="btn save">Save</button>
    </footer>
  </form>
</div>

<style>
  .currency-settings-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(12, 16, 28, 0.52);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3000;
  }

  .currency-settings {
    width: min(420px, 94vw);
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 22px 24px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.98);
    box-shadow: 0 24px 48px rgba(15, 24, 40, 0.22);
  }

  .currency-settings header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .currency-settings h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 650;
    color: #1f2433;
  }

  .close {
    border: none;
    background: none;
    color: rgba(31, 36, 51, 0.55);
    font-size: 24px;
    cursor: pointer;
    line-height: 1;
    padding: 0;
    transition: color 0.2s;
  }

  .close:hover {
    color: rgba(31, 36, 51, 0.85);
  }

  .currency-settings section {
    display: flex;
    flex-direction: column;
    gap: 18px;
    overflow-y: auto;
    padding-right: 2px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: rgba(33, 39, 55, 0.86);
  }

  select,
  input[type="number"],
  input[type="text"] {
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid rgba(26, 34, 48, 0.12);
    font-size: 14px;
    background: rgba(255, 255, 255, 0.98);
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  select:focus,
  input[type="number"]:focus,
  input[type="text"]:focus {
    border-color: color-mix(in srgb, var(--accent-color) 70%, rgba(26, 34, 48, 0.25));
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-color) 25%, transparent);
    outline: none;
  }

  .targets {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .targets-header {
    display: flex;
    flex-direction: column;
    gap: 8px;
    color: rgba(33, 39, 55, 0.74);
    font-weight: 600;
  }

  .custom-add {
    display: flex;
    gap: 10px;
  }

  .custom-add input {
    flex: 1;
  }

  .chip-button {
    border: none;
    border-radius: 999px;
    padding: 0 18px;
    font-weight: 600;
    background: color-mix(in srgb, var(--accent-color) 88%, white 12%);
    color: #fff;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .chip-button:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 20px color-mix(in srgb, var(--accent-color) 30%, transparent);
  }

  .targets-grid {
    max-height: 190px;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
    gap: 8px;
  }

  .targets-grid label {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 10px;
    border: 1px solid rgba(26, 34, 48, 0.12);
    font-weight: 600;
    font-size: 12px;
    color: rgba(33, 39, 55, 0.8);
    background: rgba(248, 249, 252, 0.92);
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  }

  .targets-grid label:hover {
    border-color: color-mix(in srgb, var(--accent-color) 55%, rgba(26, 34, 48, 0.2));
  }

  .targets-grid label.active {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 18%, rgba(255, 255, 255, 0.98));
    box-shadow: 0 12px 28px color-mix(in srgb, var(--accent-color) 25%, transparent);
  }

  .targets-grid input[type="checkbox"] {
    accent-color: var(--accent-color);
  }

  .hint {
    font-size: 11px;
    color: rgba(55, 62, 82, 0.65);
    margin: 0;
  }

  .custom-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .custom-heading {
    font-size: 12px;
    font-weight: 600;
    color: rgba(33, 39, 55, 0.78);
  }

  .custom-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .custom-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 999px;
    background: rgba(26, 34, 48, 0.08);
    color: rgba(33, 39, 55, 0.82);
    font-size: 12px;
    font-weight: 600;
  }

  .custom-tag button {
    border: none;
    background: none;
    color: inherit;
    cursor: pointer;
    font-size: 13px;
    line-height: 1;
    padding: 0;
  }

  footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }

  .btn {
    border: none;
    border-radius: 10px;
    padding: 10px 18px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .btn.cancel {
    background: rgba(26, 34, 48, 0.08);
    color: rgba(33, 39, 55, 0.85);
  }

  .btn.cancel:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 14px rgba(26, 34, 48, 0.18);
  }

  .btn.save {
    background: var(--accent-color);
    color: #fff;
  }

  .btn.save:hover {
    transform: translateY(-1px);
    box-shadow: 0 12px 24px color-mix(in srgb, var(--accent-color) 35%, transparent);
  }

  :global(body[data-theme="dark"]) .currency-settings {
    background: rgba(24, 26, 38, 0.95);
    box-shadow: 0 26px 52px rgba(4, 6, 12, 0.55);
    color: #f2f3f8;
  }

  :global(body[data-theme="dark"]) .currency-settings h3 {
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="dark"]) label {
    color: rgba(231, 234, 255, 0.78);
  }

  :global(body[data-theme="dark"]) select,
  :global(body[data-theme="dark"]) input[type="number"],
  :global(body[data-theme="dark"]) input[type="text"] {
    background: rgba(12, 16, 28, 0.72);
    border-color: rgba(136, 148, 196, 0.28);
    color: #f0f4ff;
  }

  :global(body[data-theme="dark"]) .targets-header {
    color: rgba(227, 230, 255, 0.72);
  }

  :global(body[data-theme="dark"]) .chip-button {
    background: color-mix(in srgb, var(--accent-color) 85%, rgba(10, 12, 22, 0.6));
  }

  :global(body[data-theme="dark"]) .targets-grid label {
    border-color: rgba(136, 148, 196, 0.25);
    background: rgba(18, 22, 34, 0.85);
    color: rgba(236, 239, 255, 0.85);
  }

  :global(body[data-theme="dark"]) .targets-grid label.active {
    background: color-mix(in srgb, var(--accent-color) 22%, rgba(12, 16, 28, 0.92));
  }

  :global(body[data-theme="dark"]) .hint {
    color: rgba(200, 206, 230, 0.68);
  }

  :global(body[data-theme="dark"]) .custom-tag {
    background: rgba(136, 148, 196, 0.22);
    color: rgba(241, 244, 255, 0.9);
  }

  :global(body[data-theme="dark"]) .btn.cancel {
    background: rgba(136, 148, 196, 0.22);
    color: rgba(241, 244, 255, 0.92);
  }

  :global(body[data-theme="dark"]) .currency-settings-backdrop {
    background: rgba(6, 10, 18, 0.72);
  }

  :global(body[data-theme="glass"]) .currency-settings-backdrop {
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"]) .currency-settings {
    background: var(--glass-surface-strong);
    border: 1px solid var(--glass-border-strong);
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .currency-settings h3 {
    color: rgba(255, 255, 255, 0.96);
  }

  :global(body[data-theme="glass"]) label {
    color: rgba(245, 248, 255, 0.9);
  }

  :global(body[data-theme="glass"]) select,
  :global(body[data-theme="glass"]) input[type="number"],
  :global(body[data-theme="glass"]) input[type="text"] {
    background: rgba(255, 255, 255, 0.14);
    border-color: var(--glass-border);
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .targets-grid label {
    border-color: color-mix(in srgb, var(--glass-border) 70%, rgba(255, 255, 255, 0.25));
    background: rgba(255, 255, 255, 0.1);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .targets-grid label.active {
    background: color-mix(in srgb, var(--accent-color) 20%, rgba(255, 255, 255, 0.2));
  }

  :global(body[data-theme="glass"]) .chip-button {
    background: color-mix(in srgb, var(--accent-color) 85%, rgba(255, 255, 255, 0.2));
  }

  :global(body[data-theme="glass"]) .custom-tag {
    background: rgba(255, 255, 255, 0.22);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .btn.cancel {
    background: rgba(255, 255, 255, 0.24);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .btn.save {
    background: color-mix(in srgb, var(--accent-color) 88%, rgba(255, 255, 255, 0.18));
  }
</style>
