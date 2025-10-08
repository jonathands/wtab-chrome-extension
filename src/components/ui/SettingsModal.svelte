<script>
  import { createEventDispatcher } from 'svelte';
  import {
    theme,
    accentColor,
    fontFamily,
    backgroundCategory,
    backgroundUrl,
    backgroundMode,
    backgroundColor,
    backgroundGradient,
    snapToGrid,
    saveSettings,
    getCurrentBackgroundUrl
  } from '../../lib/stores/settings.js';
  import { widgets } from '../../lib/stores/widgets.js';
  import { GRADIENT_PRESETS } from '../../lib/utils/helpers.js';
  import Swal from 'sweetalert2';

  const dispatch = createEventDispatcher();
  const gradientOptions = GRADIENT_PRESETS;

  let activeTab = 'main';
  let localTheme = $theme;
  let localAccent = $accentColor;
  let localFont = $fontFamily;
  let localBgCategory = $backgroundCategory;
  let localBgUrl = $backgroundUrl;
  let localBgMode = $backgroundMode;
  let localBgColor = $backgroundColor;
  let localBgGradient = $backgroundGradient || gradientOptions[0]?.id || 'sunset';
  let localSnapToGrid = $snapToGrid;

  function getSettingsSnapshot() {
    let snapshot = {};
    theme.subscribe(v => snapshot.theme = v)();
    accentColor.subscribe(v => snapshot.accentColor = v)();
    fontFamily.subscribe(v => snapshot.fontFamily = v)();
    backgroundCategory.subscribe(v => snapshot.backgroundCategory = v)();
    backgroundUrl.subscribe(v => snapshot.backgroundUrl = v)();
    backgroundMode.subscribe(v => snapshot.backgroundMode = v)();
    backgroundColor.subscribe(v => snapshot.backgroundColor = v)();
    backgroundGradient.subscribe(v => snapshot.backgroundGradient = v)();
    snapToGrid.subscribe(v => snapshot.snapToGrid = v)();
    showButtons.subscribe(v => snapshot.showButtons = v)();
    return snapshot;
  }

  function getWidgetsSnapshot() {
    let value;
    widgets.subscribe(w => value = w)();
    return value || [];
  }

  function downloadJson(filename, data) {
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export file', err);
    }
  }

  function handleExportSettings() {
    const snapshot = getSettingsSnapshot();
    downloadJson(`neo-tab-settings-${new Date().toISOString().slice(0,10)}.json`, snapshot);
  }

  function handleExportWidgets() {
    const snapshot = getWidgetsSnapshot();
    downloadJson(`neo-tab-widgets-${new Date().toISOString().slice(0,10)}.json`, snapshot);
  }

  async function handleSave() {
    await saveSettings({
      theme: localTheme,
      accentColor: localAccent,
      fontFamily: localFont,
      backgroundCategory: localBgCategory,
      backgroundUrl: localBgUrl,
      backgroundMode: localBgMode,
      backgroundColor: localBgColor,
      backgroundGradient: localBgGradient,
      snapToGrid: localSnapToGrid
    });
    dispatch('close');
  }

  function handleSaveCurrentBackground() {
    const currentUrl = getCurrentBackgroundUrl();
    if (currentUrl) {
      localBgUrl = currentUrl;
      localBgMode = 'customImage';
    }
  }

  function handleCancel() {
    dispatch('close');
  }

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) {
      dispatch('close');
    }
  }

  function selectTheme(themeValue) {
    localTheme = themeValue;
  }

  function selectBackgroundMode(mode) {
    localBgMode = mode;
  }

  function handleColorInput(event) {
    localBgColor = event.target.value;
  }

  function handleColorTextInput(event) {
    localBgColor = event.target.value;
  }

  function selectGradient(id) {
    localBgGradient = id;
  }

  async function handleResetWidgets() {
    const result = await Swal.fire({
      title: 'Reset All Widgets?',
      text: 'This will permanently delete all your widgets. This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f44336',
      cancelButtonColor: '#999',
      confirmButtonText: 'Reset All',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      // Clear all widgets
      widgets.set([]);
      if (chrome.storage?.local) {
        await chrome.storage.local.set({ widgets: [] });
      }
      if (chrome.storage?.sync) {
        await chrome.storage.sync.set({ widgets: [] });
      }

      await Swal.fire({
        title: 'Widgets Deleted',
        text: 'All widgets have been removed.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
    }
  }
</script>

<svelte:window on:keydown={(e) => {
  if (e.key === 'Escape') dispatch('close');
  if (e.key === 'Enter') handleSave();
}} />

<div class="modal" on:click={handleBackdropClick}>
  <div class="modal-content" role="document">
    <div class="modal-header">
      <h2>Settings</h2>
      <button class="close-btn" on:click={handleCancel}>×</button>
    </div>

    <div class="tab-bar" role="tablist" aria-label="Settings sections">
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 'main'}
        role="tab"
        aria-selected={activeTab === 'main'}
        on:click={() => activeTab = 'main'}
      >
        Main
      </button>
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 'maintenance'}
        role="tab"
        aria-selected={activeTab === 'maintenance'}
        on:click={() => activeTab = 'maintenance'}
      >
        Debug & Maintenance
      </button>
    </div>

    <div class="modal-body">
      {#if activeTab === 'main'}
        <div class="main-panel">
          <div class="theme-selector">
            <div class="theme-selector-label">Theme Style</div>
            <div class="theme-options" role="group" aria-label="Theme selection">
              <button
                type="button"
                class="theme-option"
                class:active={localTheme === 'light'}
                on:click={() => selectTheme('light')}
                aria-pressed={localTheme === 'light'}
              >
                <div class="theme-option-label">Light</div>
                <div class="theme-option-preview light"></div>
              </button>
              <button
                type="button"
                class="theme-option"
                class:active={localTheme === 'dark'}
                on:click={() => selectTheme('dark')}
                aria-pressed={localTheme === 'dark'}
              >
                <div class="theme-option-label">Dark</div>
                <div class="theme-option-preview dark"></div>
              </button>
              <button
                type="button"
                class="theme-option"
                class:active={localTheme === 'glass'}
                on:click={() => selectTheme('glass')}
                aria-pressed={localTheme === 'glass'}
              >
                <div class="theme-option-label">Glass</div>
                <div class="theme-option-preview glass"></div>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label for="accentColor">Accent Color</label>
            <select id="accentColor" bind:value={localAccent}>
              <option value="blue">Blue</option>
              <option value="green">Green</option>
              <option value="purple">Purple</option>
              <option value="red">Red</option>
              <option value="orange">Orange</option>
              <option value="pink">Pink</option>
              <option value="teal">Teal</option>
            </select>
          </div>

          <div class="form-group">
            <label for="fontFamily">Font Family</label>
            <select id="fontFamily" bind:value={localFont}>
              <option value="system">System Default</option>
              <option value="arial">Arial</option>
              <option value="helvetica">Helvetica</option>
              <option value="georgia">Georgia</option>
              <option value="times">Times New Roman</option>
              <option value="courier">Courier New</option>
              <option value="verdana">Verdana</option>
              <option value="comic">Comic Sans MS</option>
              <option value="roboto">Roboto</option>
            </select>
          </div>

          <div class="form-group">
            <div class="form-label">Background Style</div>
            <div class="background-mode-options" role="group" aria-label="Background style selection">
              <button
                type="button"
                class="background-mode-option"
                class:active={localBgMode === 'random'}
                on:click={() => selectBackgroundMode('random')}
              >
                Random Images
              </button>
              <button
                type="button"
                class="background-mode-option"
                class:active={localBgMode === 'customImage'}
                on:click={() => selectBackgroundMode('customImage')}
              >
                Custom Image
              </button>
              <button
                type="button"
                class="background-mode-option"
                class:active={localBgMode === 'solid'}
                on:click={() => selectBackgroundMode('solid')}
              >
                Solid Color
              </button>
              <button
                type="button"
                class="background-mode-option"
                class:active={localBgMode === 'gradient'}
                on:click={() => selectBackgroundMode('gradient')}
              >
                Gradient
              </button>
            </div>
          </div>

          {#if localBgMode === 'random'}
            <div class="form-group nested">
              <label for="backgroundCategory">Random Image Category</label>
              <select id="backgroundCategory" bind:value={localBgCategory}>
                <option value="nature">Nature</option>
                <option value="city">City</option>
                <option value="minimal">Minimal</option>
                <option value="abstract">Abstract</option>
                <option value="mountains">Mountains</option>
                <option value="ocean">Ocean</option>
                <option value="space">Space</option>
                <option value="architecture">Architecture</option>
              </select>
              <div class="hint">A new photo is fetched from this category.</div>
            </div>
          {:else if localBgMode === 'customImage'}
            <div class="form-group nested">
              <label for="backgroundUrl">Image URL</label>
              <div class="background-url-group">
                <input
                  id="backgroundUrl"
                  type="text"
                  bind:value={localBgUrl}
                  placeholder="https://example.com/image.jpg"
                />
                <button
                  type="button"
                  class="btn-save-current"
                  on:click={handleSaveCurrentBackground}
                  title="Use current background"
                >
                  <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                </button>
              </div>
              <div class="hint">Paste any direct image URL. We’ll use it as the background.</div>
            </div>
          {:else if localBgMode === 'solid'}
            <div class="form-group nested">
              <div class="form-label">Color</div>
              <div class="solid-color-picker">
                <input type="color" value={localBgColor} on:input={handleColorInput} aria-label="Pick background color" />
                <input
                  type="text"
                  value={localBgColor}
                  on:input={handleColorTextInput}
                  aria-label="Background color value"
                />
              </div>
              <div class="hint">Pick any hex color to fill the entire background.</div>
            </div>
          {:else if localBgMode === 'gradient'}
            <div class="form-group nested">
              <div class="form-label">Gradient Preset</div>
              <div class="gradient-options">
                {#each gradientOptions as gradient}
                  <button
                    type="button"
                    class="gradient-option"
                    class:active={localBgGradient === gradient.id}
                    style={`background: ${gradient.value};`}
                    on:click={() => selectGradient(gradient.id)}
                    title={gradient.name}
                  >
                    <span>{gradient.name}</span>
                  </button>
                {/each}
              </div>
            </div>
          {/if}
        </div>
      {:else}
        <div class="maintenance-panel">
          <div class="form-group toggle-group">
            <div class="form-label">Snap to Grid</div>
            <label class="switch">
              <input type="checkbox" bind:checked={localSnapToGrid} aria-label="Toggle snap to grid" />
              <span class="slider"></span>
            </label>
            <div class="hint">Align widgets to a 5×5 pixel grid and show a subtle overlay.</div>
          </div>

          <div class="export-group">
            <h3>Export</h3>
            <div class="export-buttons">
              <button class="btn-export" on:click={handleExportSettings}>Export settings</button>
              <button class="btn-export" on:click={handleExportWidgets}>Export widgets</button>
            </div>
            <p class="hint">Downloads JSON snapshots you can store for safekeeping.</p>
          </div>

          <div class="danger-zone">
            <h3>Reset Widgets</h3>
            <p class="danger-hint">Need a clean slate? This permanently removes every widget.</p>
            <button class="btn-reset" on:click={handleResetWidgets}>Reset All Widgets</button>
          </div>
        </div>
      {/if}

      <div class="button-group">
        <button class="btn-cancel" on:click={handleCancel}>Cancel</button>
        <button class="btn-save" on:click={handleSave}>Save</button>
      </div>
    </div>
  </div>
</div>

<style>
  .modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2000;
  }

  .modal-content {
    background: rgba(255, 255, 255, 0.95);
    border-radius: 10px;
    width: 90%;
    max-width: 500px;
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    overflow: hidden;
  }

  .modal-header {
    background: rgba(0, 0, 0, 0.05);
    padding: 15px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }

  .modal-header h2 {
    margin: 0;
    color: #333;
    font-size: 18px;
    font-weight: 600;
    flex: 1;
    text-align: center;
  }

  .close-btn {
    background: none;
    border: none;
    color: #666;
    cursor: pointer;
    font-size: 28px;
    line-height: 1;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: all 0.2s;
  }

  .close-btn:hover {
    background: rgba(0, 0, 0, 0.1);
    color: #333;
  }

  .modal-body {
    padding: 30px;
    max-height: 70vh;
    overflow-y: auto;
  }

  .main-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .theme-selector {
    margin-bottom: 20px;
  }

  .theme-selector-label {
    display: block;
    margin-bottom: 10px;
    font-weight: bold;
    color: #333;
  }

  .theme-options {
    display: flex;
    gap: 10px;
  }

  .theme-option {
    flex: 1;
    padding: 15px;
    border: 2px solid #ddd;
    border-radius: 5px;
    cursor: pointer;
    text-align: center;
    transition: all 0.3s;
    background: #f9f9f9;
    font-family: inherit;
    font-size: inherit;
  }

  .theme-option:hover {
    border-color: var(--accent-color);
  }

  .theme-option.active {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 15%, white);
  }

  .theme-option-label {
    font-weight: bold;
    margin-bottom: 5px;
    color: #333;
  }

  .theme-option-preview {
    width: 100%;
    height: 30px;
    border-radius: 3px;
    margin-top: 5px;
  }

  .theme-option-preview.light {
    background: linear-gradient(135deg, #fff 50%, #f5f5f5 50%);
  }

  .theme-option-preview.dark {
    background: linear-gradient(135deg, #1a1a1a 50%, #333 50%);
  }

  .theme-option-preview.glass {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.3) 50%, rgba(255, 255, 255, 0.1) 50%);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }

  .form-group {
    margin-bottom: 20px;
  }

  .form-group label,
  .form-group .form-label {
    display: block;
    margin-bottom: 5px;
    color: #333;
    font-weight: bold;
  }

  .form-group select,
  .form-group input[type="text"] {
    width: 100%;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 5px;
    font-size: 14px;
    background: white;
  }

  .form-group select {
    cursor: pointer;
  }

  .form-group.nested {
    margin-top: -10px;
    padding: 12px;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.02);
  }

  .background-mode-options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 10px;
  }

  .background-mode-option {
    padding: 12px 16px;
    border-radius: 10px;
    border: 1px solid #ddd;
    background: #fafafa;
    font-weight: 600;
    font-size: 13px;
    color: #444;
    cursor: pointer;
    transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s, background 0.2s;
  }

  .background-mode-option:hover {
    transform: translateY(-1px);
    border-color: color-mix(in srgb, var(--accent-color) 40%, #ddd 60%);
  }

  .background-mode-option.active {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 18%, #ffffff 82%);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
    color: #1a1a1a;
  }

  .background-url-group {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .background-url-group input {
    flex: 1;
  }

  .btn-save-current {
    padding: 10px;
    background: var(--accent-color);
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .btn-save-current svg {
    width: 20px;
    height: 20px;
  }

  .btn-save-current:hover {
    opacity: 0.9;
  }

  .solid-color-picker {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .solid-color-picker input[type="color"] {
    width: 48px;
    height: 48px;
    padding: 0;
    border: none;
    border-radius: 12px;
    background: none;
    cursor: pointer;
  }

  .solid-color-picker input[type="text"] {
    flex: 1;
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    text-transform: uppercase;
  }

  .gradient-options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 12px;
  }

  .gradient-option {
    position: relative;
    padding: 18px 16px;
    border-radius: 12px;
    border: 2px solid transparent;
    color: #fff;
    text-align: left;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
  }

  .gradient-option span {
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
    display: block;
  }

  .gradient-option:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  }

  .gradient-option.active {
    border-color: rgba(255, 255, 255, 0.85);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
  }

  .tab-bar {
    display: flex;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }

  .tab-btn {
    flex: 1;
    padding: 12px 0;
    border: none;
    background: transparent;
    font-weight: 600;
    color: #666;
    cursor: pointer;
    transition: color 0.2s, background 0.2s, box-shadow 0.2s;
  }

  .tab-btn:hover {
    color: var(--accent-color);
  }

  .tab-btn.active {
    color: var(--accent-color);
    box-shadow: inset 0 -3px 0 var(--accent-color);
    background: rgba(0, 0, 0, 0.02);
  }

  .maintenance-panel {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .export-group {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .export-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .btn-export {
    padding: 10px 16px;
    border-radius: 8px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    background: rgba(0, 0, 0, 0.04);
    cursor: pointer;
    font-weight: 600;
    font-size: 13px;
    color: #444;
    transition: transform 0.2s, background 0.2s;
  }

  .btn-export:hover {
    transform: translateY(-1px);
    background: rgba(0, 0, 0, 0.08);
  }

  .toggle-group {
    display: grid;
    grid-template-columns: auto auto;
    align-items: center;
    gap: 12px;
  }

  .toggle-group .hint {
    grid-column: 1 / -1;
    margin: 0;
  }

  .switch {
    position: relative;
    display: inline-flex;
    width: 46px;
    height: 26px;
  }

  .switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 999px;
    transition: background 0.2s;
  }

  .slider::before {
    position: absolute;
    content: '';
    height: 20px;
    width: 20px;
    left: 3px;
    top: 3px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  }

  .switch input:checked + .slider {
    background: var(--accent-color);
  }

  .switch input:checked + .slider::before {
    transform: translateX(20px);
  }

  .danger-hint {
    margin: 0 0 10px;
    font-size: 13px;
    color: #666;
  }

  .hint {
    margin-top: 5px;
    font-size: 12px;
    color: #999;
  }

  .button-group {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
  }

  button {
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
  }

  .btn-save {
    background: var(--accent-color);
    color: #fff;
  }

  .btn-cancel {
    background: #f44336;
    color: #fff;
  }

  .danger-zone {
    margin-top: 30px;
    padding-top: 20px;
    border-top: 2px solid #f44336;
  }

  .danger-zone h3 {
    margin: 0 0 15px 0;
    color: #f44336;
    font-size: 16px;
  }

  .btn-reset {
    width: 100%;
    padding: 12px 20px;
    background: #fff;
    color: #f44336;
    border: 2px solid #f44336;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    transition: all 0.2s;
  }

  .btn-reset:hover {
    background: #f44336;
    color: #fff;
  }

  /* Dark theme support */
  :global(body[data-theme="dark"]) .modal-content {
    background: rgba(30, 30, 30, 0.95);
  }

  :global(body[data-theme="dark"]) .modal-header {
    background: rgba(0, 0, 0, 0.3);
    border-bottom-color: rgba(255, 255, 255, 0.1);
  }

  :global(body[data-theme="dark"]) .modal-header h2 {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .close-btn {
    color: #999;
  }

  :global(body[data-theme="dark"]) .close-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .theme-selector-label,
  :global(body[data-theme="dark"]) .form-group label,
  :global(body[data-theme="dark"]) .form-group .form-label {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .theme-option {
    background: rgba(50, 50, 50, 0.5);
    border-color: #555;
  }

  :global(body[data-theme="dark"]) .tab-btn {
    color: #b5b5b5;
  }

  :global(body[data-theme="dark"]) .tab-btn.active {
    color: var(--accent-color);
    background: rgba(255, 255, 255, 0.05);
    box-shadow: inset 0 -3px 0 color-mix(in srgb, var(--accent-color) 75%, #000 25%);
  }

  :global(body[data-theme="dark"]) .theme-option:hover {
    background: rgba(60, 60, 60, 0.6);
  }

  :global(body[data-theme="dark"]) .theme-option.active {
    background: rgba(70, 70, 70, 0.7);
  }

  :global(body[data-theme="dark"]) .theme-option-label {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .form-group select,
  :global(body[data-theme="dark"]) .form-group input[type="text"] {
    background: rgba(50, 50, 50, 0.5);
    border-color: #555;
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .background-mode-option {
    border-color: rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.05);
    color: #d0d0d0;
  }

  :global(body[data-theme="dark"]) .background-mode-option.active {
    background: color-mix(in srgb, var(--accent-color) 25%, rgba(0, 0, 0, 0.6));
    color: #fff;
  }

  :global(body[data-theme="dark"]) .form-group.nested {
    background: rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .background-url-group input,
  :global(body[data-theme="dark"]) .solid-color-picker input[type="text"] {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.12);
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .hint {
    color: #777;
  }

  :global(body[data-theme="dark"]) .btn-export {
    border-color: rgba(255, 255, 255, 0.15);
    background: rgba(255, 255, 255, 0.08);
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .danger-hint {
    color: #888;
  }

  :global(body[data-theme="dark"]) .gradient-option {
    border-color: rgba(255, 255, 255, 0.2);
  }

  :global(body[data-theme="dark"]) .gradient-option.active {
    border-color: rgba(255, 255, 255, 0.9);
  }

  :global(body[data-theme="dark"]) .btn-reset {
    background: rgba(50, 50, 50, 0.5);
    color: #ff6b6b;
    border-color: #ff6b6b;
  }

  :global(body[data-theme="dark"]) .btn-reset:hover {
    background: #ff6b6b;
    color: #fff;
  }

  /* Glass theme support */
  :global(body[data-theme="glass"]) .modal-content {
    background: rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }

  :global(body[data-theme="glass"]) .modal-header {
    background: rgba(255, 255, 255, 0.1);
    border-bottom-color: rgba(255, 255, 255, 0.2);
  }

  :global(body[data-theme="glass"]) .modal-header h2 {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .close-btn {
    color: rgba(255, 255, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .close-btn:hover {
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .theme-selector-label,
  :global(body[data-theme="glass"]) .form-group label,
  :global(body[data-theme="glass"]) .form-group .form-label {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .theme-option {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.3);
  }

  :global(body[data-theme="glass"]) .tab-btn {
    color: rgba(255, 255, 255, 0.75);
  }

  :global(body[data-theme="glass"]) .tab-btn.active {
    color: #fff;
    background: rgba(255, 255, 255, 0.2);
    box-shadow: inset 0 -3px 0 rgba(255, 255, 255, 0.7);
  }

  :global(body[data-theme="glass"]) .theme-option:hover {
    background: rgba(255, 255, 255, 0.25);
  }

  :global(body[data-theme="glass"]) .theme-option.active {
    background: rgba(255, 255, 255, 0.35);
  }

  :global(body[data-theme="glass"]) .theme-option-label {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .form-group select,
  :global(body[data-theme="glass"]) .form-group input[type="text"] {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.3);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .background-mode-option {
    border-color: rgba(255, 255, 255, 0.25);
    background: rgba(255, 255, 255, 0.18);
    color: rgba(255, 255, 255, 0.85);
  }

  :global(body[data-theme="glass"]) .background-mode-option.active {
    background: rgba(255, 255, 255, 0.35);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .form-group.nested {
    background: rgba(255, 255, 255, 0.18);
  }

  :global(body[data-theme="glass"]) .background-url-group input,
  :global(body[data-theme="glass"]) .solid-color-picker input[type="text"] {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.3);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .form-group select option {
    background: rgba(30, 30, 30, 0.95);
    color: #e0e0e0;
  }

  :global(body[data-theme="glass"]) .hint {
    color: rgba(255, 255, 255, 0.7);
  }

  :global(body[data-theme="glass"]) .btn-export {
    border-color: rgba(255, 255, 255, 0.25);
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.9);
  }

  :global(body[data-theme="glass"]) .danger-hint {
    color: rgba(255, 255, 255, 0.75);
  }

  :global(body[data-theme="glass"]) .gradient-option {
    border-color: rgba(255, 255, 255, 0.35);
  }

  :global(body[data-theme="glass"]) .gradient-option.active {
    border-color: rgba(255, 255, 255, 0.9);
  }

  :global(body[data-theme="glass"]) .btn-reset {
    background: rgba(255, 255, 255, 0.2);
    color: #ff6b6b;
    border-color: #ff6b6b;
  }

  :global(body[data-theme="glass"]) .btn-reset:hover {
    background: #ff6b6b;
    color: #fff;
  }
</style>
