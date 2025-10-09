<script>
  import { createEventDispatcher, tick } from 'svelte';
  import { showButtons } from '../../lib/stores/settings.js';
  import AddWidgetDropdown from '../ui/AddWidgetDropdown.svelte';
  import Icon from '../ui/Icon.svelte';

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
      <Icon name="cog-simple" size={20} />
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
