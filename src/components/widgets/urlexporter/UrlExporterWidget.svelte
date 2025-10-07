<script>
  import { onMount } from 'svelte';
  export let widget;
  
  let tabCount = 0;

  if (!widget.data.title) widget.data.title = 'URL Exporter';

  async function updateStats() {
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

  onMount(updateStats);
</script>

<div class="url-exporter">
  <div class="export-stats">
    <div class="export-stats-number">{tabCount}</div>
    <div class="export-stats-label">Tabs ready to export</div>
  </div>
  <button class="export-btn" on:click={exportTabs}>Export All Tabs</button>
  <div class="export-format-info">Downloads as tabs.json</div>
</div>

<style>
  .export-stats {
    text-align: center;
    padding: 15px;
    background: #f5f5f5;
    border-radius: 8px;
    margin-bottom: 15px;
  }

  .export-stats-number {
    font-size: 32px;
    font-weight: bold;
    color: var(--accent-color);
    margin-bottom: 5px;
  }

  .export-btn {
    width: 100%;
    padding: 12px 20px;
    background: var(--accent-color);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
    margin-bottom: 10px;
  }

  .export-format-info {
    text-align: center;
    font-size: 12px;
    color: #999;
  }
</style>
