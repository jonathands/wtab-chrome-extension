<script>
  import { createEventDispatcher } from 'svelte';
  import { deleteWidget, updateWidget } from '../../lib/stores/widgets.js';
  import Swal from 'sweetalert2';

  import NoteWidget from './note/NoteWidget.svelte';
  import TodoWidget from './todo/TodoWidget.svelte';
  import BookmarkWidget from './bookmark/BookmarkWidget.svelte';
  import PhotoWidget from './photo/PhotoWidget.svelte';
  import MediaWidget from './media/MediaWidget.svelte';
  import TabCounterWidget from './tabcounter/TabCounterWidget.svelte';
  import CurrencyWidget from './currency/CurrencyWidget.svelte';
  import WeatherWidget from './weather/WeatherWidget.svelte';
  import RssWidget from './rss/RssWidget.svelte';
  import WidgetMenu from '../ui/WidgetMenu.svelte';
  import { snapToGrid } from '../../lib/stores/settings.js';

  export let widget;

  const dispatch = createEventDispatcher();

  let showMenu = false;
  let dragging = false;
  let resizing = false;
  let dragOffset = { x: 0, y: 0 };
  let resizeStart = { x: 0, y: 0, width: 0, height: 0 };

  const gridSize = 5;

  function snap(value) {
    return $snapToGrid ? Math.round(value / gridSize) * gridSize : value;
  }

  function handleDragStart(e) {
    if (e.target.closest('.widget-menu-btn') || e.target.closest('.widget-close')) return;

    dragging = true;
    dragOffset = {
      x: e.clientX - widget.x,
      y: e.clientY - widget.y
    };
  }

  function handleDrag(e) {
    if (!dragging) return;
    updateWidget(widget.id, {
      x: snap(Math.max(0, e.clientX - dragOffset.x)),
      y: snap(Math.max(0, e.clientY - dragOffset.y))
    });
  }

  function handleDragEnd() {
    dragging = false;
  }

  function handleResizeStart(e) {
    e.stopPropagation();
    resizing = true;
    resizeStart = {
      x: e.clientX,
      y: e.clientY,
      width: widget.width,
      height: widget.height
    };
  }

  function handleResize(e) {
    if (!resizing) return;
    const deltaX = e.clientX - resizeStart.x;
    const deltaY = e.clientY - resizeStart.y;
    updateWidget(widget.id, {
      width: snap(Math.max(250, resizeStart.width + deltaX)),
      height: snap(Math.max(200, resizeStart.height + deltaY))
    });
  }

  function handleResizeEnd() {
    resizing = false;
  }

  async function handleDelete() {
    const result = await Swal.fire({
      title: 'Delete Widget?',
      text: 'This action cannot be undone',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f44336',
      cancelButtonColor: '#999',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      deleteWidget(widget.id);
    }
  }

  function toggleMenu() {
    showMenu = !showMenu;
  }

  function closeMenu() {
    showMenu = false;
  }

  function handleMenuAction(event) {
    closeMenu();
  }

  function handleOpenAddItem(event) {
    dispatch('openAddItem', event.detail);
  }

  const componentMap = {
    note: NoteWidget,
    todo: TodoWidget,
    bookmark: BookmarkWidget,
    photo: PhotoWidget,
    media: MediaWidget,
    tabcounter: TabCounterWidget,
    currency: CurrencyWidget,
    weather: WeatherWidget,
    rss: RssWidget
  };

  const addItemConfig = {
    todo: { type: 'todo', title: 'Add Task' },
    bookmark: { type: 'bookmark', title: 'Add Bookmark' },
    photo: { type: 'photo', title: 'Add Photo' }
  };

  const noPaddingWidgets = new Set(['note']);

  function handleHeaderAdd() {
    const config = addItemConfig[widget.type];
    if (!config) return;

    dispatch('openAddItem', {
      widgetId: widget.id,
      ...config
    });
  }

  function handlePhotoModeToggle() {
    if (widget.type !== 'photo') return;
    updateWidget(widget.id, {
      data: { ...widget.data, slideshowMode: !widget.data.slideshowMode }
    });
  }

  $: Component = componentMap[widget.type];

  $: if ($snapToGrid && !dragging && !resizing) {
    const snappedX = snap(widget.x);
    const snappedY = snap(widget.y);
    const snappedWidth = snap(widget.width);
    const snappedHeight = snap(widget.height);

    if (snappedX !== widget.x || snappedY !== widget.y || snappedWidth !== widget.width || snappedHeight !== widget.height) {
      updateWidget(widget.id, {
        x: snappedX,
        y: snappedY,
        width: Math.max(250, snappedWidth),
        height: Math.max(200, snappedHeight)
      });
    }
  }
</script>

<svelte:window
  on:mousemove={dragging ? handleDrag : resizing ? handleResize : null}
  on:mouseup={dragging ? handleDragEnd : resizing ? handleResizeEnd : null}
/>

<div
  class="widget"
  class:hide-title={widget.data.hideTitle}
  class:hide-frame={widget.data.hideFrame}
  style="left: {widget.x}px; top: {widget.y}px; width: {widget.width}px; height: {widget.height}px;"
>
  <div class="widget-header" on:mousedown={handleDragStart}>
    <div class="widget-title">{widget.data.title || 'Widget'}</div>
    <div class="widget-header-actions">
      {#if widget.type === 'photo'}
        <button
          class="widget-header-icon"
          title={widget.data.slideshowMode ? 'Switch to Grid' : 'Switch to Slideshow'}
          on:click|stopPropagation={handlePhotoModeToggle}
        >
          {#if widget.data.slideshowMode}
            <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
          {:else}
            <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
            </svg>
          {/if}
        </button>
      {:else if widget.type === 'currency'}
        <button class="widget-header-icon" title="Refresh now" on:click|stopPropagation={() => widget.component?.refresh?.() }>
          <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94" />
          </svg>
        </button>
        <button class="widget-header-icon" title="Exchange settings" on:click|stopPropagation={() => widget.component?.openSettings?.() }>
          <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 3a1.5 1.5 0 00-1.473 1.224l-.153.917a1.5 1.5 0 01-1.046 1.18l-.862.258a1.5 1.5 0 00-.948 1.948L5.7 9.9a1.5 1.5 0 010 1.2l-.432 1.073a1.5 1.5 0 00.948 1.948l.862.258a1.5 1.5 0 011.046 1.18l.153.917A1.5 1.5 0 009.75 21h4.5a1.5 1.5 0 001.473-1.224l.153-.917a1.5 1.5 0 011.046-1.18l.862-.258a1.5 1.5 0 00.948-1.948L18.3 11.1a1.5 1.5 0 010-1.2l.432-1.073a1.5 1.5 0 00-.948-1.948l-.862-.258a1.5 1.5 0 01-1.046-1.18l-.153-.917A1.5 1.5 0 0014.25 3h-4.5z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      {:else if widget.type === 'weather'}
        <button class="widget-header-icon" title="Refresh weather" on:click|stopPropagation={() => widget.component?.refresh?.() }>
          <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94" />
          </svg>
        </button>
        <button class="widget-header-icon" title="Weather settings" on:click|stopPropagation={() => widget.component?.openSettings?.() }>
          <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h3a1.5 1.5 0 011.5 1.5v.75a2.25 2.25 0 01-2.25 2.25h-3A2.25 2.25 0 018.25 8.25V8a2 2 0 012-2zm0 12h3a1.5 1.5 0 001.5-1.5v-.75a2.25 2.25 0 00-2.25-2.25h-3A2.25 2.25 0 007.5 15.75V16a2 2 0 002 2z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h8" />
          </svg>
        </button>
      {/if}
      {#if addItemConfig[widget.type]}
        <button class="widget-header-add" on:click|stopPropagation={handleHeaderAdd} title={addItemConfig[widget.type].title}>
          +
        </button>
      {/if}
      <button class="widget-menu-btn" on:click={toggleMenu}>⋯</button>
      {#if showMenu}
        <WidgetMenu {widget} on:action={handleMenuAction} on:close={closeMenu} />
      {/if}
      <button class="widget-close" on:click={handleDelete}>×</button>
    </div>
  </div>

  <div class="widget-content" class:no-padding={noPaddingWidgets.has(widget.type)}>
    {#if Component}
      <svelte:component this={Component} {widget} on:openAddItem={handleOpenAddItem} />
    {/if}
  </div>

  <div class="widget-resizer" on:mousedown={handleResizeStart}></div>
</div>

<style>
  .widget {
    position: absolute;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 10px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
    min-width: 250px;
    min-height: 200px;
    backdrop-filter: blur(10px);
    display: flex;
    flex-direction: column;
  }

  .widget.hide-frame {
    background: transparent;
    box-shadow: none;
  }

  .widget-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    background: rgba(0, 0, 0, 0.05);
    border-radius: 10px 10px 0 0;
    cursor: move;
    user-select: none;
    position: relative;
    z-index: 1;
    flex-shrink: 0;
  }

  .widget.hide-frame .widget-header {
    background: rgba(0, 0, 0, 0.03);
    padding: 5px;
    backdrop-filter: blur(5px);
  }

  .widget.hide-frame:hover .widget-header {
    background: rgba(0, 0, 0, 0.08);
  }

  .widget-title {
    font-weight: bold;
    color: #333;
    flex: 1;
  }

  .widget.hide-title .widget-title {
    visibility: hidden;
    width: 0;
    overflow: hidden;
  }

  .widget.hide-title .widget-header {
    justify-content: flex-end;
  }

  .widget-header-actions {
    display: flex;
    gap: 5px;
    align-items: center;
    position: relative;
  }

  .widget-header-icon {
    border: none;
    background: transparent;
    color: var(--accent-color);
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.2s, color 0.2s;
    padding: 0;
  }

  .widget-header-icon svg {
    width: 18px;
    height: 18px;
  }

  .widget-header-icon:hover {
    transform: translateY(-1px);
    color: color-mix(in srgb, var(--accent-color) 85%, #ffffff 15%);
  }

  .widget-header-add {
    border: none;
    background: transparent;
    color: var(--accent-color);
    font-size: 22px;
    line-height: 1;
    cursor: pointer;
    padding: 0 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s, color 0.2s;
  }

  .widget-header-add:hover {
    transform: translateY(-1px);
    color: color-mix(in srgb, var(--accent-color) 85%, #ffffff 15%);
  }

  .widget-menu-btn,
  .widget-close {
    background: none;
    border: none;
    color: #666;
    cursor: pointer;
    font-size: 18px;
    padding: 0;
    width: 20px;
    height: 20px;
  }

  .widget-menu-btn:hover,
  .widget-close:hover {
    color: #333;
  }

  .widget-close:hover {
    color: #f44336;
  }

  .widget-content {
    padding: 15px;
    overflow-y: auto;
    overflow-x: hidden;
    border-radius: 0 0 10px 10px;
    flex: 1;
    min-height: 0;
  }

  .widget-content.no-padding {
    padding: 0;
  }

  .widget.hide-frame .widget-content {
    background: transparent;
    padding: 0;
  }

  .widget-resizer {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 20px;
    height: 20px;
    cursor: nwse-resize;
    background: linear-gradient(135deg, transparent 50%, rgba(0, 0, 0, 0.2) 50%);
    border-radius: 0 0 10px 0;
  }

  .widget.hide-frame .widget-resizer {
    display: none;
  }

  /* Theme support */
  :global(body[data-theme="dark"]) .widget {
    background: rgba(30, 30, 30, 0.95);
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .widget-header {
    background: rgba(0, 0, 0, 0.3);
  }

  :global(body[data-theme="dark"]) .widget-title {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .widget-menu-btn {
    color: #999;
  }

  :global(body[data-theme="dark"]) .widget-menu-btn:hover {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .widget.hide-frame .widget-header {
    background: rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .widget.hide-frame:hover .widget-header {
    background: rgba(255, 255, 255, 0.1);
  }

  :global(body[data-theme="glass"]) .widget {
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(20px);
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.2);
  }

  :global(body[data-theme="glass"]) .widget-header {
    background: rgba(255, 255, 255, 0.1);
  }

  :global(body[data-theme="glass"]) .widget-title {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .widget-menu-btn {
    color: rgba(255, 255, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .widget-menu-btn:hover {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .widget-close {
    color: rgba(255, 255, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .widget-close:hover {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .widget.hide-frame .widget-header {
    background: rgba(255, 255, 255, 0.1);
  }

  :global(body[data-theme="glass"]) .widget.hide-frame:hover .widget-header {
    background: rgba(255, 255, 255, 0.2);
  }
</style>
