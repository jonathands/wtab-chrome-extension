<script>
  import { onMount, onDestroy } from 'svelte';
  export let widget;

  let tabCount = 0;
  let interval;

if (!widget.data.title) widget.data.title = 'Open Tabs Counter';

  async function updateCount() {
    try {
      const tabs = await chrome.tabs.query({});
      tabCount = tabs.length;
    } catch (err) {
      tabCount = 0;
    }
  }

  async function exportTabs() {
    try {
      const tabs = await chrome.tabs.query({});
      const data = JSON.stringify({
        exportDate: new Date().toISOString(),
        totalTabs: tabs.length,
        tabs: tabs.map(t => ({ title: t.title, url: t.url, id: t.id }))
      }, null, 2);

      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tabs-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to export tabs');
    }
  }

  onMount(() => {
    updateCount();
    interval = setInterval(updateCount, 2000);
  });

  onDestroy(() => {
    if (interval) clearInterval(interval);
  });
</script>

<div class="tab-counter">
  <div class="tab-count-number">{tabCount}</div>
  <div class="tab-count-label">Open Tabs</div>
  <button class="export-btn" on:click={exportTabs}>
    <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
    Export all open tab URLs
  </button>
</div>

<style>
  .tab-counter {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 18px 20px;
    text-align: center;
    gap: 10px;
  }

  .tab-count-number {
    font-size: 48px;
    font-weight: bold;
    color: var(--accent-color);
    line-height: 1;
    margin-bottom: 6px;
  }

  .tab-count-label {
    font-size: 14px;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 0.8px;
  }

  .export-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    background: var(--accent-color);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
    font-size: 13px;
    transition: opacity 0.2s;
  }

  .export-btn:hover {
    opacity: 0.9;
  }

  .export-btn svg {
    width: 18px;
    height: 18px;
  }

  :global(.widget.hide-frame) .tab-count-label {
    color: color-mix(in srgb, #ffffff 80%, var(--accent-color) 20%);
    text-shadow:
      0 0 6px color-mix(in srgb, var(--accent-color) 25%, #000000 75%),
      0 0 18px color-mix(in srgb, var(--accent-color) 45%, #000000 55%);
    letter-spacing: 1px;
  }

  :global(body[data-theme="dark"] .widget.hide-frame) .tab-count-label,
  :global(body[data-theme="glass"] .widget.hide-frame) .tab-count-label {
    color: color-mix(in srgb, #ffffff 88%, var(--accent-color) 12%);
  }
</style>
