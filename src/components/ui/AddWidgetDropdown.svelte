<script>
  import { createEventDispatcher, onMount, onDestroy } from 'svelte';
  import { createWidget } from '../../lib/stores/widgets.js';
  import Icon from './Icon.svelte';

  export let position = null;
  export let spawnPosition = null;

  const dispatch = createEventDispatcher();

  const widgetTypes = [
    {
      type: 'search',
      title: 'Quick Search',
      desc: 'Google or ChatGPT',
      icon: 'magnifying-glass'
    },
    {
      type: 'note',
      title: 'Note',
      desc: 'Quick notes',
      icon: 'document-text'
    },
    {
      type: 'todo',
      title: 'Todo List',
      desc: 'Tasks with dates',
      icon: 'check-circle'
    },
    {
      type: 'bookmark',
      title: 'Bookmarks',
      desc: 'Favorite links',
      icon: 'bookmark'
    },
    {
      type: 'photo',
      title: 'Photo Album',
      desc: 'Digital frame',
      icon: 'photo'
    },
    {
      type: 'media',
      title: 'Media Control',
      desc: 'Control playback',
      icon: 'play'
    },
    {
      type: 'tabcounter',
      title: 'Open Tabs Counter',
      desc: 'Live open tab count',
      icon: 'chart-bar-square'
    },
    {
      type: 'currency',
      title: 'Exchange Rates',
      desc: 'Track global currencies',
      icon: 'arrow-path-rounded-square'
    },
    {
      type: 'weather',
      title: 'Weather',
      desc: 'Forecast with auto refresh',
      icon: 'cloud'
    },
    {
      type: 'rss',
      title: 'RSS Reader',
      desc: 'Keep up with your feeds',
      icon: 'rss'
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
      <div class="add-widget-icon">
        <Icon name={item.icon} size={24} />
      </div>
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
