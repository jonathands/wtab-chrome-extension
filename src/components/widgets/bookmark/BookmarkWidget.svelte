<script>
  import { createEventDispatcher } from 'svelte';
  import { updateWidget } from '../../../lib/stores/widgets.js';
  import { getFaviconUrl } from '../../../lib/utils/helpers.js';

  export let widget;
  const dispatch = createEventDispatcher();

  if (!widget.data.title) widget.data.title = 'Bookmarks';
  if (!widget.data.bookmarks) widget.data.bookmarks = [];

  function handleDelete(bookmarkId) {
    const bookmarks = widget.data.bookmarks.filter(b => b.id !== bookmarkId);
    updateWidget(widget.id, { data: { ...widget.data, bookmarks } });
  }
</script>

<div class="bookmark-widget">
  <button class="widget-add-btn" on:click={() => dispatch('openAddItem', {widgetId: widget.id, type: 'bookmark', title: 'Add Bookmark'})}>+</button>
  <div class="bookmark-grid">
    {#each widget.data.bookmarks as bookmark (bookmark.id)}
      <div class="bookmark-item">
        <a class="bookmark-link" href={bookmark.url} target="_blank" rel="noopener noreferrer">
          <img class="bookmark-favicon" src={getFaviconUrl(bookmark.url)} alt={bookmark.name} />
          <div class="bookmark-name">{bookmark.name}</div>
        </a>
        <button class="bookmark-delete" on:click={() => handleDelete(bookmark.id)}>×</button>
      </div>
    {/each}
  </div>
</div>

<style>
  .widget-add-btn {
    width: 30px;
    height: 30px;
    background: var(--accent-color);
    color: #fff;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    font-size: 20px;
    margin-bottom: 10px;
  }

  .bookmark-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    gap: 10px;
  }

  .bookmark-item {
    position: relative;
    padding-top: 100%;
    background: #f9f9f9;
    border-radius: 8px;
    overflow: hidden;
  }

  .bookmark-link {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    color: #333;
    padding: 8px;
  }

  .bookmark-favicon {
    width: 28px;
    height: 28px;
    margin-bottom: 6px;
  }

  .bookmark-name {
    font-size: 12px;
    font-weight: 600;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .bookmark-delete {
    position: absolute;
    top: 4px;
    right: 4px;
    background: rgba(255,255,255,0.9);
    border: none;
    color: #f44336;
    cursor: pointer;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: none;
  }

  .bookmark-item:hover .bookmark-delete {
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
