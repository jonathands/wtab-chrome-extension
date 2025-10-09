<script>
  import { createEventDispatcher } from 'svelte';
  import { get } from 'svelte/store';
  import { widgets } from '../../lib/stores/widgets.js';
  import Widget from '../widgets/Widget.svelte';
  import AddWidgetDropdown from '../ui/AddWidgetDropdown.svelte';

  const dispatch = createEventDispatcher();

  let container;
  let showContextMenu = false;
  let menuPosition = null;
  let spawnPosition = null;
  let showGuides = false;
  let activeGuides = { vertical: [], horizontal: [] };
  let widgetRefs = {};
  let currentSearchIndex = -1;
  let currentNoteIndex = -1;

  const ALIGN_THRESHOLD = 8;

  function handleOpenAddItem(event) {
    dispatch('openAddItem', event.detail);
  }

  function openContextMenu(event) {
    if (!container) return;

    const isWithinDropdown = event.target.closest('.add-widget-dropdown');
    if (isWithinDropdown) return;

    event.preventDefault();

    const rect = container.getBoundingClientRect();

    menuPosition = {
      x: event.clientX,
      y: event.clientY
    };

    spawnPosition = {
      x: event.clientX - rect.left + container.scrollLeft,
      y: event.clientY - rect.top + container.scrollTop
    };

    showContextMenu = true;
  }

  function closeContextMenu() {
    showContextMenu = false;
    menuPosition = null;
    spawnPosition = null;
  }

  function handleWindowClick(event) {
    if (!showContextMenu) return;
    if (event.target.closest('.add-widget-dropdown')) return;
    closeContextMenu();
  }

  function handleWindowKeydown(event) {
    if (event.key === 'Escape') {
      closeContextMenu();
    }

    // Alt+S: Focus and cycle search widgets
    if (event.altKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      focusCycleWidget('search', currentSearchIndex, (index) => {
        currentSearchIndex = index;
      });
    }

    // Alt+N: Focus and cycle note widgets
    if (event.altKey && event.key.toLowerCase() === 'n') {
      event.preventDefault();
      focusCycleWidget('note', currentNoteIndex, (index) => {
        currentNoteIndex = index;
      });
    }

    // Alt+R: Refresh all refreshable widgets
    if (event.altKey && event.key.toLowerCase() === 'r') {
      event.preventDefault();
      refreshAllWidgets();
    }
  }

  function focusCycleWidget(type, currentIndex, setIndex) {
    const allWidgets = get(widgets);
    const targetWidgets = allWidgets.filter(w => w.type === type);

    if (targetWidgets.length === 0) return;

    const nextIndex = (currentIndex + 1) % targetWidgets.length;
    setIndex(nextIndex);

    const targetWidget = targetWidgets[nextIndex];
    const widgetRef = widgetRefs[targetWidget.id];

    if (widgetRef && widgetRef.focus) {
      widgetRef.focus();
    }
  }

  function refreshAllWidgets() {
    const allWidgets = get(widgets);
    const refreshableTypes = ['rss', 'weather', 'currency'];

    allWidgets.forEach(widget => {
      if (refreshableTypes.includes(widget.type)) {
        const widgetRef = widgetRefs[widget.id];
        if (widgetRef && widgetRef.refresh) {
          widgetRef.refresh();
        }
      }
    });
  }

  function handleScroll() {
    if (showContextMenu) {
      closeContextMenu();
    }
  }

  function clearGuides() {
    activeGuides = { vertical: [], horizontal: [] };
  }

  function handleWidgetDragStart(event) {
    showGuides = true;
    computeGuides(event.detail);
  }

  function handleWidgetDragging(event) {
    if (!showGuides) return;
    computeGuides(event.detail);
  }

  function handleWidgetDragEnd() {
    showGuides = false;
    clearGuides();
  }

  function computeGuides(rect) {
    if (!rect) return;

    const verticalMap = new Map();
    const horizontalMap = new Map();

    const current = {
      left: rect.x,
      right: rect.x + rect.width,
      centerX: rect.x + rect.width / 2,
      top: rect.y,
      bottom: rect.y + rect.height,
      centerY: rect.y + rect.height / 2
    };

    const allWidgets = get(widgets);

    const addVertical = (a, b) => {
      if (a === undefined || b === undefined) return;
      if (Math.abs(a - b) > ALIGN_THRESHOLD) return;
      const position = (a + b) / 2;
      const key = `v-${Math.round(position * 10) / 10}`;
      if (!verticalMap.has(key)) {
        verticalMap.set(key, { position, key });
      }
    };

    const addHorizontal = (a, b) => {
      if (a === undefined || b === undefined) return;
      if (Math.abs(a - b) > ALIGN_THRESHOLD) return;
      const position = (a + b) / 2;
      const key = `h-${Math.round(position * 10) / 10}`;
      if (!horizontalMap.has(key)) {
        horizontalMap.set(key, { position, key });
      }
    };

    for (const widget of allWidgets) {
      if (!widget || widget.id === rect.id) continue;

      const other = {
        left: widget.x,
        right: widget.x + widget.width,
        centerX: widget.x + widget.width / 2,
        top: widget.y,
        bottom: widget.y + widget.height,
        centerY: widget.y + widget.height / 2
      };

      addVertical(other.left, current.left);
      addVertical(other.right, current.left);
      addVertical(other.left, current.right);
      addVertical(other.right, current.right);
      addVertical(other.centerX, current.centerX);

      addHorizontal(other.top, current.top);
      addHorizontal(other.bottom, current.top);
      addHorizontal(other.top, current.bottom);
      addHorizontal(other.bottom, current.bottom);
      addHorizontal(other.centerY, current.centerY);
    }

    if (container) {
      const containerCenterX = container.scrollLeft + container.clientWidth / 2;
      const containerCenterY = container.scrollTop + container.clientHeight / 2;
      addVertical(containerCenterX, current.centerX);
      addHorizontal(containerCenterY, current.centerY);
    }

    activeGuides = {
      vertical: Array.from(verticalMap.values()),
      horizontal: Array.from(horizontalMap.values())
    };
  }
