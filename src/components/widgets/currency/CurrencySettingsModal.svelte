<script>
  import { createEventDispatcher } from 'svelte';

  export let baseCurrency = 'USD';
  export let refreshMinutes = 5;
  export let options = [];
  export let targets = [];

  const dispatch = createEventDispatcher();

  let localBase = baseCurrency;
  let localRefresh = refreshMinutes;
  let localTargets = [...targets];
  let search = '';

  $: filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(search.toLowerCase())
  );

  function toggleTarget(code) {
    if (localTargets.includes(code)) {
      localTargets = localTargets.filter((item) => item !== code);
    } else {
      localTargets = [...localTargets, code];
    }
  }

  function handleSave() {
    dispatch('save', {
      baseCurrency: localBase,
      refreshMinutes: Math.max(1, parseInt(localRefresh, 10) || 1),
      targets: localTargets
    });
  }

  function handleCancel() {
    dispatch('cancel');
  }
</script>

<div class="modal" role="dialog" aria-modal="true">
  <div class="modal-content">
    <header>
      <h3>Exchange Settings</h3>
      <button class="close" on:click={handleCancel} aria-label="Close">×</button>
    </header>

    <div class="body">
      <label>
        Base currency
        <select bind:value={localBase}>
          {#each options as option}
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
      </div>
    </div>

    <footer>
      <button class="ghost" on:click={handleCancel}>Cancel</button>
      <button class="primary" on:click={handleSave}>Save</button>
    </footer>
  </div>
</div>

<style>
  .modal {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 60;
  }

  .modal-content {
    width: min(360px, 92vw);
    background: rgba(255, 255, 255, 0.97);
    border-radius: 12px;
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }

  .close {
    border: none;
    background: none;
    color: #666;
    font-size: 22px;
    cursor: pointer;
    line-height: 1;
    padding: 0;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 20px;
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
  input[type="number"],
  input[type="text"] {
    padding: 9px 12px;
    border-radius: 8px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    font-size: 14px;
    background: rgba(255, 255, 255, 0.95);
  }

  .targets {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .targets-header {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .targets-header input[type="text"] {
    width: 100%;
  }

  .targets-grid {
    max-height: 180px;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
    gap: 8px;
  }

  .targets-grid label {
    flex-direction: row;
    align-items: center;
    gap: 6px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    padding: 8px;
    border-radius: 8px;
    font-weight: 600;
    font-size: 12px;
    color: #444;
    background: rgba(255, 255, 255, 0.9);
    cursor: pointer;
  }

  .targets-grid label.active {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 15%, #ffffff 85%);
  }

  .targets-grid input[type="checkbox"] {
    accent-color: var(--accent-color);
  }

  .hint {
    font-size: 11px;
    color: #777;
    margin: 0;
  }

  footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 16px 18px;
    background: rgba(0, 0, 0, 0.03);
  }

  .primary,
  .ghost {
    border-radius: 8px;
    border: none;
    padding: 10px 16px;
    font-weight: 600;
    cursor: pointer;
  }

  .ghost {
    background: rgba(0, 0, 0, 0.05);
    color: #555;
  }

  .primary {
    background: var(--accent-color);
    color: #fff;
  }

  .primary:hover {
    opacity: 0.9;
  }

  .ghost:hover {
    background: rgba(0, 0, 0, 0.08);
  }

  :global(body[data-theme="dark"]) .modal-content {
    background: rgba(25, 25, 25, 0.97);
  }

  :global(body[data-theme="dark"]) h3,
  :global(body[data-theme="dark"]) label {
    color: #eee;
  }

  :global(body[data-theme="dark"]) select,
  :global(body[data-theme="dark"]) input[type="number"],
  :global(body[data-theme="dark"]) input[type="text"] {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.15);
    color: #f2f2f2;
  }

  :global(body[data-theme="dark"]) .targets-grid label {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.1);
    color: #ddd;
  }

  :global(body[data-theme="dark"]) .targets-grid label.active {
    background: color-mix(in srgb, var(--accent-color) 20%, rgba(0, 0, 0, 0.8));
  }

  :global(body[data-theme="dark"]) .hint {
    color: #888;
  }

  :global(body[data-theme="dark"]) .ghost {
    background: rgba(255, 255, 255, 0.1);
    color: #e5e5e5;
  }

  :global(body[data-theme="dark"]) footer {
    background: rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="glass"]) .modal-content {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(18px);
  }

  :global(body[data-theme="glass"]) h3,
  :global(body[data-theme="glass"]) label {
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) select,
  :global(body[data-theme="glass"]) input[type="number"],
  :global(body[data-theme="glass"]) input[type="text"] {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.25);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .targets-grid label {
    background: rgba(255, 255, 255, 0.18);
    color: rgba(255, 255, 255, 0.9);
  }

  :global(body[data-theme="glass"]) .hint {
    color: rgba(255, 255, 255, 0.75);
  }

  :global(body[data-theme="glass"]) footer {
    background: rgba(255, 255, 255, 0.15);
  }

  :global(body[data-theme="glass"]) .ghost {
    background: rgba(255, 255, 255, 0.25);
    color: rgba(255, 255, 255, 0.9);
  }
</style>
