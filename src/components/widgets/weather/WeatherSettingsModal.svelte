<script>
  import { createEventDispatcher } from 'svelte';

  export let locationMode = 'geo';
  export let manualLocation = { country: '', state: '', city: '' };
  export let refreshMinutes = 30;

  const dispatch = createEventDispatcher();

  let localMode = locationMode;
  let localManual = { ...manualLocation };
  let localRefresh = refreshMinutes;

  function handleSave() {
    dispatch('save', {
      locationMode: localMode,
      manualLocation: {
        country: localManual.country.trim(),
        state: localManual.state.trim(),
        city: localManual.city.trim()
      },
      refreshMinutes: Math.max(1, parseInt(localRefresh, 10) || 1)
    });
  }

  function handleCancel() {
    dispatch('cancel');
  }
</script>

<div class="modal" role="dialog" aria-modal="true">
  <div class="modal-content">
    <header>
      <h3>Weather Settings</h3>
      <button class="close" on:click={handleCancel} aria-label="Close">×</button>
    </header>

    <div class="body">
      <div class="mode-options">
        <label class:active={localMode === 'geo'}>
          <input type="radio" value="geo" bind:group={localMode} />
          Use device location
        </label>
        <label class:active={localMode === 'manual'}>
          <input type="radio" value="manual" bind:group={localMode} />
          Set location manually
        </label>
      </div>

      {#if localMode === 'manual'}
        <div class="manual-fields">
          <label>
            City
            <input type="text" bind:value={localManual.city} placeholder="e.g., Paris" />
          </label>
          <label>
            State / Region
            <input type="text" bind:value={localManual.state} placeholder="Optional" />
          </label>
          <label>
            Country
            <input type="text" bind:value={localManual.country} placeholder="e.g., France" />
          </label>
          <p class="hint">We’ll look up coordinates from the details you provide.</p>
        </div>
      {:else}
        <p class="hint">We’ll request access to your device location when refreshing the forecast.</p>
      {/if}

      <label class="refresh-field">
        Refresh interval (minutes)
        <input type="number" min="1" max="180" bind:value={localRefresh} />
      </label>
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
    z-index: 70;
  }

  .modal-content {
    width: min(360px, 92vw);
    background: rgba(255, 255, 255, 0.97);
    border-radius: 14px;
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 22px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  h3 {
    margin: 0;
    font-size: 17px;
    font-weight: 600;
    color: #333;
  }

  .close {
    border: none;
    background: none;
    color: #666;
    font-size: 24px;
    cursor: pointer;
    line-height: 1;
    padding: 0;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 20px 22px;
  }

  .mode-options {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .mode-options label {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    font-size: 13px;
    color: #444;
    padding: 10px;
    border-radius: 10px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    cursor: pointer;
  }

  .mode-options label.active {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 12%, #ffffff 88%);
  }

  .mode-options input[type="radio"] {
    accent-color: var(--accent-color);
  }

  .manual-fields {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #555;
  }

  input[type="text"],
  input[type="number"] {
    padding: 9px 12px;
    border-radius: 9px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    font-size: 14px;
    background: rgba(255, 255, 255, 0.95);
  }

  .refresh-field {
    margin-top: 6px;
  }

  .hint {
    margin: 0;
    font-size: 11px;
    color: #888;
  }

  footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 16px 22px;
    background: rgba(0, 0, 0, 0.03);
  }

  .primary,
  .ghost {
    border-radius: 10px;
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
  :global(body[data-theme="dark"]) label,
  :global(body[data-theme="dark"]) .mode-options label {
    color: #eee;
  }

  :global(body[data-theme="dark"]) .mode-options label {
    border-color: rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .mode-options label.active {
    background: color-mix(in srgb, var(--accent-color) 18%, rgba(0, 0, 0, 0.75));
  }

  :global(body[data-theme="dark"]) input[type="text"],
  :global(body[data-theme="dark"]) input[type="number"] {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.12);
    color: #f0f0f0;
  }

  :global(body[data-theme="dark"]) .hint {
    color: #999;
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
    backdrop-filter: blur(20px);
  }

  :global(body[data-theme="glass"]) h3,
  :global(body[data-theme="glass"]) label,
  :global(body[data-theme="glass"]) .mode-options label {
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) input[type="text"],
  :global(body[data-theme="glass"]) input[type="number"] {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.25);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .ghost {
    background: rgba(255, 255, 255, 0.25);
    color: rgba(255, 255, 255, 0.9);
  }

  :global(body[data-theme="glass"]) footer {
    background: rgba(255, 255, 255, 0.18);
  }
</style>
