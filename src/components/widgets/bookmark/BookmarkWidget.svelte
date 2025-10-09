<script>
  import { updateWidget } from '../../../lib/stores/widgets.js';
  import { getFaviconUrl } from '../../../lib/utils/helpers.js';

  export let widget;

  if (!widget.data.title) widget.data.title = 'Bookmarks';
  if (!widget.data.bookmarks) widget.data.bookmarks = [];

  function handleDelete(bookmarkId) {
    const bookmarks = widget.data.bookmarks.filter(b => b.id !== bookmarkId);
    updateWidget(widget.id, { data: { ...widget.data, bookmarks } });
  }
</script>

<div class="bookmark-widget">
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
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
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
    gap: 6px;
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
    background: rgba(255, 255, 255, 0.9);
    border: none;
    color: #f44336;
    cursor: pointer;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: none;
    align-items: center;
    justify-content: center;
    transition: opacity 0.2s;
  }

  .bookmark-item:hover .bookmark-delete {
    display: flex;
  }

  /* Dark theme */
  :global(body[data-theme="dark"]) .bookmark-item {
    background: rgba(255, 255, 255, 0.08);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
  }

  :global(body[data-theme="dark"]) .bookmark-link {
    color: #f0f0f0;
  }

  :global(body[data-theme="dark"]) .bookmark-name {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .bookmark-delete {
    background: rgba(0, 0, 0, 0.5);
    color: #ff7777;
  }

  /* Glass theme */
  :global(body[data-theme="glass"]) .bookmark-item {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(12px);
  }

  :global(body[data-theme="glass"]) .bookmark-link {
    color: rgba(255, 255, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .bookmark-name {
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .bookmark-delete {
    background: rgba(0, 0, 0, 0.35);
    color: rgba(255, 255, 255, 0.9);
  }

  /* Hide frame mode - make bookmarks less transparent */
  :global(.widget.hide-frame) .bookmark-item {
    background: rgba(255, 255, 255, 0.85) !important;
  }

  :global(body[data-theme="dark"] .widget.hide-frame) .bookmark-item {
    background: rgba(255, 255, 255, 0.35) !important;
  }

  :global(body[data-theme="glass"] .widget.hide-frame) .bookmark-item {
    background: rgba(255, 255, 255, 0.35) !important;
    backdrop-filter: blur(16px);
  }

  :global(.widget.hide-frame) .bookmark-grid {
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    max-width: 540px;
    margin: 0 auto;
    width: 100%;
    justify-items: stretch;
  }
</style>
