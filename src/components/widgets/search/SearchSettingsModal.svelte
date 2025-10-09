<script>
  import { createEventDispatcher } from 'svelte';
  import { SEARCH_PROVIDERS } from './providers.js';

  export let selected = 'google';

  const dispatch = createEventDispatcher();
  let localSelection = selected;

  $: localSelection = selected;

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      dispatch('cancel');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    dispatch('save', { providerId: localSelection });
  }

  function handleCancel() {
    dispatch('cancel');
  }
</script>

<div class="search-settings-backdrop" on:click={handleBackdropClick}>
  <form
    class="search-settings"
    role="dialog"
    aria-modal="true"
    aria-label="Search provider settings"
    on:submit={handleSubmit}
  >
    <h3>Search Provider</h3>
    <p class="hint">Pick the default engine this widget uses when you press Enter.</p>

    <div class="provider-list">
      {#each SEARCH_PROVIDERS as provider}
        <label class="provider-option">
          <input
            type="radio"
            name="search-provider"
            value={provider.id}
            bind:group={localSelection}
          />
          <span class="provider-icon">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d={provider.iconPath} />
            </svg>
          </span>
          <span class="provider-name">{provider.label}</span>
        </label>
      {/each}
    </div>

    <div class="buttons">
      <button type="button" class="btn cancel" on:click={handleCancel}>Cancel</button>
      <button type="submit" class="btn save">Save</button>
    </div>
  </form>
</div>

<style>
  .search-settings-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3000;
  }

  .search-settings {
    width: 320px;
    padding: 20px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.97);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.25);
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    text-align: center;
  }

  .hint {
    margin: 0;
    font-size: 12px;
    color: #666;
    text-align: center;
  }

  .provider-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .provider-option {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid rgba(20, 24, 32, 0.1);
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  }

  .provider-option:hover {
    border-color: color-mix(in srgb, var(--accent-color) 65%, rgba(20, 24, 32, 0.2));
    background: color-mix(in srgb, var(--accent-color) 12%, rgba(255, 255, 255, 0.96));
  }

  .provider-option:focus-within {
    border-color: color-mix(in srgb, var(--accent-color) 70%, rgba(20, 24, 32, 0.15));
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-color) 25%, transparent);
  }

  :global(.provider-option:has(input:checked)) {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 16%, rgba(255, 255, 255, 0.95));
    box-shadow: 0 10px 24px color-mix(in srgb, var(--accent-color) 20%, transparent);
  }

  .provider-option input {
    accent-color: var(--accent-color);
  }

  .provider-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: color-mix(in srgb, var(--accent-color) 14%, rgba(255, 255, 255, 0.9));
    color: var(--accent-color, #4a90e2);
  }

  .provider-icon svg {
    width: 22px;
    height: 22px;
  }

  .provider-name {
    font-weight: 600;
    color: #333;
  }

  .buttons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }

  .btn {
    border: none;
    border-radius: 8px;
    padding: 8px 16px;
    font-weight: 600;
    cursor: pointer;
  }

  .btn.cancel {
    background: rgba(0, 0, 0, 0.08);
    color: #333;
  }

  .btn.save {
    background: var(--accent-color);
    color: #fff;
  }

  .btn:hover {
    opacity: 0.9;
  }

  :global(body[data-theme="dark"]) .search-settings {
    background: rgba(34, 38, 54, 0.96);
    color: #f5f6fb;
    box-shadow: 0 20px 48px rgba(2, 6, 14, 0.55);
  }

  :global(body[data-theme="dark"]) .hint {
    color: rgba(206, 214, 238, 0.78);
  }

  :global(body[data-theme="dark"]) .provider-option {
    border-color: rgba(156, 168, 214, 0.28);
    background: rgba(20, 24, 38, 0.82);
    color: #f5f6fb;
  }

  :global(body[data-theme="dark"]) .provider-option:hover {
    background: color-mix(in srgb, var(--accent-color) 22%, rgba(20, 24, 38, 0.92));
  }

  :global(body[data-theme="dark"]) .provider-option:focus-within {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-color) 32%, transparent);
  }

  :global(body[data-theme="dark"]) .provider-option:has(input:checked) {
    background: color-mix(in srgb, var(--accent-color) 26%, rgba(14, 18, 30, 0.95));
    border-color: var(--accent-color);
    box-shadow: 0 14px 30px color-mix(in srgb, var(--accent-color) 32%, transparent);
  }

  :global(body[data-theme="dark"]) .provider-icon {
    background: color-mix(in srgb, var(--accent-color) 26%, rgba(12, 16, 28, 0.65));
    color: var(--accent-color, #4a90e2);
  }

  :global(body[data-theme="dark"]) .btn.cancel {
    background: rgba(156, 168, 214, 0.24);
    color: rgba(244, 246, 255, 0.96);
  }

  :global(body[data-theme="glass"]) .search-settings-backdrop {
    backdrop-filter: blur(8px);
  }

  :global(body[data-theme="glass"]) .search-settings {
    background: var(--glass-surface-strong);
    color: rgba(245, 248, 255, 0.95);
    border: 1px solid var(--glass-border-strong);
  }

  :global(body[data-theme="glass"]) .hint {
    color: var(--glass-muted);
  }

  :global(body[data-theme="glass"]) .provider-option {
    border-color: var(--glass-border);
    background: rgba(255, 255, 255, 0.1);
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .provider-option:hover {
    background: color-mix(in srgb, var(--accent-color) 15%, rgba(255, 255, 255, 0.18));
  }

  :global(body[data-theme="glass"]) .provider-option:focus-within {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-color) 25%, transparent);
  }

  :global(body[data-theme="glass"]) .provider-option:has(input:checked) {
    border-color: color-mix(in srgb, var(--accent-color) 75%, var(--glass-border));
    background: color-mix(in srgb, var(--accent-color) 18%, rgba(255, 255, 255, 0.24));
    box-shadow: 0 14px 32px color-mix(in srgb, var(--accent-color) 30%, transparent);
  }

  :global(body[data-theme="glass"]) .provider-icon {
    background: color-mix(in srgb, var(--accent-color) 20%, rgba(255, 255, 255, 0.26));
    color: rgba(245, 248, 255, 0.98);
  }

  :global(body[data-theme="glass"]) .btn.cancel {
    background: rgba(255, 255, 255, 0.12);
    color: rgba(245, 248, 255, 0.9);
  }

  :global(body[data-theme="glass"]) .btn.save {
    background: color-mix(in srgb, var(--accent-color) 85%, #ffffff 15%);
  }
</style>
