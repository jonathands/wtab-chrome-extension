<script>
  import { fade, fly } from 'svelte/transition';

  export let visible = false;

  const shortcuts = [
    { key: 'Alt+W', label: 'Add Widget', icon: 'M12 4v16m8-8H4' },
    { key: 'Alt+S', label: 'Focus Search', icon: 'M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z' },
    { key: 'Alt+N', label: 'Focus Notes', icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z' },
    { key: 'Alt+R', label: 'Refresh All', icon: 'M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94' }
  ];

  const widgetShortcuts = [
    { key: '1', label: 'Search' },
    { key: '2', label: 'Note' },
    { key: '3', label: 'Todo' },
    { key: '4', label: 'Bookmarks' },
    { key: '5', label: 'Photos' },
    { key: '6', label: 'Media' },
    { key: '7', label: 'Tab Counter' },
    { key: '8', label: 'Currency' },
    { key: '9', label: 'Weather' },
    { key: 'Q', label: 'RSS' }
  ];
</script>

{#if visible}
  <div
    class="shortcuts-bar"
    transition:fly={{ y: 20, duration: 200 }}
  >
    <div class="shortcuts-section">
      <div class="section-label">Actions</div>
      <div class="shortcuts-grid">
        {#each shortcuts as shortcut}
          <div class="shortcut-item">
            <div class="shortcut-icon">
              <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d={shortcut.icon} />
              </svg>
            </div>
            <div class="shortcut-info">
              <div class="shortcut-key">{shortcut.key}</div>
              <div class="shortcut-label">{shortcut.label}</div>
            </div>
          </div>
        {/each}
      </div>
    </div>

    <div class="shortcuts-divider"></div>

    <div class="shortcuts-section">
      <div class="section-label">Quick Add Widget</div>
      <div class="widget-shortcuts-grid">
        {#each widgetShortcuts as shortcut}
          <div class="widget-shortcut-item">
            <kbd class="shortcut-kbd">{shortcut.key}</kbd>
            <span class="widget-shortcut-label">{shortcut.label}</span>
          </div>
        {/each}
      </div>
    </div>
  </div>
{/if}

<style>
  .shortcuts-bar {
    position: fixed;
    bottom: 80px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.92);
    backdrop-filter: blur(20px);
    border-radius: 16px;
    padding: 20px 28px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.15);
    z-index: 10001;
    max-width: 90vw;
    display: flex;
    gap: 32px;
    align-items: flex-start;
  }

  .shortcuts-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .section-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 700;
    padding-left: 4px;
  }

  .shortcuts-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .shortcut-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    min-width: 180px;
  }

  .shortcut-icon {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    color: var(--accent-color);
  }

  .shortcut-icon svg {
    width: 100%;
    height: 100%;
  }

  .shortcut-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .shortcut-key {
    font-size: 12px;
    font-weight: 700;
    color: #fff;
    font-family: 'Roboto Mono', monospace;
  }

  .shortcut-label {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.65);
  }

  .shortcuts-divider {
    width: 1px;
    background: rgba(255, 255, 255, 0.15);
    align-self: stretch;
    margin: 8px 0;
  }

  .widget-shortcuts-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
  }

  .widget-shortcut-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 8px 10px;
    background: rgba(255, 255, 255, 0.06);
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .shortcut-kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 24px;
    padding: 0 8px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.08));
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 6px;
    font-size: 12px;
    font-weight: 700;
    color: #fff;
    font-family: 'Roboto Mono', monospace;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  }

  .widget-shortcut-label {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.6);
    text-align: center;
    white-space: nowrap;
  }

  /* Theme support */
  :global(body[data-theme="dark"]) .shortcuts-bar {
    background: rgba(20, 20, 20, 0.95);
    border-color: rgba(255, 255, 255, 0.18);
  }

  :global(body[data-theme="glass"]) .shortcuts-bar {
    background: var(--glass-surface-strong);
    backdrop-filter: blur(26px);
    border-color: var(--glass-border-strong);
  }

  :global(body[data-theme="glass"]) .shortcut-item {
    background: rgba(255, 255, 255, 0.1);
    border-color: var(--glass-border);
  }

  :global(body[data-theme="glass"]) .widget-shortcut-item {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.12);
  }
</style>
