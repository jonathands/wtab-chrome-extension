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
  class="weather-settings-backdrop"
  role="presentation"
  on:click={handleBackdropClick}
>
  <form
    class="weather-settings"
    role="dialog"
    aria-modal="true"
    aria-label="Weather settings"
    on:submit={handleSubmit}
  >
    <header>
      <h3>Weather Settings</h3>
      <button type="button" class="close" on:click={handleCancel} aria-label="Close">×</button>
    </header>

    <section>
      <fieldset class="mode-options">
        <legend>Location mode</legend>
        <label class:active={localMode === 'geo'}>
          <input type="radio" value="geo" bind:group={localMode} />
          Use device location
        </label>
        <label class:active={localMode === 'manual'}>
          <input type="radio" value="manual" bind:group={localMode} />
          Set location manually
        </label>
      </fieldset>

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
    </section>

    <footer>
      <button type="button" class="btn cancel" on:click={handleCancel}>Cancel</button>
      <button type="submit" class="btn save">Save</button>
    </footer>
  </form>
</div>

<style>
  .weather-settings-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(12, 16, 28, 0.52);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3000;
  }

  .weather-settings {
    width: min(400px, 92vw);
    max-height: 78vh;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 22px 24px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.98);
    box-shadow: 0 24px 48px rgba(15, 24, 40, 0.22);
  }

  .weather-settings header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .weather-settings h3 {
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
    color: rgba(31, 36, 51, 0.82);
  }

  .weather-settings section {
    display: flex;
    flex-direction: column;
    gap: 18px;
    overflow-y: auto;
    padding-right: 2px;
  }

  fieldset {
    border: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  legend {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: rgba(33, 39, 55, 0.62);
  }

  .mode-options label {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    font-size: 13px;
    color: rgba(33, 39, 55, 0.85);
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgba(26, 34, 48, 0.12);
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  }

  .mode-options label:hover {
    border-color: color-mix(in srgb, var(--accent-color) 50%, rgba(26, 34, 48, 0.2));
  }

  .mode-options label.active {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 14%, rgba(255, 255, 255, 0.96));
    box-shadow: 0 12px 26px color-mix(in srgb, var(--accent-color) 22%, transparent);
  }

  .mode-options input[type="radio"] {
    accent-color: var(--accent-color);
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: rgba(33, 39, 55, 0.82);
  }

  input[type="text"],
  input[type="number"] {
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid rgba(26, 34, 48, 0.12);
    font-size: 14px;
    background: rgba(255, 255, 255, 0.98);
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  input[type="text"]:focus,
  input[type="number"]:focus {
    border-color: color-mix(in srgb, var(--accent-color) 70%, rgba(26, 34, 48, 0.25));
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-color) 25%, transparent);
    outline: none;
  }

  .manual-fields {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .hint {
    margin: 0;
    font-size: 11px;
    color: rgba(55, 62, 82, 0.65);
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

  :global(body[data-theme="dark"]) .weather-settings-backdrop {
    background: rgba(6, 10, 18, 0.72);
  }

  :global(body[data-theme="dark"]) .weather-settings {
    background: rgba(24, 26, 38, 0.95);
    color: #f2f3f8;
    box-shadow: 0 26px 52px rgba(4, 6, 12, 0.55);
  }

  :global(body[data-theme="dark"]) .weather-settings h3,
  :global(body[data-theme="dark"]) legend {
    color: rgba(241, 244, 255, 0.92);
  }

  :global(body[data-theme="dark"]) label {
    color: rgba(231, 234, 255, 0.78);
  }

  :global(body[data-theme="dark"]) input[type="text"],
  :global(body[data-theme="dark"]) input[type="number"] {
    background: rgba(12, 16, 28, 0.72);
    border-color: rgba(136, 148, 196, 0.28);
    color: #f0f4ff;
  }

  :global(body[data-theme="dark"]) .mode-options label {
    border-color: rgba(136, 148, 196, 0.25);
    background: rgba(18, 22, 34, 0.82);
    color: rgba(236, 239, 255, 0.88);
  }

  :global(body[data-theme="dark"]) .mode-options label.active {
    background: color-mix(in srgb, var(--accent-color) 24%, rgba(12, 16, 28, 0.92));
  }

  :global(body[data-theme="dark"]) .hint {
    color: rgba(200, 206, 230, 0.68);
  }

  :global(body[data-theme="dark"]) .btn.cancel {
    background: rgba(136, 148, 196, 0.22);
    color: rgba(241, 244, 255, 0.9);
  }

  :global(body[data-theme="glass"]) .weather-settings-backdrop {
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"]) .weather-settings {
    background: var(--glass-surface-strong);
    border: 1px solid var(--glass-border-strong);
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="glass"]) legend,
  :global(body[data-theme="glass"]) label {
    color: rgba(245, 248, 255, 0.9);
  }

  :global(body[data-theme="glass"]) input[type="text"],
  :global(body[data-theme="glass"]) input[type="number"] {
    background: rgba(255, 255, 255, 0.14);
    border-color: var(--glass-border);
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .mode-options label {
    border-color: color-mix(in srgb, var(--glass-border) 70%, rgba(255, 255, 255, 0.2));
    background: rgba(255, 255, 255, 0.12);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .mode-options label.active {
    background: color-mix(in srgb, var(--accent-color) 20%, rgba(255, 255, 255, 0.18));
  }

  :global(body[data-theme="glass"]) .btn.cancel {
    background: rgba(255, 255, 255, 0.24);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .btn.save {
    background: color-mix(in srgb, var(--accent-color) 88%, rgba(255, 255, 255, 0.18));
  }
</style>
