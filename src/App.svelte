<script>
  import { onMount } from 'svelte';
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
    toggleButtons,
    loadSettings
  } from './lib/stores/settings.js';
  import { widgets, loadWidgets, loadSavedLayouts } from './lib/stores/widgets.js';
  import { preloadCommonFonts, loadGoogleFont } from './lib/utils/fontConfig.js';
  import { applyBackground } from './lib/utils/helpers.js';
  import { ACCENT_MAP, DEFAULT_ACCENT_HEX } from './lib/utils/accentPalette.js';

  import TopBar from './components/layout/TopBar.svelte';
  import WidgetContainer from './components/layout/WidgetContainer.svelte';
  import SettingsModal from './components/ui/SettingsModal.svelte';
  import HelpModal from './components/ui/HelpModal.svelte';
  import AddItemModal from './components/ui/AddItemModal.svelte';
  import ShortcutsBar from './components/ui/ShortcutsBar.svelte';
  import Icon from './components/ui/Icon.svelte';

  let showSettings = false;
  let showHelp = false;
  let showAddItem = false;
  let addItemConfig = null;
  let showShortcutsBar = false;
  let altKeyTimer = null;

  onMount(async () => {
    preloadCommonFonts();
    await loadSettings();
    await loadWidgets();
    await loadSavedLayouts();

    applyBackground({
      mode: $backgroundMode,
      color: $backgroundColor,
      gradient: $backgroundGradient,
      category: $backgroundCategory,
      url: $backgroundUrl
    });
  });

  $: applyBackground({
    mode: $backgroundMode,
    color: $backgroundColor,
    gradient: $backgroundGradient,
    category: $backgroundCategory,
    url: $backgroundUrl
  });

  // Apply theme, accent, and font to body element
  function normalizeAccentHex(value) {
    if (typeof value !== 'string') return DEFAULT_ACCENT_HEX;
    let input = value.trim();
    if (!input) return DEFAULT_ACCENT_HEX;
    if (!input.startsWith('#')) input = `#${input}`;
    input = input.toUpperCase();
    if (/^#([0-9A-F]{6})$/.test(input)) {
      return input;
    }
    const shorthand = input.match(/^#([0-9A-F]{3})$/);
    if (shorthand) {
      const [r, g, b] = shorthand[1].split('');
      return `#${r}${r}${g}${g}${b}${b}`;
    }
    return DEFAULT_ACCENT_HEX;
  }

  function resolveAccentHex(accentValue) {
    if (typeof accentValue !== 'string') return DEFAULT_ACCENT_HEX;
    if (accentValue.startsWith('#')) {
      return normalizeAccentHex(accentValue);
    }
    return ACCENT_MAP[accentValue] || DEFAULT_ACCENT_HEX;
  }

  $: if (typeof document !== 'undefined') {
    const accentValue = $accentColor;
    const accentHex = resolveAccentHex(accentValue);
    const isCustomAccent = typeof accentValue === 'string' && accentValue.startsWith('#');
    const accentKey = isCustomAccent || !ACCENT_MAP[accentValue] ? 'custom' : accentValue;

    document.body.setAttribute('data-theme', $theme);
    document.body.setAttribute('data-accent', accentKey);
    document.body.setAttribute('data-font', $fontFamily);
    document.body.setAttribute('data-grid', $snapToGrid ? 'on' : 'off');
    document.body.setAttribute('data-debug-outline', $forceDebugOutlines ? 'on' : 'off');
    document.body.style.setProperty('--accent-color', accentHex);

    // Load Google font if needed
    loadGoogleFont($fontFamily);
  }

  function handleOpenSettings() {
    showSettings = true;
  }

  function handleOpenHelp() {
    showHelp = true;
  }

  function handleOpenAddItem(event) {
    addItemConfig = event.detail;
    showAddItem = true;
  }

  function handleCloseSettings() {
    showSettings = false;
  }

  function handleCloseAddItem() {
    showAddItem = false;
    addItemConfig = null;
  }

  const ALT_HOLD_DURATION_MS = 2000;

  function handleKeyDown(event) {
    if (event.key === 'Alt' && !altKeyTimer) {
      altKeyTimer = setTimeout(() => {
        showShortcutsBar = true;
      }, ALT_HOLD_DURATION_MS);
    }
  }

  function handleKeyUp(event) {
    if (event.key === 'Alt') {
      if (altKeyTimer) {
        clearTimeout(altKeyTimer);
        altKeyTimer = null;
      }
      showShortcutsBar = false;
    }
  }
</script>

<svelte:window on:keydown={handleKeyDown} on:keyup={handleKeyUp} />

<div class="app">
  <TopBar on:openSettings={handleOpenSettings} on:openHelp={handleOpenHelp} />
  <WidgetContainer on:openAddItem={handleOpenAddItem} />

  <button class="toggle-buttons-btn" on:click={toggleButtons} title="Toggle buttons">
    {#if $showButtons}
      <Icon name="eye-slash" size={24} />
    {:else}
      <Icon name="eye" size={24} />
    {/if}
  </button>

  {#if showSettings}
    <SettingsModal on:close={handleCloseSettings} />
  {/if}

  {#if showHelp}
    <HelpModal on:close={() => showHelp = false} />
  {/if}

  {#if showAddItem && addItemConfig}
    <AddItemModal config={addItemConfig} on:close={handleCloseAddItem} />
  {/if}

  <ShortcutsBar visible={showShortcutsBar} />
</div>

<style>
  :global(*) {
    box-sizing: border-box;
  }

  :global(:root) {
    --accent-color: #4CAF50;
    --font-family: Arial, sans-serif;
  }

  :global(body) {
    margin: 0;
    padding: 0;
    height: 100vh;
    font-family: var(--font-family);
    background-color: #000;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    overflow: hidden;
    scrollbar-width: thin;
    scrollbar-color: rgba(0, 0, 0, 0.3) transparent;
    position: relative;
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
  }

  :global(*::-webkit-scrollbar) {
    width: 10px;
    height: 10px;
  }

  :global(*::-webkit-scrollbar-track) {
    background: rgba(0, 0, 0, 0.1);
  }

  :global(*::-webkit-scrollbar-thumb) {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent-color) 80%, #ffffff 20%),
      color-mix(in srgb, var(--accent-color) 75%, #000000 25%)
    );
    border-radius: 999px;
    border: 2px solid rgba(255, 255, 255, 0.1);
  }

  :global(body[data-theme="dark"]) {
    scrollbar-color: color-mix(in srgb, var(--accent-color) 65%, #ffffff 35%) transparent;
  }

  :global(body[data-theme="dark"] *::-webkit-scrollbar-track) {
    background: rgba(255, 255, 255, 0.08);
  }

  :global(body[data-theme="dark"] *::-webkit-scrollbar-thumb) {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent-color) 70%, #ffffff 30%),
      color-mix(in srgb, var(--accent-color) 60%, #000000 40%)
    );
    border: 2px solid rgba(0, 0, 0, 0.35);
  }

  :global(body[data-theme="glass"]) {
    color-scheme: dark;
    color: rgba(245, 248, 255, 0.95);
    scrollbar-color: color-mix(in srgb, var(--accent-color) 70%, rgba(20, 24, 36, 1) 30%) transparent;
    --glass-surface: rgba(16, 18, 30, 0.55);
    --glass-surface-strong: rgba(10, 12, 22, 0.7);
    --glass-border: rgba(255, 255, 255, 0.16);
    --glass-border-strong: rgba(255, 255, 255, 0.22);
    --glass-hover: rgba(255, 255, 255, 0.18);
    --glass-muted: rgba(220, 225, 240, 0.78);
  }

  :global(body[data-theme="glass"] *::-webkit-scrollbar-track) {
    background: rgba(12, 14, 24, 0.5);
    backdrop-filter: blur(26px);
  }

  :global(body[data-theme="glass"] *::-webkit-scrollbar-thumb) {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent-color) 65%, rgba(12, 14, 24, 0.2) 35%),
      color-mix(in srgb, var(--accent-color) 55%, rgba(0, 0, 0, 0.35) 45%)
    );
    border: 2px solid rgba(255, 255, 255, 0.12);
  }

  :global(body[data-grid="on"])::before {
    content: '';
    position: fixed;
    inset: 0;
    pointer-events: none;
    background-image:
      linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
      linear-gradient(to right, rgba(0, 0, 0, 0.25) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0, 0, 0, 0.25) 1px, transparent 1px);
    background-size: 25px 25px, 25px 25px, 5px 5px, 5px 5px;
    mix-blend-mode: overlay;
    opacity: 0.34;
    z-index: 0;
  }

  :global(body[data-debug-outline="on"] .widget) {
    outline: 2px solid rgba(255, 0, 0, 0.6) !important;
    outline-offset: 2px !important;
  }

  :global(body[data-debug-outline="on"] .widget.hide-frame) {
    outline-style: dashed !important;
  }

  :global(body[data-debug-outline="on"] .widget-content) {
    outline: 1px solid rgba(255, 165, 0, 0.5) !important;
    outline-offset: -4px !important;
  }

  :global(body[data-accent="blue"]) { --accent-color: #2196F3; }
  :global(body[data-accent="green"]) { --accent-color: #4CAF50; }
  :global(body[data-accent="purple"]) { --accent-color: #9C27B0; }
  :global(body[data-accent="red"]) { --accent-color: #F44336; }
  :global(body[data-accent="orange"]) { --accent-color: #FF9800; }
  :global(body[data-accent="pink"]) { --accent-color: #E91E63; }
  :global(body[data-accent="teal"]) { --accent-color: #009688; }

  :global(body[data-font="system"]) { --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  :global(body[data-font="arial"]) { --font-family: Arial, sans-serif; }
  :global(body[data-font="inter"]) { --font-family: "Inter", system-ui, sans-serif; }
  :global(body[data-font="roboto"]) { --font-family: "Roboto", Arial, sans-serif; }
  :global(body[data-font="open-sans"]) { --font-family: "Open Sans", Arial, sans-serif; }
  :global(body[data-font="poppins"]) { --font-family: "Poppins", Arial, sans-serif; }
  :global(body[data-font="montserrat"]) { --font-family: "Montserrat", Arial, sans-serif; }
  :global(body[data-font="nunito"]) { --font-family: "Nunito", Arial, sans-serif; }
  :global(body[data-font="lora"]) { --font-family: "Lora", Georgia, serif; }
  :global(body[data-font="playfair-display"]) { --font-family: "Playfair Display", Georgia, serif; }
  :global(body[data-font="merriweather"]) { --font-family: "Merriweather", Georgia, serif; }
  :global(body[data-font="roboto-mono"]) { --font-family: "Roboto Mono", "Courier New", monospace; }
  :global(body[data-font="source-code-pro"]) { --font-family: "Source Code Pro", "Courier New", monospace; }

  /* Glass theme text shadows for all titles */
  :global(body[data-theme="glass"] h1),
  :global(body[data-theme="glass"] h2),
  :global(body[data-theme="glass"] h3),
  :global(body[data-theme="glass"] h4),
  :global(body[data-theme="glass"] h5),
  :global(body[data-theme="glass"] h6),
  :global(body[data-theme="glass"] .widget-title),
  :global(body[data-theme="glass"] .modal-header h2),
  :global(body[data-theme="glass"] .theme-selector-label),
  :global(body[data-theme="glass"] .form-group label) {
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  }

  .app {
    width: 100%;
    height: 100vh;
    position: relative;
    z-index: 1;
  }

  .toggle-buttons-btn {
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1));
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    transition: all 0.3s;
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    z-index: 999;
  }

  .toggle-buttons-btn:hover {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.2));
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
    transform: scale(1.05);
  }

  /* Glass theme support for toggle button */
  :global(body[data-theme="glass"]) .toggle-buttons-btn {
    background: var(--glass-surface);
    backdrop-filter: blur(26px);
    border: 1px solid var(--glass-border);
  }

  :global(body[data-theme="glass"]) .toggle-buttons-btn:hover {
    background: var(--glass-surface-strong);
    border-color: var(--glass-border-strong);
  }
</style>
