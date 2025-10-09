<script>
  import { createEventDispatcher } from 'svelte';
  import { deleteWidget, updateWidget, bumpWidgetZ } from '../../lib/stores/widgets.js';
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
  import SearchWidget from './search/SearchWidget.svelte';
  import WidgetMenu from '../ui/WidgetMenu.svelte';
  import Icon from '../ui/Icon.svelte';
  import { snapToGrid } from '../../lib/stores/settings.js';

  export let widget;

  const dispatch = createEventDispatcher();

  let showMenu = false;
  let dragging = false;
  let resizing = false;
  let dragOffset = { x: 0, y: 0 };
  let resizeStart = { x: 0, y: 0, width: 0, height: 0 };
  let componentRef;
  let menuWrapperRef;
  let menuOpenUp = false;
  let menuOpenLeft = false;

  const gridSize = 5;

  function snap(value) {
    return $snapToGrid ? Math.round(value / gridSize) * gridSize : value;
  }

  function handleDragStart(e) {
    if (e.target.closest('.widget-menu-btn') || e.target.closest('.widget-close')) return;

    bumpWidgetZ(widget.id);

    dragging = true;
    dragOffset = {
      x: e.clientX - widget.x,
      y: e.clientY - widget.y
    };

    dispatch('dragstart', {
      id: widget.id,
      x: widget.x,
      y: widget.y,
      width: widget.width,
      height: widget.height
    });
  }

  function handleHideFrameMouseDown(e) {
    if (!widget.data.hideFrame) return;
    if (e.button !== 0) return;
    if (e.target.closest('.widget-menu-btn') || e.target.closest('.widget-dropdown')) return;
    const relativeY = e.clientY - widget.y;
    if (relativeY > 32) return;
    handleDragStart(e);
  }

  function handleWidgetMouseDown(e) {
    if (e.button !== 0) return;
    bumpWidgetZ(widget.id);
    if (widget.data.hideFrame) {
      handleHideFrameMouseDown(e);
    }
  }

  function handleDrag(e) {
    if (!dragging) return;

    const maxX = Math.max(0, window.innerWidth - widget.width);
    const maxY = Math.max(0, window.innerHeight - widget.height);

    const newX = snap(Math.max(0, Math.min(maxX, e.clientX - dragOffset.x)));
    const newY = snap(Math.max(0, Math.min(maxY, e.clientY - dragOffset.y)));

    updateWidget(widget.id, {
      x: newX,
      y: newY
    });

    dispatch('dragging', {
      id: widget.id,
      x: newX,
      y: newY,
      width: widget.width,
      height: widget.height
    });
  }

  function handleDragEnd() {
    if (!dragging) return;
    dragging = false;

    dispatch('dragend', {
      id: widget.id,
      x: widget.x,
      y: widget.y,
      width: widget.width,
      height: widget.height
    });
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

    const maxWidth = window.innerWidth - widget.x;
    const maxHeight = window.innerHeight - widget.y;

    updateWidget(widget.id, {
      width: snap(Math.max(250, Math.min(maxWidth, resizeStart.width + deltaX))),
      height: snap(Math.max(200, Math.min(maxHeight, resizeStart.height + deltaY)))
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
    if (!showMenu) {
      bumpWidgetZ(widget.id);
    }
    showMenu = !showMenu;
    if (showMenu) {
      setTimeout(calculateMenuPosition, 0);
    }
  }

  function calculateMenuPosition() {
    if (!menuWrapperRef) return;

    const rect = menuWrapperRef.getBoundingClientRect();
    const dropdownHeight = 400; // max-height from CSS
    const dropdownWidth = 180; // min-width from CSS

    menuOpenUp = rect.bottom + dropdownHeight > window.innerHeight;
    menuOpenLeft = rect.right + dropdownWidth > window.innerWidth;
  }

  function closeMenu() {
    showMenu = false;
    menuOpenUp = false;
    menuOpenLeft = false;
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape' && showMenu) {
      closeMenu();
    }
  }

  function handleMenuAction(event) {
    closeMenu();
  }

  function handleOpenSearchSettings() {
    closeMenu();
    componentRef?.openSettings?.();
  }

  function handleOpenCurrencySettings() {
    closeMenu();
    componentRef?.openSettings?.();
  }

  function handleRefreshCurrency() {
    componentRef?.refresh?.();
    closeMenu();
  }

  function handleOpenWeatherSettings() {
    closeMenu();
    componentRef?.openSettings?.();
  }

  function handleRefreshWeather() {
    componentRef?.refresh?.();
    closeMenu();
  }

  function handleOpenAddItem(event) {
    dispatch('openAddItem', event.detail);
  }

  export function focus() {
    // Find the appropriate element to focus based on widget type
    if (widget.type === 'search') {
      const searchInput = document.querySelector(`#search-${widget.id}`);
      if (searchInput) {
        searchInput.focus();
        searchInput.select?.();
      }
    } else if (widget.type === 'note') {
      const noteTextarea = document.querySelector(`#note-textarea-${widget.id}`);
      if (noteTextarea) {
        noteTextarea.focus();
      }
    }
  }

  export function refresh() {
    componentRef?.refresh?.();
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
    rss: RssWidget,
    search: SearchWidget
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

  function toggleCollapse() {
    updateWidget(widget.id, {
      data: { ...widget.data, collapsed: !widget.data.collapsed }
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
  on:keydown={handleKeyDown}
/>

  <div
  class="widget"
  class:hide-title={widget.data.hideTitle}
  class:hide-frame={widget.data.hideFrame}
  class:collapsed={widget.data.collapsed}
  class:dragging={dragging}
  style={`left: ${widget.x}px; top: ${widget.y}px; width: ${widget.width}px; ${widget.data.hideFrame ? '' : widget.data.collapsed ? '' : `height: ${widget.height}px;`} z-index: ${widget.z ?? 1};`}
  on:mousedown={handleWidgetMouseDown}
>
  {#if widget.data.hideFrame}
    <button
      class="widget-menu-fab"
      class:menu-open={showMenu}
      aria-label="Open widget menu"
      aria-expanded={showMenu}
      on:click={toggleMenu}
    >
      ⋯
    </button>
  {:else}
    <div class="widget-header" on:mousedown={handleDragStart}>
      <div class="widget-title">{widget.data.title || 'Widget'}</div>
      <div class="widget-header-actions">
        {#if !widget.data.hideTitle}
          <button
            class="widget-collapse-btn"
            type="button"
            title={widget.data.collapsed ? 'Expand widget' : 'Collapse widget'}
            aria-label={widget.data.collapsed ? 'Expand widget' : 'Collapse widget'}
            on:click|stopPropagation={toggleCollapse}
          >
            <Icon name={widget.data.collapsed ? 'chevron-down' : 'chevron-up'} size={16} />
          </button>
        {/if}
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
          <button class="widget-header-icon" title="Refresh now" on:click|stopPropagation={() => componentRef?.refresh?.() }>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94" />
            </svg>
        </button>
        {:else if widget.type === 'weather'}
          <button class="widget-header-icon" title="Refresh weather" on:click|stopPropagation={() => componentRef?.refresh?.() }>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94" />
            </svg>
        </button>
        {/if}
        {#if addItemConfig[widget.type]}
          <button class="widget-header-add" on:click|stopPropagation={handleHeaderAdd} title={addItemConfig[widget.type].title}>
            +
          </button>
        {/if}
        <button class="widget-menu-btn" on:click={toggleMenu} aria-label="Open widget menu" aria-expanded={showMenu}>⋯</button>
        <button class="widget-close" on:click={handleDelete}>×</button>
      </div>
    </div>
  {/if}

  {#if showMenu}
    <div class="widget-menu-wrapper" class:hidden-frame={widget.data.hideFrame} class:open-up={menuOpenUp} class:open-left={menuOpenLeft} bind:this={menuWrapperRef}>
      <WidgetMenu
        {widget}
        on:action={handleMenuAction}
        on:close={closeMenu}
        on:openSearchSettings={handleOpenSearchSettings}
        on:openCurrencySettings={handleOpenCurrencySettings}
        on:refreshCurrency={handleRefreshCurrency}
        on:openWeatherSettings={handleOpenWeatherSettings}
        on:refreshWeather={handleRefreshWeather}
      />
    </div>
  {/if}

  {#if !widget.data.collapsed}
    <div class="widget-content" class:no-padding={noPaddingWidgets.has(widget.type) || widget.data.hideFrame} class:no-overflow={widget.type === 'note'}>
      {#if Component}
        <svelte:component
          this={Component}
          bind:this={componentRef}
          {widget}
          on:openAddItem={handleOpenAddItem}
        />
      {/if}
    </div>
  {/if}

  {#if !widget.data.hideFrame}
    <div class="widget-resizer" on:mousedown={handleResizeStart}></div>
  {/if}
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
    border: none;
    backdrop-filter: none;
    border-radius: 0;
    min-width: 0;
    min-height: 0;
    height: auto;
    align-items: center;
    justify-content: center;
  }

  .widget.collapsed {
    height: auto !important;
    min-height: 0;
  }

  .widget.collapsed .widget-resizer {
    display: none;
  }

  .widget.hide-frame.dragging {
    border: 2px dashed rgba(255, 255, 255, 0.5) !important;
    border-radius: 8px;
    padding: 4px;
    background: rgba(0, 0, 0, 0.1) !important;
  }

  .widget-menu-fab {
    position: absolute;
    top: -10px;
    right: -10px;
    width: 28px;
    height: 28px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-weight: 600;
    background: rgba(0, 0, 0, 0.72);
    color: #fff;
    opacity: 0;
    pointer-events: none;
    transform: scale(0.85);
    transition: opacity 0.18s ease, transform 0.18s ease, background 0.2s;
    cursor: pointer;
    z-index: 10;
    backdrop-filter: blur(10px);
    box-shadow: 0 6px 14px rgba(0, 0, 0, 0.28);
  }

  .widget.hide-frame:hover .widget-menu-fab,
  .widget.hide-frame .widget-menu-fab:focus-visible,
  .widget.hide-frame .widget-menu-fab.menu-open {
    opacity: 1;
    pointer-events: auto;
    transform: scale(1);
  }

  .widget-menu-fab:hover {
    background: rgba(0, 0, 0, 0.85);
    border-color: rgba(255, 255, 255, 0.3);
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

  .widget-collapse-btn {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    background: rgba(0, 0, 0, 0.06);
    color: #444;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: opacity 0.2s, transform 0.2s, background 0.2s, color 0.2s;
    opacity: 0;
    pointer-events: none;
  }

  .widget-header:hover .widget-collapse-btn,
  .widget-collapse-btn:focus-visible {
    opacity: 1;
    pointer-events: auto;
  }

  .widget-collapse-btn:hover,
  .widget-collapse-btn:focus-visible {
    transform: translateY(-1px);
    background: rgba(0, 0, 0, 0.12);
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

  /* Allow text selection within widget content */
  .widget-content :global(*) {
    user-select: text;
    -webkit-user-select: text;
    -moz-user-select: text;
    -ms-user-select: text;
  }

  .widget-content.no-padding {
    padding: 0;
  }

  .widget-content.no-overflow {
    overflow: hidden;
  }

  .widget.hide-frame .widget-content {
    background: transparent !important;
    padding: 0;
    border-radius: 0;
    overflow: visible;
    height: auto;
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    text-align: center;
    gap: 0;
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

  .widget-menu-wrapper {
    position: absolute;
    top: 46px;
    right: 10px;
    z-index: 1000;
  }

  .widget-menu-wrapper.open-up {
    top: auto;
    bottom: 46px;
  }

  .widget-menu-wrapper.open-left {
    right: auto;
    left: 10px;
  }

  .widget-menu-wrapper :global(.widget-dropdown) {
    top: 0;
    right: 0;
  }

  .widget-menu-wrapper.hidden-frame {
    top: 48px;
    right: 12px;
  }

  .widget-menu-wrapper.hidden-frame.open-up {
    top: auto;
    bottom: 48px;
  }

  .widget-menu-wrapper.hidden-frame.open-left {
    right: auto;
    left: 12px;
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

  :global(body[data-theme="dark"]) .widget-collapse-btn {
    border-color: rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.1);
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .widget-collapse-btn:hover,
  :global(body[data-theme="dark"]) .widget-collapse-btn:focus-visible {
    background: rgba(255, 255, 255, 0.18);
  }

  :global(body[data-theme="dark"]) .widget-menu-fab {
    background: rgba(255, 255, 255, 0.18);
    color: #fff;
    border-color: rgba(255, 255, 255, 0.25);
  }

  :global(body[data-theme="dark"]) .widget-menu-fab:hover {
    background: rgba(255, 255, 255, 0.25);
    border-color: rgba(255, 255, 255, 0.35);
  }


  :global(body[data-theme="glass"]) .widget {
    background: var(--glass-surface-strong);
    backdrop-filter: blur(22px);
    color: rgba(245, 248, 255, 0.95);
    border: 1px solid var(--glass-border);
  }

  :global(body[data-theme="glass"]) .widget-header {
    background: rgba(255, 255, 255, 0.06);
  }

  :global(body[data-theme="glass"]) .widget-title {
    color: inherit;
  }

  :global(body[data-theme="glass"]) .widget-menu-btn {
    color: rgba(240, 243, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .widget-menu-btn:hover {
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .widget-menu-fab {
    background: var(--glass-surface-strong);
    color: rgba(245, 248, 255, 0.95);
    border-color: var(--glass-border-strong);
    backdrop-filter: blur(26px);
  }

  :global(body[data-theme="glass"]) .widget-menu-fab:hover {
    background: rgba(255, 255, 255, 0.25);
    border-color: var(--glass-border-strong);
  }

  :global(body[data-theme="glass"]) .widget-collapse-btn {
    border-color: var(--glass-border);
    background: rgba(255, 255, 255, 0.16);
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .widget-collapse-btn:hover,
  :global(body[data-theme="glass"]) .widget-collapse-btn:focus-visible {
    background: rgba(255, 255, 255, 0.24);
  }

  :global(body[data-theme="glass"]) .widget-close {
    color: rgba(240, 243, 255, 0.75);
  }

  :global(body[data-theme="glass"]) .widget-close:hover {
    color: rgba(255, 255, 255, 0.95);
  }

  /* Ensure hide-frame transparency overrides theme-specific styles */
  :global(body[data-theme="dark"]) .widget.hide-frame {
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
    backdrop-filter: none !important;
  }

  :global(body[data-theme="glass"]) .widget.hide-frame {
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
    backdrop-filter: none !important;
  }

  :global(body[data-theme="dark"]) .widget.hide-frame .widget-content,
  :global(body[data-theme="glass"]) .widget.hide-frame .widget-content {
    background: transparent !important;
  }

  :global(body[data-theme="dark"]) .widget.hide-frame.dragging {
    border: 2px dashed rgba(255, 255, 255, 0.6) !important;
    background: rgba(255, 255, 255, 0.08) !important;
  }

  :global(body[data-theme="glass"]) .widget.hide-frame.dragging {
    border: 2px dashed rgba(255, 255, 255, 0.7) !important;
    background: rgba(255, 255, 255, 0.12) !important;
    backdrop-filter: blur(10px) !important;
  }

</style>
