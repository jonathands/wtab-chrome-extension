<script>
  import { createEventDispatcher } from 'svelte';
  import { createWidget } from '../../lib/stores/widgets.js';
  import { showButtons } from '../../lib/stores/settings.js';
  import AddWidgetDropdown from '../ui/AddWidgetDropdown.svelte';

  const dispatch = createEventDispatcher();

  let showDropdown = false;

  function toggleDropdown() {
    showDropdown = !showDropdown;
  }

  function closeDropdown() {
    showDropdown = false;
  }

  function handleQuickNote() {
    createWidget('note');
  }

  function handleOpenSettings() {
    dispatch('openSettings');
  }

  function handleGlobalKeyPress(e) {
    // Alt+W to toggle widget menu
    if (e.altKey && e.key.toLowerCase() === 'w') {
      e.preventDefault();
      toggleDropdown();
    }
  }

  function handleWindowClick(e) {
    if (!e.target.closest('.add-widget-btn') && !e.target.closest('.add-widget-dropdown')) {
      closeDropdown();
    }
  }
</script>

<svelte:window on:keydown={handleGlobalKeyPress} on:click={handleWindowClick} />

<div class="top-bar" class:hidden={!$showButtons}>
  <div class="left-actions">
    <button class="add-widget-btn" on:click={toggleDropdown}>+</button>
    {#if showDropdown}
      <AddWidgetDropdown on:close={closeDropdown} />
    {/if}
    <button class="quick-note-btn" on:click={handleQuickNote} title="Quick Note">
      <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
      </svg>
    </button>
  </div>
  <button class="settings-btn" on:click={handleOpenSettings}>
    <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
      <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  </button>
</div>

<style>
  .top-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    z-index: 1000;
    transition: opacity 0.3s, transform 0.3s;
    pointer-events: none;
  }

  .top-bar.hidden {
    opacity: 0;
    transform: translateY(-20px);
    pointer-events: none;
  }

  .left-actions {
    display: flex;
    gap: 10px;
    position: relative;
    pointer-events: auto;
  }

  .add-widget-btn,
  .settings-btn,
  .quick-note-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.75));
    border: 1px solid rgba(255, 255, 255, 0.15);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 20px;
    transition: all 0.3s;
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    pointer-events: auto;
  }

  .add-widget-btn:hover,
  .settings-btn:hover,
  .quick-note-btn:hover {
    background: linear-gradient(135deg, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.85));
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.5);
    transform: translateY(-2px);
  }

  .quick-note-btn svg,
  .settings-btn svg {
    width: 20px;
    height: 20px;
  }
</style>
