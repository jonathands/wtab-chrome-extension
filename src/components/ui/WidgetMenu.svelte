<script>
  import { createEventDispatcher } from 'svelte';
  import { updateWidget } from '../../lib/stores/widgets.js';
  import { FONT_CONFIG } from '../../lib/utils/fontConfig.js';

  export let widget;

  const dispatch = createEventDispatcher();

  const colors = ['white', 'yellow', 'orange', 'pink', 'purple', 'blue', 'green', 'gray'];

  function handleRename() {
    const newTitle = prompt('Enter new name:', widget.data.title);
    if (newTitle && newTitle.trim()) {
      updateWidget(widget.id, {
        data: { ...widget.data, title: newTitle.trim() }
      });
    }
    dispatch('action');
  }

  function toggleTitle() {
    updateWidget(widget.id, {
      data: { ...widget.data, hideTitle: !widget.data.hideTitle }
    });
    dispatch('action');
  }

  function toggleFrame() {
    updateWidget(widget.id, {
      data: { ...widget.data, hideFrame: !widget.data.hideFrame }
    });
    dispatch('action');
  }

  function selectColor(color) {
    updateWidget(widget.id, {
      data: { ...widget.data, color }
    });
    dispatch('action');
  }

  function selectFont(font) {
    updateWidget(widget.id, {
      data: { ...widget.data, font }
    });
    dispatch('action');
  }

  function openSearchSettings() {
    dispatch('action');
    dispatch('openSearchSettings');
  }

  function openCurrencySettings() {
    dispatch('action');
    dispatch('openCurrencySettings');
  }

  function refreshCurrency() {
    dispatch('action');
    dispatch('refreshCurrency');
  }

  function openWeatherSettings() {
    dispatch('action');
    dispatch('openWeatherSettings');
  }

  function refreshWeather() {
    dispatch('action');
    dispatch('refreshWeather');
  }
</script>

<div class="widget-dropdown" on:click|stopPropagation>
  <div class="dropdown-item" on:click={handleRename}>Rename</div>
  <div class="dropdown-item" on:click={toggleTitle}>
    {widget.data.hideTitle ? 'Show Title' : 'Hide Title'}
  </div>
  <div class="dropdown-item" on:click={toggleFrame}>
    {widget.data.hideFrame ? 'Show Frame' : 'Hide Frame'}
  </div>

  {#if widget.type === 'search'}
    <div class="dropdown-item" on:click={openSearchSettings}>Search settings…</div>
  {:else if widget.type === 'currency'}
    <div class="dropdown-item" on:click={refreshCurrency}>Refresh rates</div>
    <div class="dropdown-item" on:click={openCurrencySettings}>Currency settings…</div>
  {:else if widget.type === 'weather'}
    <div class="dropdown-item" on:click={refreshWeather}>Refresh weather</div>
    <div class="dropdown-item" on:click={openWeatherSettings}>Weather settings…</div>
  {/if}

  {#if widget.type === 'note'}
    <div class="dropdown-divider"></div>
    <div class="dropdown-label">Font</div>
    <select class="dropdown-select" value={widget.data.font} on:change={(e) => selectFont(e.target.value)}>
      {#each Object.keys(FONT_CONFIG) as fontKey}
        <option value={fontKey}>{FONT_CONFIG[fontKey].name}</option>
      {/each}
    </select>

    <div class="dropdown-divider"></div>
    <div class="dropdown-label">Color</div>
    <div class="dropdown-colors">
      {#each colors as color}
        <div
          class="dropdown-color-option"
          class:active={widget.data.color === color}
          data-color={color}
          on:click={() => selectColor(color)}
        ></div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .widget-dropdown {
    position: absolute;
    top: 30px;
    right: 0;
    background: white;
    border: 1px solid #ddd;
    border-radius: 5px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    min-width: 180px;
    max-height: 400px;
    overflow-y: auto;
    z-index: 10000;
  }

  .dropdown-item {
    padding: 10px 15px;
    cursor: pointer;
    transition: background 0.2s;
    font-size: 14px;
  }

  .dropdown-item:hover {
    background: #f5f5f5;
  }

  .dropdown-divider {
    height: 1px;
    background: #e0e0e0;
    margin: 5px 0;
  }

  .dropdown-label {
    padding: 8px 15px;
    font-size: 12px;
    color: #666;
    font-weight: 600;
  }

  .dropdown-select {
    width: calc(100% - 30px);
    margin: 0 15px 10px;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 5px;
    cursor: pointer;
  }

  .dropdown-colors {
    padding: 10px 15px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  .dropdown-color-option {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    cursor: pointer;
    border: 2px solid transparent;
    transition: transform 0.2s, border-color 0.2s;
  }

  .dropdown-color-option:hover {
    transform: scale(1.1);
  }

  .dropdown-color-option.active {
    border-color: #333;
    transform: scale(1.1);
  }

  .dropdown-color-option[data-color="white"] {
    background: #fff;
    border: 2px solid #ddd;
  }
  .dropdown-color-option[data-color="yellow"] { background: #fff9c4; }
  .dropdown-color-option[data-color="orange"] { background: #ffe0b2; }
  .dropdown-color-option[data-color="pink"] { background: #f8bbd0; }
  .dropdown-color-option[data-color="purple"] { background: #e1bee7; }
  .dropdown-color-option[data-color="blue"] { background: #bbdefb; }
  .dropdown-color-option[data-color="green"] { background: #c8e6c9; }
  .dropdown-color-option[data-color="gray"] { background: #e0e0e0; }

  /* Theme support */
  :global(body[data-theme="dark"]) .widget-dropdown {
    background: rgba(30, 30, 30, 0.95);
    border-color: #555;
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .dropdown-item:hover {
    background: rgba(50, 50, 50, 0.8);
  }

  :global(body[data-theme="dark"]) .dropdown-label {
    color: #999;
  }

  :global(body[data-theme="dark"]) .dropdown-select {
    background: rgba(50, 50, 50, 0.9);
    color: #e0e0e0;
    border-color: #555;
  }

  :global(body[data-theme="dark"]) .dropdown-color-option.active {
    border-color: #fff;
  }

  :global(body[data-theme="glass"]) .widget-dropdown {
    background: var(--glass-surface-strong);
    backdrop-filter: blur(22px);
    border-color: var(--glass-border-strong);
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .dropdown-item:hover {
    background: rgba(255, 255, 255, 0.12);
  }

  :global(body[data-theme="glass"]) .dropdown-label {
    color: var(--glass-muted);
  }

  :global(body[data-theme="glass"]) .dropdown-select {
    background: rgba(255, 255, 255, 0.12);
    color: rgba(245, 248, 255, 0.92);
    border-color: var(--glass-border);
  }

  :global(body[data-theme="glass"]) .dropdown-select option {
    background: rgba(16, 18, 28, 0.95);
    color: rgba(240, 243, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .dropdown-color-option.active {
    border-color: color-mix(in srgb, var(--accent-color) 70%, #ffffff 30%);
  }
</style>
