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
    tabcounter: TabCounterWidget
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
