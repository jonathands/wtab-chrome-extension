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
  <div class="count-row">
    <div class="tab-count-number">{tabCount}</div>
  </div>
  <div class="label-row">
    <div class="tab-count-label">Open Tabs</div>
  </div>
  <button class="export-icon-btn" on:click={exportTabs} title="Export all open tab URLs" aria-label="Export all open tab URLs">
    <svg fill="none" viewBox="0 0 24 24" stroke-width="1.6" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
  </button>
</div>

<style>
  .tab-counter {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 8px 12px;
    text-align: center;
    gap: 8px;
  }

  .count-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .tab-count-number {
    font-size: 48px;
    font-weight: bold;
    color: var(--accent-color);
    line-height: 1;
    margin-bottom: 6px;
  }

  .label-row {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .tab-count-label {
    font-size: 14px;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 0.8px;
  }

  .export-icon-btn {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: none;
    background: color-mix(in srgb, var(--accent-color) 70%, white 30%);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s, background 0.2s, opacity 0.2s;
    opacity: 0;
    pointer-events: none;
  }

  .tab-counter:hover .export-icon-btn {
    opacity: 1;
    pointer-events: auto;
  }

  .export-icon-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    background: color-mix(in srgb, var(--accent-color) 80%, white 20%);
  }

  .export-icon-btn svg {
    width: 16px;
    height: 16px;
  }

  :global(body[data-theme="dark"]) .tab-count-label {
    color: #bbb;
  }

  :global(body[data-theme="dark"]) .export-icon-btn {
    background: color-mix(in srgb, var(--accent-color) 65%, #000 35%);
  }

  :global(body[data-theme="dark"]) .export-icon-btn:hover {
    background: color-mix(in srgb, var(--accent-color) 75%, #000 25%);
  }

  :global(body[data-theme="glass"]) .tab-count-label {
    color: rgba(220, 225, 240, 0.85);
  }

  :global(body[data-theme="glass"]) .export-icon-btn {
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"]) .export-icon-btn:hover {
    background: rgba(255, 255, 255, 0.3);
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
