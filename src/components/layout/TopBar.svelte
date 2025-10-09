<script>
  import { createEventDispatcher, tick } from 'svelte';
  import { showButtons } from '../../lib/stores/settings.js';
  import AddWidgetDropdown from '../ui/AddWidgetDropdown.svelte';

  const dispatch = createEventDispatcher();

  let showDropdown = false;
  let dropdownPosition = null;
  let addButtonRef;

  function toggleDropdown() {
    showDropdown = !showDropdown;
    if (showDropdown) {
      queueDropdownPosition();
    } else {
      dropdownPosition = null;
    }
  }

  function closeDropdown() {
    showDropdown = false;
    dropdownPosition = null;
  }

  function handleOpenSettings() {
    dispatch('openSettings');
  }

  function handleOpenHelp() {
    dispatch('openHelp');
  }

  async function queueDropdownPosition() {
    await tick();
    if (!addButtonRef) return;

    const rect = addButtonRef.getBoundingClientRect();
    const dropdownWidth = 260;
    dropdownPosition = {
      x: rect.right - dropdownWidth,
      y: rect.bottom + 12
    };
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
  <div class="fab-column">
    <button class="fab-btn" on:click={toggleDropdown} bind:this={addButtonRef} aria-label="Add widget">+</button>
    {#if showDropdown}
      <AddWidgetDropdown position={dropdownPosition} on:close={closeDropdown} />
    {/if}
    <button class="fab-btn" on:click={handleOpenHelp} aria-label="Open help guide">?</button>
    <button class="fab-btn" on:click={handleOpenSettings} aria-label="Open settings">
      <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    </button>
  </div>
</div>

<style>
  .top-bar {
    position: fixed;
    bottom: 90px;
    right: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    z-index: 998;
    transition: opacity 0.25s ease, transform 0.25s ease;
    pointer-events: none;
  }

  .top-bar.hidden {
    opacity: 0;
    transform: translateY(12px);
  }

  .fab-column {
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: center;
    pointer-events: auto;
  }

  .fab-btn {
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
    font-weight: 600;
    transition: all 0.3s;
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    pointer-events: auto;
  }

  .fab-btn:hover {
    background: linear-gradient(135deg, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.85));
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.5);
    transform: translateY(-2px);
  }

  .fab-btn svg {
    width: 20px;
    height: 20px;
  }

  /* Glass theme support */
  :global(body[data-theme="glass"]) .fab-btn {
    background: var(--glass-surface);
    backdrop-filter: blur(26px);
    border-color: var(--glass-border);
  }

  :global(body[data-theme="glass"]) .fab-btn:hover {
    background: var(--glass-surface-strong);
    border-color: var(--glass-border-strong);
  }
</style>
