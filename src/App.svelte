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
    toggleButtons,
    loadSettings
  } from './lib/stores/settings.js';
  import { widgets, loadWidgets } from './lib/stores/widgets.js';
  import { preloadCommonFonts } from './lib/utils/fontConfig.js';
  import { applyBackground } from './lib/utils/helpers.js';

  import TopBar from './components/layout/TopBar.svelte';
  import WidgetContainer from './components/layout/WidgetContainer.svelte';
  import SettingsModal from './components/ui/SettingsModal.svelte';
  import AddItemModal from './components/ui/AddItemModal.svelte';

  let showSettings = false;
  let showAddItem = false;
  let addItemConfig = null;

  onMount(async () => {
    preloadCommonFonts();
    await loadSettings();
    await loadWidgets();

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
  $: if (typeof document !== 'undefined') {
    document.body.setAttribute('data-theme', $theme);
    document.body.setAttribute('data-accent', $accentColor);
    document.body.setAttribute('data-font', $fontFamily);
    document.body.setAttribute('data-grid', $snapToGrid ? 'on' : 'off');
  }

  function handleOpenSettings() {
    showSettings = true;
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
</script>

<div class="app">
  <TopBar on:openSettings={handleOpenSettings} />
  <WidgetContainer on:openAddItem={handleOpenAddItem} />

  <button class="toggle-buttons-btn" on:click={toggleButtons} title="Toggle buttons">
    {#if $showButtons}
      <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
      </svg>
    {:else}
      <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    {/if}
  </button>

  {#if showSettings}
    <SettingsModal on:close={handleCloseSettings} />
  {/if}

  {#if showAddItem && addItemConfig}
    <AddItemModal config={addItemConfig} on:close={handleCloseAddItem} />
  {/if}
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
    scrollbar-color: color-mix(in srgb, var(--accent-color) 70%, #ffffff 30%) transparent;
  }

  :global(body[data-theme="glass"] *::-webkit-scrollbar-track) {
    background: rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(20px);
  }

  :global(body[data-theme="glass"] *::-webkit-scrollbar-thumb) {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent-color) 75%, rgba(255, 255, 255, 0.85)),
      color-mix(in srgb, var(--accent-color) 60%, rgba(0, 0, 0, 0.2))
    );
    border: 2px solid rgba(255, 255, 255, 0.25);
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

  :global(body[data-accent="blue"]) { --accent-color: #2196F3; }
  :global(body[data-accent="green"]) { --accent-color: #4CAF50; }
  :global(body[data-accent="purple"]) { --accent-color: #9C27B0; }
  :global(body[data-accent="red"]) { --accent-color: #F44336; }
  :global(body[data-accent="orange"]) { --accent-color: #FF9800; }
  :global(body[data-accent="pink"]) { --accent-color: #E91E63; }
  :global(body[data-accent="teal"]) { --accent-color: #009688; }

  :global(body[data-font="system"]) { --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  :global(body[data-font="arial"]) { --font-family: Arial, sans-serif; }
  :global(body[data-font="helvetica"]) { --font-family: Helvetica, Arial, sans-serif; }
  :global(body[data-font="georgia"]) { --font-family: Georgia, serif; }
  :global(body[data-font="times"]) { --font-family: "Times New Roman", Times, serif; }
  :global(body[data-font="courier"]) { --font-family: "Courier New", Courier, monospace; }
  :global(body[data-font="verdana"]) { --font-family: Verdana, Geneva, sans-serif; }
  :global(body[data-font="comic"]) { --font-family: "Comic Sans MS", cursive, sans-serif; }
  :global(body[data-font="roboto"]) { --font-family: Roboto, sans-serif; }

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

  .toggle-buttons-btn svg {
    width: 24px;
    height: 24px;
  }
</style>