</script>

<svelte:window on:click={handleWindowClick} on:keydown={handleWindowKeydown} />

<div
  class="widgets-container"
  role="presentation"
  bind:this={container}
  on:contextmenu={openContextMenu}
  on:scroll={handleScroll}
>
  {#each $widgets as widget (widget.id)}
    <Widget
      bind:this={widgetRefs[widget.id]}
      {widget}
      on:openAddItem={handleOpenAddItem}
      on:dragstart={handleWidgetDragStart}
      on:dragging={handleWidgetDragging}
      on:dragend={handleWidgetDragEnd}
    />
  {/each}

  {#if showGuides}
    <div class="guides-layer" aria-hidden="true">
      {#each activeGuides.vertical as guide (guide.key)}
        <div class="guide-line vertical" style={`left: ${guide.position}px;`}></div>
      {/each}
      {#each activeGuides.horizontal as guide (guide.key)}
        <div class="guide-line horizontal" style={`top: ${guide.position}px;`}></div>
      {/each}
    </div>
  {/if}

  {#if showContextMenu && menuPosition && spawnPosition}
    <AddWidgetDropdown
      position={menuPosition}
      spawnPosition={spawnPosition}
      on:close={closeContextMenu}
    />
  {/if}
</div>

<style>
  .widgets-container {
    position: relative;
    width: 100%;
    height: 100vh;
    padding: 80px 20px 20px;
    overflow-y: auto;
  }

  .guides-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 9999;
  }

  .guide-line {
    position: absolute;
    background: color-mix(in srgb, var(--accent-color, #5f9cff) 80%, #ffffff 20%);
    opacity: 0.85;
    box-shadow: 0 0 18px rgba(0, 0, 0, 0.25);
    border-radius: 999px;
  }

  .guide-line.vertical {
    top: 0;
    bottom: 0;
    width: 2px;
    transform: translateX(-50%);
  }

  .guide-line.horizontal {
    left: 0;
    right: 0;
    height: 2px;
    transform: translateY(-50%);
  }
</style>
