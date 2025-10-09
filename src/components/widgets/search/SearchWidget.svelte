<script>
  import { onMount } from 'svelte';
  import { updateWidget } from '../../../lib/stores/widgets.js';
  import SearchSettingsModal from './SearchSettingsModal.svelte';
  import { SEARCH_PROVIDERS, getProviderById, getAlternateProvider } from './providers.js';

  export let widget;

  if (!widget.data.title) widget.data.title = 'Quick Search';

  const providers = SEARCH_PROVIDERS;

  let query = '';
  let inputEl;
  let defaultProvider = widget.data.defaultProvider || 'google';
  let showSettings = false;

  onMount(() => {
    const defaultUpdates = {};
    if (widget.data.hideTitle === undefined) {
      defaultUpdates.hideTitle = true;
    }
    if (widget.data.hideFrame === undefined) {
      defaultUpdates.hideFrame = true;
    }
    if (widget.data.defaultProvider === undefined) {
      defaultUpdates.defaultProvider = 'google';
      defaultProvider = 'google';
    }

    if (Object.keys(defaultUpdates).length > 0) {
      updateWidget(widget.id, {
        data: { ...widget.data, ...defaultUpdates }
      });
    }

    inputEl?.focus();
  });

  $: defaultProvider = widget.data.defaultProvider || defaultProvider || 'google';

  function openTab(url) {
    if (!url) return;

    if (typeof chrome !== 'undefined' && chrome.tabs?.create) {
      chrome.tabs.create({ url });
    } else if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener');
    }
  }

  function runProviderSearch(providerId, event) {
    event?.preventDefault?.();
    const trimmed = query.trim();
    if (!trimmed) return;

    const provider = getProviderById(providerId) || providers[0];
    openTab(provider.run(trimmed));
  }

  function handleSubmit(event) {
    runProviderSearch(defaultProvider, event);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      runProviderSearch(defaultProvider);
    }
  }


  function providerLabel(id) {
    return getProviderById(id)?.label || 'Search';
  }

  function providerIconPath(id) {
    return getProviderById(id)?.iconPath;
  }

  function openSettingsModal() {
    showSettings = true;
  }

  function closeSettingsModal() {
    showSettings = false;
  }

  function handleSettingsSave(event) {
    const { providerId } = event.detail;
    if (!providerId) {
      closeSettingsModal();
      return;
    }
    defaultProvider = providerId;
    updateWidget(widget.id, {
      data: { ...widget.data, defaultProvider: providerId }
    });
    closeSettingsModal();
  }

  export function openSettings() {
    openSettingsModal();
  }
</script>

<form class="search-widget" on:submit|preventDefault={handleSubmit}>
  <label class="search-label" for={`search-${widget.id}`}>
    <span class="sr-only">Search query</span>
  </label>
  <div class="search-row">
    <input
      id={`search-${widget.id}`}
      class="search-input"
      type="text"
      placeholder={`Search ${providerLabel(defaultProvider)}`}
      bind:value={query}
      on:keydown={handleKeyDown}
      bind:this={inputEl}
    />
    <div class="search-actions">
      <button
        class="search-btn primary"
        type="submit"
        aria-label={`Search with ${providerLabel(defaultProvider)}`}
        title={`Search with ${providerLabel(defaultProvider)}`}
      >
        {#if providerIconPath(defaultProvider)}
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d={providerIconPath(defaultProvider)} />
          </svg>
        {:else}
          {providerLabel(defaultProvider).slice(0, 1)}
        {/if}
      </button>
    </div>
  </div>
</form>

{#if showSettings}
  <SearchSettingsModal
    selected={defaultProvider}
    on:save={handleSettingsSave}
    on:cancel={closeSettingsModal}
  />
{/if}

<style>
  .search-widget {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .search-row {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .search-input {
    flex: 1;
    padding: 10px 14px;
    border-radius: 999px;
    border: 1px solid rgba(0, 0, 0, 0.2);
    background: rgba(255, 255, 255, 0.95);
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .search-input:focus {
    border-color: var(--accent-color);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-color) 30%, transparent);
  }

  .search-actions {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .search-btn {
    border: none;
    background: rgba(0, 0, 0, 0.03);
    color: rgba(0, 0, 0, 0.4);
    width: 44px;
    height: 44px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s, background 0.2s, color 0.2s;
  }

  .search-btn.primary {
    background: rgba(0, 0, 0, 0.08);
    color: var(--accent-color, #4a90e2);
  }

  .search-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    background: rgba(0, 0, 0, 0.08);
    color: #111;
  }

  .search-btn.primary:hover:not(:disabled) {
    background: rgba(0, 0, 0, 0.12);
  }

  .search-btn:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    border: 0;
  }

  /* Theme support */
  :global(body[data-theme="dark"]) .search-input {
    background: rgba(0, 0, 0, 0.75);
    border-color: rgba(255, 255, 255, 0.2);
    color: #fff;
  }

  :global(body[data-theme="dark"]) .search-input::placeholder {
    color: rgba(255, 255, 255, 0.6);
  }

  :global(body[data-theme="dark"]) .search-btn {
    background: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.65);
  }

  :global(body[data-theme="dark"]) .search-btn.primary {
    background: rgba(255, 255, 255, 0.16);
    color: var(--accent-color, #4a90e2);
  }

  :global(body[data-theme="dark"]) .search-btn:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }

  :global(body[data-theme="dark"]) .search-btn.primary:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.2);
  }

  :global(body[data-theme="glass"]) .search-input {
    background: rgba(255, 255, 255, 0.25);
    border-color: var(--glass-border);
    color: rgba(245, 248, 255, 0.95);
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"]) .search-input::placeholder {
    color: rgba(220, 225, 240, 0.65);
  }

  :global(body[data-theme="glass"]) .search-btn {
    background: rgba(255, 255, 255, 0.14);
    color: rgba(255, 255, 255, 0.75);
    border: 1px solid var(--glass-border);
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"]) .search-btn.primary {
    background: rgba(255, 255, 255, 0.24);
    color: var(--accent-color, #4a90e2);
  }

  :global(body[data-theme="glass"]) .search-btn:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.18);
  }

  :global(body[data-theme="glass"]) .search-btn.primary:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.3);
  }

  /* Hide frame mode - solid buttons */
  :global(.widget.hide-frame) .search-btn {
    background: rgba(0, 0, 0, 0.35);
    color: rgba(255, 255, 255, 0.85);
  }

  :global(.widget.hide-frame) .search-btn.primary {
    background: rgba(0, 0, 0, 0.45);
    color: var(--accent-color, #4a90e2);
  }

  :global(.widget.hide-frame) .search-btn.primary:hover:not(:disabled) {
    background: rgba(0, 0, 0, 0.55);
  }

  :global(body[data-theme="dark"] .widget.hide-frame) .search-btn {
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.9);
  }

  :global(body[data-theme="dark"] .widget.hide-frame) .search-btn.primary {
    background: rgba(255, 255, 255, 0.3);
    color: var(--accent-color, #4a90e2);
  }

  :global(body[data-theme="dark"] .widget.hide-frame) .search-btn.primary:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.38);
  }

  :global(body[data-theme="glass"] .widget.hide-frame) .search-btn {
    background: rgba(255, 255, 255, 0.32);
    color: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"] .widget.hide-frame) .search-btn.primary {
    background: rgba(255, 255, 255, 0.4);
    color: var(--accent-color, #4a90e2);
  }

  :global(body[data-theme="glass"] .widget.hide-frame) .search-btn.primary:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.5);
  }
</style>
