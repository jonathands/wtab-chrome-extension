<script>
  import { onMount, onDestroy } from 'svelte';
  import { updateWidget } from '../../../lib/stores/widgets.js';
  import RssSettingsModal from './RssSettingsModal.svelte';
  import DOMPurify from 'dompurify';
  import { fetchWithTimeout } from '../../../lib/utils/helpers.js';
  import Icon from '../../ui/Icon.svelte';

  export let widget;

  if (!widget.data.title) widget.data.title = 'RSS Reader';
  if (!widget.data.feeds) widget.data.feeds = [];
  if (!widget.data.refreshMinutes || widget.data.refreshMinutes < 1) widget.data.refreshMinutes = 15;
  if (!widget.data.activeFeedIndex) widget.data.activeFeedIndex = 0;
  if (!widget.data.entries) widget.data.entries = [];
  if (!widget.data.lastUpdated) widget.data.lastUpdated = null;

  let isLoading = false;
  let error = null;
  let refreshTimer;
  let showSettings = false;
  let isRefreshing = false;

  const defaultFeeds = [
    { title: 'Google News', url: 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en' },
    { title: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' }
  ];

  function ensureFeeds() {
    if (!widget.data.feeds || widget.data.feeds.length === 0) {
      updateWidget(widget.id, {
        data: { ...widget.data, feeds: defaultFeeds }
      });
      return defaultFeeds;
    }
    return widget.data.feeds;
  }

  async function fetchFeed(url) {
    try {
      const response = await fetchWithTimeout(url, {}, 15000);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'application/xml');

      const parseItems = (nodeList, type) => Array.from(nodeList).map(item => {
        const title = item.querySelector('title')?.textContent?.trim() || 'Untitled';
        const link = item.querySelector('link')?.textContent?.trim()
          || item.querySelector('link')?.getAttribute?.('href')
          || '#';
        const description = item.querySelector('description')?.textContent?.trim()
          || item.querySelector('summary')?.textContent?.trim()
          || '';
        const pubDate = item.querySelector('pubDate')?.textContent?.trim()
          || item.querySelector('published')?.textContent?.trim()
          || null;

        return {
          title,
          link,
          description,
          pubDate,
          isAtom: type === 'atom'
        };
      });

      const rssItems = parseItems(doc.querySelectorAll('item'), 'rss');
      const atomItems = parseItems(doc.querySelectorAll('entry'), 'atom');
      const items = [...rssItems, ...atomItems].slice(0, 30);

      if (items.length === 0) throw new Error('No entries found');
      return items;
    } catch (err) {
      console.error('Failed to fetch feed', url, err);
      throw err;
    }
  }

  async function refreshFeed(index = widget.data.activeFeedIndex) {
    const feeds = ensureFeeds();
    if (!feeds.length) {
      error = 'Please add at least one feed URL';
      return;
    }

    const feedIndex = Math.min(Math.max(index, 0), feeds.length - 1);
    isLoading = true;
    isRefreshing = true;
    error = null;

    try {
      const entries = await fetchFeed(feeds[feedIndex].url);
      updateWidget(widget.id, {
        data: {
          ...widget.data,
          activeFeedIndex: feedIndex,
          entries,
          lastUpdated: new Date().toISOString()
        }
      });
    } catch (err) {
      error = err.message || 'Unable to load feed';
    } finally {
      isLoading = false;
      // Keep animation visible for at least 600ms
      setTimeout(() => {
        isRefreshing = false;
      }, 600);
    }
  }

  function scheduleRefresh() {
    if (refreshTimer) {
      clearInterval(refreshTimer);
      refreshTimer = null;
    }
    const interval = Math.max(1, widget.data.refreshMinutes || 15) * 60_000;
    refreshTimer = setInterval(() => refreshFeed(), interval);
  }

  onMount(() => {
    refreshFeed();
    scheduleRefresh();
  });

  onDestroy(() => {
    if (refreshTimer) {
      clearInterval(refreshTimer);
    }
  });

  function handleSettingsSave(event) {
    const { feeds } = event.detail;
    showSettings = false;
    updateWidget(widget.id, {
      data: {
        ...widget.data,
        feeds,
        activeFeedIndex: 0,
        entries: []
      }
    });
    refreshFeed(0);
    scheduleRefresh();
  }

  function handleSettingsCancel() {
    showSettings = false;
  }

  function selectFeed(index) {
    if (index === widget.data.activeFeedIndex) return;
    refreshFeed(index);
  }

  function formatDate(pubDate) {
    if (!pubDate) return '';
    const date = new Date(pubDate);
    if (Number.isNaN(date.getTime())) return pubDate;
    return date.toLocaleString();
  }

  $: feeds = ensureFeeds();
  $: activeFeed = feeds[Math.min(widget.data.activeFeedIndex || 0, feeds.length - 1)] || feeds[0];
  $: entries = widget.data.entries || [];
  $: lastUpdatedDisplay = widget.data.lastUpdated
    ? new Date(widget.data.lastUpdated).toLocaleTimeString()
    : '—';
</script>

<div class="rss-widget">
  <div class="header">
    <div class="feed-tabs" role="tablist">
      {#each feeds as feed, index}
        <button
          role="tab"
          class:active={index === widget.data.activeFeedIndex}
          on:click={() => selectFeed(index)}
          aria-selected={index === widget.data.activeFeedIndex}
        >
          {feed.title || `Feed ${index + 1}`}
        </button>
      {/each}
    </div>
    <div class="actions">
      <span class="timestamp">Updated {lastUpdatedDisplay}</span>
      <button class="icon-btn" title="Refresh" on:click={() => refreshFeed()} disabled={isLoading}>
        <svg class:spinning={isRefreshing} viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94" />
        </svg>
      </button>
      <button class="icon-btn" title="Manage feeds" on:click={() => showSettings = true}>
        <Icon name="cog" size={18} strokeWidth={1.6} />
      </button>
    </div>
  </div>

  {#if error}
    <div class="error">{error}</div>
  {/if}

  <div class="entries" role="tabpanel">
    {#if isLoading && entries.length === 0}
      <div class="loading">Loading feed…</div>
    {:else if entries.length === 0}
      <div class="empty">
        <p>No items yet.</p>
        <p class="hint">Try refreshing the feed or adjusting your settings.</p>
      </div>
    {:else}
      {#each entries as entry}
        <a class="entry" href={entry.link} target="_blank" rel="noopener noreferrer">
          <div class="entry-title">{entry.title}</div>
          {#if entry.description}
            <div class="entry-summary">{@html DOMPurify.sanitize(entry.description, { ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'], ALLOWED_ATTR: [] })}</div>
          {/if}
          {#if entry.pubDate}
            <div class="entry-date">{formatDate(entry.pubDate)}</div>
          {/if}
        </a>
      {/each}
    {/if}
  </div>

  {#if showSettings}
    <RssSettingsModal
      feeds={feeds}
      on:save={handleSettingsSave}
      on:cancel={handleSettingsCancel}
    />
  {/if}
</div>

<style>
  .rss-widget {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: 100%;
  }

  .header {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: flex-start;
  }

  .feed-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .feed-tabs button {
    padding: 8px 12px;
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.12);
    background: rgba(0, 0, 0, 0.05);
    font-size: 12px;
    font-weight: 600;
    color: #444;
    cursor: pointer;
  }

  .feed-tabs button.active {
    border-color: var(--accent-color);
    color: #fff;
    background: var(--accent-color);
    box-shadow: 0 8px 18px color-mix(in srgb, var(--accent-color) 35%, transparent);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .timestamp {
    font-size: 11px;
    color: #777;
  }

  .icon-btn {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: none;
    background: rgba(0, 0, 0, 0.08);
    color: #333;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.2s, opacity 0.2s;
  }

  .icon-btn:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .icon-btn svg {
    width: 18px;
    height: 18px;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .spinning {
    animation: spin 0.6s linear infinite;
  }

  .icon-btn:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  .entries {
    flex: 1;
    overflow-y: auto;
    display: grid;
    gap: 12px;
    padding-right: 4px;
  }

  .entry {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 14px;
    border-radius: 12px;
    background: rgba(0, 0, 0, 0.04);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
    text-decoration: none;
    color: inherit;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .entry:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  }

  .entry-title {
    font-size: 14px;
    font-weight: 600;
    color: #1f2433;
  }

  .entry-summary {
    font-size: 12px;
    color: #555;
    max-height: 3.5em;
    overflow: hidden;
  }

  .entry-date {
    font-size: 11px;
    color: #777;
  }

  .loading,
  .empty {
    text-align: center;
    padding: 20px;
    color: #777;
  }

  .empty .hint {
    font-size: 11px;
    color: #999;
    margin-top: 6px;
  }

  .error {
    padding: 10px 12px;
    border-radius: 8px;
    background: #ffe8e8;
    color: #d22;
    font-size: 12px;
  }

  :global(body[data-theme="dark"]) .feed-tabs button {
    border-color: rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.08);
    color: #ddd;
  }

  :global(body[data-theme="dark"]) .feed-tabs button.active {
    color: #fff;
    background: color-mix(in srgb, var(--accent-color) 70%, #222 30%);
    border-color: var(--accent-color);
    box-shadow: 0 8px 18px color-mix(in srgb, var(--accent-color) 45%, transparent);
  }

  :global(body[data-theme="dark"]) .timestamp {
    color: #999;
  }

  :global(body[data-theme="dark"]) .icon-btn {
    background: rgba(255, 255, 255, 0.12);
    color: #ddd;
  }

  :global(body[data-theme="dark"]) .entry {
    background: rgba(255, 255, 255, 0.05);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .entry-title {
    color: #f0f0f0;
  }

  :global(body[data-theme="dark"]) .entry-summary,
  :global(body[data-theme="dark"]) .entry-date {
    color: #bbb;
  }

  :global(body[data-theme="dark"]) .error {
    background: rgba(255, 80, 80, 0.2);
    color: #ffaaaa;
  }

  :global(body[data-theme="glass"]) .feed-tabs button {
    border-color: rgba(255, 255, 255, 0.3);
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.85);
  }

  :global(body[data-theme="glass"]) .feed-tabs button.active {
    background: color-mix(in srgb, var(--accent-color) 65%, rgba(255, 255, 255, 0.2));
    border-color: color-mix(in srgb, var(--accent-color) 80%, rgba(255, 255, 255, 0.4));
    color: #fff;
    box-shadow: 0 8px 18px color-mix(in srgb, var(--accent-color) 45%, transparent);
  }

  :global(body[data-theme="glass"]) .timestamp {
    color: rgba(220, 225, 240, 0.72);
  }

  :global(body[data-theme="glass"]) .icon-btn {
    background: rgba(255, 255, 255, 0.12);
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .entry {
    background: var(--glass-surface);
    color: rgba(245, 248, 255, 0.95);
    backdrop-filter: blur(16px);
    border: 1px solid var(--glass-border);
  }

  :global(body[data-theme="glass"]) .entry-title {
    color: rgba(255, 255, 255, 0.98);
  }

  :global(body[data-theme="glass"]) .entry-summary,
  :global(body[data-theme="glass"]) .entry-date {
    color: var(--glass-muted);
  }

  :global(body[data-theme="glass"]) .error {
    background: rgba(255, 80, 80, 0.18);
    color: #ffbcbc;
  }
</style>
