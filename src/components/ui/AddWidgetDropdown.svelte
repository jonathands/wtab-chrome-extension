<script>
  import { createEventDispatcher, onMount, onDestroy } from 'svelte';
  import { createWidget } from '../../lib/stores/widgets.js';

  export let position = null;
  export let spawnPosition = null;

  const dispatch = createEventDispatcher();

  const widgetTypes = [
    {
      type: 'search',
      title: 'Quick Search',
      desc: 'Google or ChatGPT',
      icon: 'M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z'
    },
    {
      type: 'note',
      title: 'Note',
      desc: 'Quick notes',
      icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z'
    },
    {
      type: 'todo',
      title: 'Todo List',
      desc: 'Tasks with dates',
      icon: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    {
      type: 'bookmark',
      title: 'Bookmarks',
      desc: 'Favorite links',
      icon: 'M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z'
    },
    {
      type: 'photo',
      title: 'Photo Album',
      desc: 'Digital frame',
      icon: 'M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z'
    },
    {
      type: 'media',
      title: 'Media Control',
      desc: 'Control playback',
      icon: 'M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z'
    },
    {
      type: 'tabcounter',
      title: 'Open Tabs Counter',
      desc: 'Live open tab count',
      icon: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z'
    },
    {
      type: 'currency',
      title: 'Exchange Rates',
      desc: 'Track global currencies',
      icon: 'M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94'
    },
    {
      type: 'weather',
      title: 'Weather',
      desc: 'Forecast with auto refresh',
      icon: 'M3 15a4 4 0 014-4h.26A5.5 5.5 0 0112.5 6a5.5 5.5 0 015.21 3.78A4 4 0 0120 17H7a4 4 0 01-4-4z'
    },
    {
      type: 'rss',
      title: 'RSS Reader',
      desc: 'Keep up with your feeds',
      icon: 'M4 19a2 2 0 11-2-2 2 2 0 012 2zm0-8a10 10 0 0110 10h-2A8 8 0 004 11zm0-6a16 16 0 0116 16h-2A14 14 0 004 5z'
    }
  ];

  function clampPosition(x, y) {
    if (typeof window === 'undefined') return { x, y };
    const dropdownWidth = 260;
    const dropdownHeight = widgetTypes.length * 60;
    const maxX = window.innerWidth - dropdownWidth - 10;
    const maxY = window.innerHeight - dropdownHeight - 10;
    return {
      x: Math.max(10, Math.min(x, maxX)),
      y: Math.max(10, Math.min(y, maxY))
    };
  }

  $: fixedPosition = position ? clampPosition(position.x, position.y) : null;

  const widgetSizeDefaults = {
    search: { width: 360, height: 140 }
  };

  function getWidgetDefaults(type) {
    const defaults = widgetSizeDefaults[type] || {};
    return {
      width: defaults.width || 300,
      height: defaults.height || 250
    };
  }

  function handleSelect(type) {
    if (spawnPosition) {
      const { x, y } = spawnPosition;
      const defaults = getWidgetDefaults(type);
      const desiredX = Math.max(0, x - defaults.width / 2);
      const desiredY = Math.max(0, y - defaults.height / 2);
      createWidget(type, { x: desiredX, y: desiredY, width: defaults.width, height: defaults.height });
    } else {
      const defaults = getWidgetDefaults(type);
      createWidget(type, defaults);
    }
    dispatch('select', { type });
    dispatch('close');
  }

  function handleKeyPress(e) {
    const key = e.key.toLowerCase();
    let index = -1;

    if (key >= '1' && key <= '9') {
      index = Number(key) - 1;
    } else if (key === 'q') {
      index = 9; // Map Q to the 10th widget shortcut
    }

    if (index >= 0 && widgetTypes[index]) {
      handleSelect(widgetTypes[index].type);
    }
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeyPress);
  });

  onDestroy(() => {
    window.removeEventListener('keydown', handleKeyPress);
  });
</script>

<div
  class="add-widget-dropdown"
  class:contextual={!!fixedPosition}
  style={fixedPosition ? `top: ${fixedPosition.y}px; left: ${fixedPosition.x}px;` : ''}
  on:click|stopPropagation>
  {#each widgetTypes as item, index}
    <div class="add-widget-item" on:click={() => handleSelect(item.type)}>
      <svg class="add-widget-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d={item.icon} />
      </svg>
      <div class="add-widget-text">
        <div class="add-widget-text-title">{item.title}</div>
        <div class="add-widget-text-desc">{item.desc}</div>
      </div>
      <span class="widget-number">{index === 9 ? 'Q' : index + 1}</span>
    </div>
  {/each}
</div>

<style>
  .add-widget-dropdown {
    position: absolute;
    top: 50px;
    left: 0;
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    min-width: 200px;
    z-index: 10000;
    backdrop-filter: blur(20px);
  }

  .add-widget-dropdown.contextual {
    position: fixed;
    top: unset;
    left: unset;
  }

  .add-widget-item {
    padding: 15px 20px;
    cursor: pointer;
    transition: background 0.2s;
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid #f0f0f0;
    position: relative;
  }

  .add-widget-item:last-child {
    border-bottom: none;
  }

  .add-widget-item:hover {
    background: #f5f5f5;
  }

  .add-widget-item:first-child {
    border-radius: 10px 10px 0 0;
  }

  .add-widget-item:last-child {
    border-radius: 0 0 10px 10px;
  }

  .widget-number {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    background: rgba(0, 0, 0, 0.1);
    color: #666;
    border-radius: 3px;
    font-size: 10px;
    font-weight: 600;
    flex-shrink: 0;
  }

  .add-widget-icon {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
  }

  .add-widget-text {
    flex: 1;
  }

  .add-widget-text-title {
    font-weight: 600;
    font-size: 14px;
    color: #333;
    margin-bottom: 2px;
  }

  .add-widget-text-desc {
    font-size: 11px;
    color: #666;
  }

  /* Theme support */
  :global(body[data-theme="dark"]) .add-widget-dropdown {
    background: rgba(30, 30, 30, 0.95);
    border-color: #555;
  }

  :global(body[data-theme="dark"]) .add-widget-item {
    border-bottom-color: #444;
  }

  :global(body[data-theme="dark"]) .add-widget-item:hover {
    background: rgba(50, 50, 50, 0.8);
  }

  :global(body[data-theme="dark"]) .add-widget-text-title {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .add-widget-text-desc {
    color: #999;
  }

  :global(body[data-theme="glass"]) .add-widget-dropdown {
    background: var(--glass-surface-strong);
    backdrop-filter: blur(22px);
    border-color: var(--glass-border-strong);
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .add-widget-item {
    border-bottom-color: rgba(255, 255, 255, 0.08);
  }

  :global(body[data-theme="glass"]) .add-widget-item:hover {
    background: rgba(255, 255, 255, 0.08);
  }

  :global(body[data-theme="glass"]) .add-widget-text-title {
    color: inherit;
  }

  :global(body[data-theme="glass"]) .add-widget-text-desc {
    color: var(--glass-muted);
  }

  :global(body[data-theme="dark"]) .widget-number {
    background: rgba(255, 255, 255, 0.1);
    color: #999;
  }

  :global(body[data-theme="glass"]) .widget-number {
    background: rgba(255, 255, 255, 0.12);
    color: rgba(245, 248, 255, 0.85);
  }
</style>
