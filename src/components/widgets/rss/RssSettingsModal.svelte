<script>
  import { createEventDispatcher } from 'svelte';

  export let feeds = [];

  const dispatch = createEventDispatcher();

  let localFeeds = feeds.length ? feeds.map(f => ({ ...f })) : [{ title: '', url: '' }];

  function addFeed() {
    localFeeds = [...localFeeds, { title: '', url: '' }];
  }

  function removeFeed(index) {
    if (localFeeds.length === 1) {
      localFeeds = [{ title: '', url: '' }];
      return;
    }
    localFeeds = localFeeds.filter((_, i) => i !== index);
  }

  function handleSave() {
    const sanitized = localFeeds
      .map(feed => ({ title: feed.title.trim(), url: feed.url.trim() }))
      .filter(feed => feed.url);

    dispatch('save', { feeds: sanitized });
  }

  function handleCancel() {
    dispatch('cancel');
  }
</script>

<div class="modal" role="dialog" aria-modal="true">
  <div class="modal-content">
    <header>
      <h3>RSS Feeds</h3>
      <button class="close" on:click={handleCancel} aria-label="Close">×</button>
    </header>

    <div class="body">
      {#each localFeeds as feed, index}
        <div class="feed-row">
          <div class="input-group">
            <label>
              Title (optional)
              <input type="text" bind:value={feed.title} placeholder={`Feed ${index + 1}`} />
            </label>
            <label>
              Feed URL
              <input type="url" bind:value={feed.url} placeholder="https://example.com/rss" required />
            </label>
          </div>
          <button class="remove" on:click={() => removeFeed(index)} aria-label="Remove feed">×</button>
        </div>
      {/each}

      <button class="add" on:click={addFeed}>+ Add another feed</button>
      <p class="hint">Add one or more RSS/Atom feed URLs. Empty rows are ignored.</p>
    </div>

    <footer>
      <button class="ghost" on:click={handleCancel}>Cancel</button>
      <button class="primary" on:click={handleSave}>Save</button>
    </footer>
  </div>
</div>

<style>
  .modal {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 80;
  }

  .modal-content {
    width: min(420px, 94vw);
    background: rgba(255, 255, 255, 0.97);
    border-radius: 14px;
    box-shadow: 0 18px 32px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 22px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  h3 {
    margin: 0;
    font-size: 17px;
    font-weight: 600;
    color: #333;
  }

  .close {
    border: none;
    background: none;
    color: #666;
    font-size: 24px;
    cursor: pointer;
    line-height: 1;
    padding: 0;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 20px 22px;
    max-height: 60vh;
    overflow-y: auto;
  }

  .feed-row {
    display: flex;
    gap: 12px;
    align-items: flex-end;
  }

  .input-group {
    flex: 1;
    display: grid;
    gap: 10px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #555;
  }

  input[type="text"],
  input[type="url"] {
    padding: 9px 12px;
    border-radius: 8px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    font-size: 14px;
    background: rgba(255, 255, 255, 0.95);
  }

  .remove {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: none;
    background: rgba(0, 0, 0, 0.08);
    color: #444;
    cursor: pointer;
  }

  .remove:hover {
    background: rgba(0, 0, 0, 0.12);
  }

  .add {
    align-self: flex-start;
    border: none;
    background: rgba(0, 0, 0, 0.06);
    padding: 8px 12px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
  }

  .add:hover {
    background: rgba(0, 0, 0, 0.1);
  }

  .hint {
    font-size: 11px;
    color: #777;
  }

  footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 16px 22px;
    background: rgba(0, 0, 0, 0.03);
  }

  .primary,
  .ghost {
    border-radius: 8px;
    border: none;
    padding: 10px 16px;
    font-weight: 600;
    cursor: pointer;
  }

  .ghost {
    background: rgba(0, 0, 0, 0.05);
    color: #555;
  }

  .primary {
    background: var(--accent-color);
    color: #fff;
  }

  .primary:hover {
    opacity: 0.9;
  }

  .ghost:hover {
    background: rgba(0, 0, 0, 0.08);
  }

  :global(body[data-theme="dark"]) .modal-content {
    background: rgba(25, 25, 25, 0.97);
  }

  :global(body[data-theme="dark"]) h3,
  :global(body[data-theme="dark"]) label {
    color: #eee;
  }

  :global(body[data-theme="dark"]) input[type="text"],
  :global(body[data-theme="dark"]) input[type="url"] {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.15);
    color: #f2f2f2;
  }

  :global(body[data-theme="dark"]) .add {
    background: rgba(255, 255, 255, 0.08);
    color: #ddd;
  }

  :global(body[data-theme="dark"]) .remove {
    background: rgba(255, 255, 255, 0.1);
    color: #ddd;
  }

  :global(body[data-theme="dark"]) footer {
    background: rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="glass"]) .modal-content {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(20px);
  }

  :global(body[data-theme="glass"]) h3,
  :global(body[data-theme="glass"]) label {
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) input[type="text"],
  :global(body[data-theme="glass"]) input[type="url"] {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.25);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .add,
  :global(body[data-theme="glass"]) .remove,
  :global(body[data-theme="glass"]) .ghost {
    background: rgba(255, 255, 255, 0.25);
    color: rgba(255, 255, 255, 0.9);
  }

  :global(body[data-theme="glass"]) footer {
    background: rgba(255, 255, 255, 0.18);
  }
</style>
