<script>
  import { createEventDispatcher } from 'svelte';
  import { get } from 'svelte/store';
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
    showButtons,
    forceDebugOutlines,
    saveSettings,
    getCurrentBackgroundUrl
  } from '../../lib/stores/settings.js';
  import {
    widgets,
    savedLayouts,
    saveLayoutSnapshot,
    applyLayoutSnapshot,
    deleteLayoutSnapshot
  } from '../../lib/stores/widgets.js';
  import { GRADIENT_PRESETS, resetBackgroundCache, isValidUrl } from '../../lib/utils/helpers.js';
  import { ACCENT_OPTIONS, DEFAULT_ACCENT_HEX } from '../../lib/utils/accentPalette.js';
  import Swal from 'sweetalert2';

  const dispatch = createEventDispatcher();
  const gradientOptions = GRADIENT_PRESETS;
  const accentOptions = ACCENT_OPTIONS;
  const defaultAccentHex = DEFAULT_ACCENT_HEX;

  function normalizeHexColor(input) {
    if (typeof input !== 'string') return '';
    let value = input.trim();
    if (!value) return '';
    if (!value.startsWith('#')) value = `#${value}`;
    value = value.toUpperCase();

    if (/^#([0-9A-F]{6})$/.test(value)) {
      return value;
    }

    const shorthand = value.match(/^#([0-9A-F]{3})$/);
    if (shorthand) {
      const [r, g, b] = shorthand[1].split('');
      return `#${r}${r}${g}${g}${b}${b}`;
    }

    return '';
  }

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
  let localForceDebugOutlines = $forceDebugOutlines;
  let gradientEditorValue = resolveGradient(localBgGradient);
  let customAccent = normalizeHexColor(localAccent) || defaultAccentHex;
  if (!localAccent.startsWith('#')) {
    const presetMatch = accentOptions.find(option => option.id === localAccent);
    customAccent = presetMatch?.value || customAccent;
  }
  let customAccentText = customAccent;

  $: isCustomAccent = localAccent.startsWith('#');
  $: selectedAccentColor = isCustomAccent
    ? normalizeHexColor(localAccent) || customAccent
    : (accentOptions.find(option => option.id === localAccent)?.value || customAccent);
  $: customAccentValid = !isCustomAccent || !!normalizeHexColor(customAccentText);
  $: if (isCustomAccent) {
    const normalized = normalizeHexColor(localAccent);
    if (normalized && normalized !== customAccent) {
      customAccent = normalized;
      customAccentText = normalized;
    }
  }

  function resolveGradient(value) {
    const preset = gradientOptions.find(item => item.id === value);
    return preset ? preset.value : value;
  }

  function getSettingsSnapshot() {
    return {
      theme: get(theme),
      accentColor: get(accentColor),
      fontFamily: get(fontFamily),
      backgroundCategory: get(backgroundCategory),
      backgroundUrl: get(backgroundUrl),
      backgroundMode: get(backgroundMode),
      backgroundColor: get(backgroundColor),
      backgroundGradient: get(backgroundGradient),
      snapToGrid: get(snapToGrid),
      showButtons: get(showButtons),
      forceDebugOutlines: get(forceDebugOutlines)
    };
  }

  function getWidgetsSnapshot() {
    return get(widgets) || [];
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

  function formatLayoutDate(timestamp) {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return timestamp;
    return date.toLocaleString();
  }

  async function handleSaveLayoutSnapshot() {
    const defaultName = `Layout – ${new Date().toLocaleString()}`;
    const result = await Swal.fire({
      title: 'Save current layout',
      input: 'text',
      inputLabel: 'Layout name',
      inputValue: defaultName,
      showCancelButton: true,
      confirmButtonText: 'Save layout',
      inputPlaceholder: 'e.g. Focus setup'
    });

    if (!result.isConfirmed) return;

    const name = (result.value || defaultName).trim();

    await saveLayoutSnapshot(name);

    await Swal.fire({
      title: 'Layout saved',
      icon: 'success',
      timer: 1600,
      showConfirmButton: false
    });
  }

  async function handleApplyLayoutSnapshot(id) {
    const layout = $savedLayouts.find(item => item.id === id);
    if (!layout) return;

    const result = await Swal.fire({
      title: `Load “${layout.name}”?`,
      text: 'This will replace your current widgets with the saved layout.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Load layout',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    await applyLayoutSnapshot(id);

    await Swal.fire({
      title: 'Layout loaded',
      icon: 'success',
      timer: 1500,
      showConfirmButton: false
    });
  }

  async function handleDeleteLayoutSnapshot(id) {
    const layout = $savedLayouts.find(item => item.id === id);
    if (!layout) return;

    const result = await Swal.fire({
      title: `Delete “${layout.name}”?`,
      text: 'This saved layout will be removed permanently.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f44336',
      cancelButtonColor: '#999',
      confirmButtonText: 'Delete layout',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    await deleteLayoutSnapshot(id);

    await Swal.fire({
      title: 'Layout deleted',
      icon: 'success',
      timer: 1400,
      showConfirmButton: false
    });
  }

  async function handleSave() {
    // Validate background URL if in custom image mode
    if (localBgMode === 'customImage' && localBgUrl && !isValidUrl(localBgUrl)) {
      await Swal.fire({
        title: 'Invalid URL',
        text: 'Please enter a valid image URL starting with http:// or https://',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }

    // Reset background cache to force reapply
    resetBackgroundCache();

    await saveSettings({
      theme: localTheme,
      accentColor: localAccent.startsWith('#')
        ? normalizeHexColor(localAccent) || defaultAccentHex
        : localAccent,
      fontFamily: localFont,
      backgroundCategory: localBgCategory,
      backgroundUrl: localBgUrl,
      backgroundMode: localBgMode,
      backgroundColor: localBgColor,
      backgroundGradient: localBgGradient,
      snapToGrid: localSnapToGrid,
      forceDebugOutlines: localForceDebugOutlines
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

  function selectAccent(id) {
    localAccent = id;
    const presetMatch = accentOptions.find(option => option.id === id);
    if (presetMatch?.value) {
      customAccent = presetMatch.value;
      customAccentText = presetMatch.value;
    }
  }

  function selectCustomAccent() {
    const normalized = normalizeHexColor(customAccent) || defaultAccentHex;
    customAccent = normalized;
    customAccentText = normalized;
    localAccent = normalized;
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
    gradientEditorValue = resolveGradient(id);
  }

  function handleGradientInput(event) {
    const value = event.target.value;
    gradientEditorValue = value;
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      localBgGradient = gradientOptions[0]?.id || 'sunset';
      gradientEditorValue = resolveGradient(localBgGradient);
    } else {
      localBgGradient = trimmed;
    }
  }

  function handleCustomAccentInput(event) {
    const value = event.target.value;
    customAccent = value;
    customAccentText = value;
    localAccent = value;
  }

  function handleCustomAccentTextInput(event) {
    const value = event.target.value;
    customAccentText = value;
    const normalized = normalizeHexColor(value);
    if (normalized) {
      customAccent = normalized;
      localAccent = normalized;
    }
  }

  function handleCustomAccentTextBlur() {
    const normalized = normalizeHexColor(customAccentText);
    if (normalized) {
      customAccent = normalized;
      customAccentText = normalized;
      localAccent = normalized;
    }
  }

  $: if (localBgMode !== 'gradient') {
    gradientEditorValue = resolveGradient(localBgGradient);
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

          <div class="form-group accent-group">
            <div class="form-label">Accent Color</div>
            <div class="accent-option-grid" role="group" aria-label="Accent color selection">
              {#each accentOptions as option}
                <button
                  type="button"
                  class="accent-option"
                  class:active={localAccent === option.id}
                  style={`--accent-chip-color:${option.value}`}
                  aria-pressed={localAccent === option.id}
                  on:click={() => selectAccent(option.id)}
                >
                  <span class="accent-chip" aria-hidden="true"></span>
                  <span class="accent-label">{option.label}</span>
                </button>
              {/each}

              <div class="accent-custom">
                <button
                  type="button"
                  class="accent-option"
                  class:active={isCustomAccent}
                  style={`--accent-chip-color:${customAccent}`}
                  aria-pressed={isCustomAccent}
                  on:click={selectCustomAccent}
                >
                  <span class="accent-chip" aria-hidden="true"></span>
                  <span class="accent-label">Custom</span>
                </button>

                {#if isCustomAccent}
                  <div class="accent-custom-controls">
                    <input
                      type="color"
                      class="accent-color-picker"
                      aria-label="Pick custom accent color"
                      value={customAccent}
                      on:input={handleCustomAccentInput}
                    />
                    <input
                      type="text"
                      class="accent-hex-input"
                      aria-label="Enter custom accent hex value"
                      placeholder="#RRGGBB"
                      bind:value={customAccentText}
                      on:input={handleCustomAccentTextInput}
                      on:blur={handleCustomAccentTextBlur}
                      class:invalid={isCustomAccent && !customAccentValid}
                      spellcheck={false}
                    />
                    {#if isCustomAccent && !customAccentValid}
                      <div class="accent-help-text">Use a hex color like #FFAA33</div>
                    {/if}
                  </div>
                {/if}
              </div>
            </div>

            <div class="accent-preview" aria-live="polite">
              <span class="accent-preview-dot" style={`--accent-preview-color:${selectedAccentColor}`} aria-hidden="true"></span>
              <span class="accent-preview-label">{selectedAccentColor}</span>
            </div>
          </div>

          <div class="form-group">
            <label for="fontFamily">Font Family</label>
            <select id="fontFamily" bind:value={localFont}>
              <option value="system">System Default</option>
              <option value="arial">Arial</option>
              <option value="inter">Inter</option>
              <option value="roboto">Roboto</option>
              <option value="open-sans">Open Sans</option>
              <option value="poppins">Poppins</option>
              <option value="montserrat">Montserrat</option>
              <option value="nunito">Nunito</option>
              <option value="lora">Lora</option>
              <option value="playfair-display">Playfair Display</option>
              <option value="merriweather">Merriweather</option>
              <option value="roboto-mono">Roboto Mono</option>
              <option value="source-code-pro">Source Code Pro</option>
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
              <div class="custom-gradient-editor">
                <label for="customGradient">Custom Gradient</label>
                <textarea
                  id="customGradient"
                  rows="3"
                  bind:value={gradientEditorValue}
                  on:input={handleGradientInput}
                  placeholder="e.g. linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)"
                ></textarea>
                <div
                  class="custom-gradient-preview"
                  style={`background: ${resolveGradient(localBgGradient)};`}
                  aria-hidden="true"
                ></div>
                <p class="hint">Enter any valid CSS gradient. Selecting a preset will update this field automatically.</p>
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

          <div class="form-group toggle-group">
            <div class="form-label">Force Outlines</div>
            <label class="switch">
              <input type="checkbox" bind:checked={localForceDebugOutlines} aria-label="Toggle debug outlines" />
              <span class="slider"></span>
            </label>
            <div class="hint">Overlay outlines on every element to debug spacing and layout issues.</div>
          </div>

          <div class="export-group">
            <h3>Export</h3>
            <div class="export-buttons">
              <button class="btn-export" on:click={handleExportSettings}>Export settings</button>
              <button class="btn-export" on:click={handleExportWidgets}>Export widgets</button>
            </div>
            <p class="hint">Downloads JSON snapshots you can store for safekeeping.</p>
          </div>

          <div class="saved-layouts">
            <div class="saved-layouts-header">
              <h3>Saved Layouts</h3>
              <button class="btn-export" on:click={handleSaveLayoutSnapshot}>Save current layout</button>
            </div>
            {#if $savedLayouts.length === 0}
              <p class="hint">No saved layouts yet. Capture your current setup to recall it later.</p>
            {:else}
              <ul class="layout-list">
                {#each $savedLayouts as layout (layout.id)}
                  <li class="layout-item">
                    <div class="layout-meta">
                      <span class="layout-name">{layout.name}</span>
                      <span class="layout-date">{formatLayoutDate(layout.createdAt)}</span>
                    </div>
                    <div class="layout-actions">
                      <button class="layout-btn" on:click={() => handleApplyLayoutSnapshot(layout.id)}>Load</button>
                      <button class="layout-btn danger" on:click={() => handleDeleteLayoutSnapshot(layout.id)}>Delete</button>
                    </div>
                  </li>
                {/each}
              </ul>
            {/if}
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

  .accent-group {
    gap: 12px;
  }

  .accent-option-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 12px;
  }

  .accent-option {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid rgba(36, 43, 64, 0.18);
    background: rgba(255, 255, 255, 0.88);
    font-weight: 600;
    font-size: 14px;
    color: #202332;
    cursor: pointer;
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  }

  .accent-option:hover {
    transform: translateY(-1px);
    border-color: color-mix(in srgb, var(--accent-color) 55%, #d2d7e2 45%);
    box-shadow: 0 8px 16px rgba(32, 35, 50, 0.12);
  }

  .accent-option.active {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 16%, #ffffff 84%);
    box-shadow: 0 12px 24px rgba(32, 35, 50, 0.18);
    color: #131624;
  }

  .accent-chip {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.65);
    background: var(--accent-chip-color, var(--accent-color));
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
    flex-shrink: 0;
  }

  .accent-custom {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .accent-custom-controls {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    align-items: center;
  }

  .accent-color-picker {
    width: 52px;
    height: 44px;
    border-radius: 10px;
    border: 1px solid rgba(36, 43, 64, 0.18);
    background: #fff;
    padding: 0;
    cursor: pointer;
  }

  .accent-hex-input {
    flex: 1;
    min-width: 120px;
    padding: 11px 12px;
    border-radius: 10px;
    border: 1px solid rgba(36, 43, 64, 0.18);
    font-size: 14px;
    font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    background: rgba(255, 255, 255, 0.98);
    color: #1f2333;
  }

  .accent-hex-input.invalid {
    border-color: #f35b5b;
    box-shadow: 0 0 0 3px rgba(243, 91, 91, 0.18);
  }

  .accent-help-text {
    font-size: 12px;
    color: #b24646;
    font-weight: 500;
  }

  .accent-preview {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 12px;
    background: rgba(32, 35, 50, 0.06);
    font-weight: 600;
    color: #131624;
    width: fit-content;
  }

  .accent-preview-dot {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--accent-preview-color, var(--accent-color));
    box-shadow: 0 0 15px rgba(0, 0, 0, 0.15);
    border: 2px solid rgba(255, 255, 255, 0.68);
  }

  .accent-preview-label {
    font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    letter-spacing: 0.02em;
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

  .custom-gradient-editor {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 16px;
  }

  .custom-gradient-editor textarea {
    width: 100%;
    border-radius: 10px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    padding: 10px 12px;
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 13px;
    resize: vertical;
    min-height: 80px;
    background: rgba(255, 255, 255, 0.95);
  }

  .custom-gradient-preview {
    width: 100%;
    height: 48px;
    border-radius: 10px;
    border: 1px solid rgba(0, 0, 0, 0.1);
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

  .saved-layouts {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .saved-layouts-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .layout-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .layout-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    padding: 12px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 10px;
    background: rgba(0, 0, 0, 0.03);
  }

  .layout-meta {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .layout-name {
    font-weight: 600;
    color: #333;
  }

  .layout-date {
    font-size: 11px;
    color: #777;
  }

  .layout-actions {
    display: flex;
    gap: 8px;
  }

  .layout-btn {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    background: rgba(0, 0, 0, 0.04);
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    color: #444;
    transition: background 0.2s, transform 0.2s, color 0.2s;
  }

  .layout-btn:hover {
    background: rgba(0, 0, 0, 0.08);
    transform: translateY(-1px);
  }

  .layout-btn.danger {
    border-color: #f44336;
    color: #f44336;
    background: rgba(244, 67, 54, 0.08);
  }

  .layout-btn.danger:hover {
    background: rgba(244, 67, 54, 0.15);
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

  :global(body[data-theme="dark"]) .accent-option {
    background: rgba(40, 42, 60, 0.65);
    border-color: rgba(120, 130, 170, 0.35);
    color: #e6e8f2;
  }

  :global(body[data-theme="dark"]) .accent-option:hover {
    border-color: color-mix(in srgb, var(--accent-color) 55%, rgba(120, 130, 170, 0.45) 45%);
    box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  }

  :global(body[data-theme="dark"]) .accent-option.active {
    background: color-mix(in srgb, var(--accent-color) 25%, rgba(14, 16, 28, 0.85));
    border-color: var(--accent-color);
    color: #f5f6ff;
  }

  :global(body[data-theme="dark"]) .accent-chip {
    border-color: rgba(255, 255, 255, 0.45);
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.35);
  }

  :global(body[data-theme="dark"]) .accent-color-picker {
    border-color: rgba(120, 130, 170, 0.35);
    background: rgba(26, 28, 40, 0.9);
  }

  :global(body[data-theme="dark"]) .accent-hex-input {
    background: rgba(26, 28, 40, 0.9);
    border-color: rgba(120, 130, 170, 0.35);
    color: #e6e8f2;
  }

  :global(body[data-theme="dark"]) .accent-preview {
    background: rgba(20, 22, 32, 0.85);
    color: #f5f6ff;
  }

  :global(body[data-theme="dark"]) .accent-help-text {
    color: #ff8c8c;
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

  :global(body[data-theme="dark"]) .layout-item {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.08);
  }

  :global(body[data-theme="dark"]) .layout-name {
    color: #f0f0f0;
  }

  :global(body[data-theme="dark"]) .layout-date {
    color: #bbb;
  }

  :global(body[data-theme="dark"]) .layout-btn {
    border-color: rgba(255, 255, 255, 0.15);
    background: rgba(255, 255, 255, 0.08);
    color: #f0f0f0;
  }

  :global(body[data-theme="dark"]) .layout-btn:hover {
    background: rgba(255, 255, 255, 0.12);
  }

  :global(body[data-theme="dark"]) .layout-btn.danger {
    border-color: rgba(255, 107, 107, 0.8);
    color: #ff9d9d;
    background: rgba(255, 107, 107, 0.15);
  }

  :global(body[data-theme="dark"]) .layout-btn.danger:hover {
    background: rgba(255, 107, 107, 0.22);
  }

  /* Glass theme support */
  :global(body[data-theme="glass"]) .modal-content {
    background: var(--glass-surface-strong);
    backdrop-filter: blur(24px);
    border: 1px solid var(--glass-border-strong);
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .modal-header {
    background: rgba(255, 255, 255, 0.06);
    border-bottom-color: var(--glass-border);
  }

  :global(body[data-theme="glass"]) .modal-header h2 {
    color: inherit;
  }

  :global(body[data-theme="glass"]) .close-btn {
    color: rgba(240, 243, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .close-btn:hover {
    background: rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .theme-selector-label,
  :global(body[data-theme="glass"]) .form-group label,
  :global(body[data-theme="glass"]) .form-group .form-label {
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .theme-option {
    background: var(--glass-surface);
    border-color: var(--glass-border);
  }

  :global(body[data-theme="glass"]) .tab-btn {
    color: rgba(235, 239, 255, 0.7);
  }

  :global(body[data-theme="glass"]) .tab-btn.active {
    color: rgba(255, 255, 255, 0.98);
    background: rgba(255, 255, 255, 0.12);
    box-shadow: inset 0 -3px 0 color-mix(in srgb, var(--accent-color) 60%, #ffffff 40%);
  }

  :global(body[data-theme="glass"]) .theme-option:hover {
    background: rgba(255, 255, 255, 0.12);
  }

  :global(body[data-theme="glass"]) .theme-option.active {
    background: rgba(255, 255, 255, 0.18);
  }

  :global(body[data-theme="glass"]) .theme-option-label {
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .form-group select,
  :global(body[data-theme="glass"]) .form-group input[type="text"] {
    background: rgba(255, 255, 255, 0.12);
    border-color: var(--glass-border);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .accent-option {
    background: rgba(255, 255, 255, 0.12);
    border-color: var(--glass-border);
    color: rgba(245, 248, 255, 0.92);
    backdrop-filter: blur(18px);
  }

  :global(body[data-theme="glass"]) .accent-option:hover {
    border-color: color-mix(in srgb, var(--accent-color) 55%, rgba(255, 255, 255, 0.35) 45%);
    background: rgba(255, 255, 255, 0.16);
    box-shadow: 0 10px 28px rgba(8, 12, 28, 0.35);
  }

  :global(body[data-theme="glass"]) .accent-option.active {
    background: rgba(255, 255, 255, 0.2);
    border-color: color-mix(in srgb, var(--accent-color) 65%, rgba(255, 255, 255, 0.35) 35%);
    color: rgba(255, 255, 255, 0.98);
  }

  :global(body[data-theme="glass"]) .accent-chip {
    border-color: rgba(255, 255, 255, 0.55);
    box-shadow: inset 0 0 0 1px rgba(8, 12, 28, 0.35);
  }

  :global(body[data-theme="glass"]) .accent-color-picker,
  :global(body[data-theme="glass"]) .accent-hex-input {
    border-color: var(--glass-border);
    background: rgba(14, 16, 24, 0.55);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .accent-preview {
    background: rgba(14, 16, 24, 0.52);
    box-shadow: 0 14px 32px rgba(8, 12, 28, 0.38);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .accent-help-text {
    color: rgba(252, 140, 140, 0.9);
  }

  :global(body[data-theme="glass"]) .background-mode-option {
    border-color: var(--glass-border);
    background: rgba(255, 255, 255, 0.08);
    color: rgba(240, 243, 255, 0.85);
  }

  :global(body[data-theme="glass"]) .background-mode-option.active {
    background: rgba(255, 255, 255, 0.16);
    color: rgba(255, 255, 255, 0.98);
  }

  :global(body[data-theme="glass"]) .form-group.nested {
    background: rgba(255, 255, 255, 0.08);
  }

  :global(body[data-theme="glass"]) .background-url-group input,
  :global(body[data-theme="glass"]) .solid-color-picker input[type="text"] {
    background: rgba(255, 255, 255, 0.12);
    border-color: var(--glass-border);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .form-group select option {
    background: rgba(16, 18, 28, 0.95);
    color: rgba(240, 243, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .hint {
    color: rgba(225, 229, 245, 0.72);
  }

  :global(body[data-theme="glass"]) .btn-export {
    border-color: var(--glass-border);
    background: rgba(255, 255, 255, 0.12);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .danger-hint {
    color: rgba(255, 132, 132, 0.85);
  }

  :global(body[data-theme="glass"]) .gradient-option {
    border-color: var(--glass-border);
  }

  :global(body[data-theme="glass"]) .gradient-option.active {
    border-color: color-mix(in srgb, var(--accent-color) 70%, #ffffff 30%);
  }

  :global(body[data-theme="glass"]) .btn-reset {
    background: rgba(255, 107, 107, 0.1);
    color: #ff8a8a;
    border-color: rgba(255, 107, 107, 0.6);
  }

  :global(body[data-theme="glass"]) .btn-reset:hover {
    background: #ff6b6b;
    color: #fff;
  }

  :global(body[data-theme="glass"]) .layout-item {
    background: var(--glass-surface);
    border-color: var(--glass-border);
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .layout-name {
    color: inherit;
  }

  :global(body[data-theme="glass"]) .layout-date {
    color: var(--glass-muted);
  }

  :global(body[data-theme="glass"]) .layout-btn {
    border-color: var(--glass-border);
    background: rgba(255, 255, 255, 0.12);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .layout-btn:hover {
    background: rgba(255, 255, 255, 0.18);
  }

  :global(body[data-theme="glass"]) .layout-btn.danger {
    border-color: rgba(255, 107, 107, 0.8);
    color: #ffb3b3;
    background: rgba(255, 107, 107, 0.16);
  }

  :global(body[data-theme="glass"]) .layout-btn.danger:hover {
    background: rgba(255, 107, 107, 0.26);
  }
</style>
