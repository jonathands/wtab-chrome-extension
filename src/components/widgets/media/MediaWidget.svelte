<script>
  import { onMount, onDestroy } from 'svelte';
  import { updateWidget } from '../../../lib/stores/widgets.js';
  import Icon from '../../ui/Icon.svelte';

  export let widget;

  if (!widget.data.title) widget.data.title = 'Media Control';

  let mediaInfo = null;
  let updateInterval = null;
  let activeTabId = null;
  let audibleTabs = [];
  let currentIndex = 0;

  async function updateMediaInfo({ targetTabId = null } = {}) {
    try {
      const tabs = await chrome.tabs.query({});
      const audible = tabs.filter(tab => tab.audible);

      audibleTabs = audible.map(tab => ({
        id: tab.id,
        title: tab.title,
        url: tab.url,
        favIconUrl: tab.favIconUrl,
        windowId: tab.windowId
      }));

      if (!audibleTabs.length) {
        mediaInfo = null;
        activeTabId = null;
        currentIndex = 0;
        return;
      }

      let index = -1;
      if (targetTabId) {
        index = audibleTabs.findIndex(tab => tab.id === targetTabId);
      }
      if (index === -1 && activeTabId) {
        index = audibleTabs.findIndex(tab => tab.id === activeTabId);
      }
      if (index === -1) {
        index = 0;
      }

      const tab = audibleTabs[index];
      activeTabId = tab.id;
      currentIndex = index;

      const host = (() => {
        try {
          return new URL(tab.url).hostname;
        } catch {
          return tab.url;
        }
      })();

      const baseInfo = {
        title: tab.title,
        host,
        url: tab.url,
        favIconUrl: tab.favIconUrl,
        index,
        total: audibleTabs.length
      };

      try {
        const results = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            const video = document.querySelector('video');
            const audio = document.querySelector('audio');
            const media = video || audio;

            if (media) {
              const currentTime = Math.floor(media.currentTime);
              const duration = Math.floor(media.duration);
              const minutes = Math.floor(currentTime / 60);
              const seconds = currentTime % 60;
              const totalMinutes = Math.floor(duration / 60);
              const totalSeconds = duration % 60;

              return {
                isPaused: media.paused,
                currentTime: `${minutes}:${seconds.toString().padStart(2, '0')}`,
                duration: `${totalMinutes}:${totalSeconds.toString().padStart(2, '0')}`,
                hasMedia: true
              };
            }
            return { hasMedia: false };
          }
        });

        if (results && results[0]?.result?.hasMedia) {
          mediaInfo = {
            ...baseInfo,
            currentTime: results[0].result.currentTime,
            duration: results[0].result.duration,
            isPaused: results[0].result.isPaused,
            hasTimeInfo: true
          };
          return;
        }
      } catch (err) {
        // fall through to basic info below
      }

      mediaInfo = {
        ...baseInfo,
        hasTimeInfo: false,
        isPaused: false
      };
    } catch (error) {
      console.error('Error updating media info:', error);
      mediaInfo = null;
      activeTabId = null;
      audibleTabs = [];
      currentIndex = 0;
    }
  }

  async function togglePlayback() {
    if (!activeTabId) return;

    try {
      await chrome.scripting.executeScript({
        target: { tabId: activeTabId },
        func: () => {
          const video = document.querySelector('video');
          const audio = document.querySelector('audio');
          const media = video || audio;

          if (media) {
            if (media.paused) {
              media.play();
            } else {
              media.pause();
            }
          }
        }
      });

      setTimeout(updateMediaInfo, 150);
    } catch (error) {
      console.error('Error toggling playback:', error);
    }
  }

  function selectRelative(offset) {
    if (!audibleTabs.length) return;
    const nextIndex = (currentIndex + offset + audibleTabs.length) % audibleTabs.length;
    const targetId = audibleTabs[nextIndex].id;
    activeTabId = targetId;
    currentIndex = nextIndex;
    updateMediaInfo({ targetTabId: targetId });
  }

  async function focusActiveTab() {
    if (!activeTabId) return;

    try {
      const activeTab = audibleTabs[currentIndex];
      await chrome.tabs.update(activeTabId, { active: true });

      if (activeTab?.windowId !== undefined && chrome.windows?.update) {
        try {
          await chrome.windows.update(activeTab.windowId, { focused: true });
        } catch (windowError) {
          console.warn('Unable to focus window for media tab:', windowError);
        }
      }
    } catch (error) {
      console.error('Error focusing media tab:', error);
    }
  }

  onMount(() => {
    const defaultUpdates = {};
    if (widget.data.hideTitle === undefined) {
      defaultUpdates.hideTitle = true;
    }
    if (widget.data.hideFrame === undefined) {
      defaultUpdates.hideFrame = true;
    }

    if (Object.keys(defaultUpdates).length > 0) {
      updateWidget(widget.id, {
        data: { ...widget.data, ...defaultUpdates }
      });
    }

    updateMediaInfo();
    updateInterval = setInterval(updateMediaInfo, 1000);
  });

  onDestroy(() => {
    if (updateInterval) {
      clearInterval(updateInterval);
    }
  });
</script>

<div class="media-widget">
  <div class="media-controls">
    <button class="media-nav" title="Previous source" on:click={() => selectRelative(-1)} disabled={!mediaInfo || audibleTabs.length <= 1}>
      <Icon name="backward" size={18} />
    </button>

    <button
      class="media-control-btn"
      class:disabled={!mediaInfo}
      on:click={togglePlayback}
      title={mediaInfo ? (mediaInfo.isPaused ? 'Play' : 'Pause') : 'No media to control'}
      disabled={!mediaInfo}
    >
      <Icon name={mediaInfo && !mediaInfo.isPaused ? 'pause' : 'play'} size={22} />
    </button>

    <button class="media-nav" title="Next source" on:click={() => selectRelative(1)} disabled={!mediaInfo || audibleTabs.length <= 1}>
      <Icon name="forward" size={18} />
    </button>
  </div>

  {#if mediaInfo}
    <div class="media-info">
      <div class="media-title">{mediaInfo.title}</div>
      <div class="media-source">
        {#if mediaInfo.favIconUrl}
          <img class="media-favicon" src={mediaInfo.favIconUrl} alt="" aria-hidden="true" />
        {/if}
        <span class="media-host">{mediaInfo.host}</span>
        <button class="media-focus-btn" type="button" on:click={focusActiveTab} title="Go to tab" aria-label="Focus tab playing media">
          <Icon name="arrow-top-right-on-square" size={14} />
        </button>
        {#if mediaInfo.total > 1}
          <span class="media-count">{mediaInfo.index + 1} / {mediaInfo.total}</span>
        {/if}
      </div>
      <div class="media-time">
        {#if mediaInfo.hasTimeInfo}
          {mediaInfo.currentTime} / {mediaInfo.duration}
        {:else}
          Playing audio
        {/if}
      </div>
    </div>
  {:else}
    <div class="media-info empty">
      <div class="media-empty-label">No media playing</div>
    </div>
  {/if}
</div>

<style>
  .media-widget {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    height: 100%;
    justify-content: center;
    text-align: center;
  }

  .media-controls {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .media-nav {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: none;
    background: rgba(0, 0, 0, 0.03);
    color: rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.2s, opacity 0.2s;
  }

  .media-nav:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .media-nav:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  .media-control-btn {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: none;
    background: color-mix(in srgb, var(--accent-color) 30%, transparent);
    color: color-mix(in srgb, var(--accent-color) 80%, white);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s, background 0.2s, opacity 0.2s;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }

  .media-control-btn:hover:not(:disabled) {
    transform: scale(1.08);
    background: color-mix(in srgb, var(--accent-color) 40%, transparent);
  }

  .media-control-btn:disabled,
  .media-control-btn.disabled {
    cursor: default;
    opacity: 0.4;
    transform: none;
    background: rgba(0, 0, 0, 0.05);
    color: rgba(0, 0, 0, 0.25);
  }

  .media-info {
    max-width: 100%;
    padding: 0 10px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .media-info.empty {
    color: #999;
  }

  .media-title {
    font-weight: 600;
    color: #333;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    font-size: 13px;
    line-height: 1.3;
  }

  .media-source {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .media-favicon {
    width: 16px;
    height: 16px;
    border-radius: 4px;
    background: rgba(0, 0, 0, 0.05);
  }

  .media-host {
    font-size: 11px;
    color: #666;
  }

  .media-focus-btn {
    background: none;
    border: none;
    padding: 2px;
    cursor: pointer;
    color: var(--accent-color);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s, opacity 0.2s;
    opacity: 0.7;
  }

  .media-focus-btn:hover {
    opacity: 1;
    transform: translateY(-1px);
  }

  .media-count {
    font-size: 10px;
    color: #888;
  }

  .media-time {
    color: #666;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  .media-empty-label {
    font-size: 12px;
  }

  /* Theme support */
  :global(body[data-theme="dark"]) .media-title {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .media-host {
    color: #ccc;
  }

  :global(body[data-theme="dark"]) .media-focus-btn {
    color: var(--accent-color);
  }

  :global(body[data-theme="dark"]) .media-time {
    color: #999;
  }

  :global(body[data-theme="dark"]) .media-count {
    color: #aaa;
  }

  :global(body[data-theme="dark"]) .media-info.empty {
    color: #777;
  }

  :global(body[data-theme="dark"]) .media-nav {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.5);
  }

  :global(body[data-theme="dark"]) .media-control-btn {
    background: color-mix(in srgb, var(--accent-color) 30%, transparent);
    color: color-mix(in srgb, var(--accent-color) 70%, white);
  }

  :global(body[data-theme="dark"]) .media-control-btn:disabled,
  :global(body[data-theme="dark"]) .media-control-btn.disabled {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.3);
  }

  :global(body[data-theme="glass"]) .media-title {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .media-host {
    color: rgba(255, 255, 255, 0.85);
  }

  :global(body[data-theme="glass"]) .media-focus-btn {
    color: var(--accent-color);
  }

  :global(body[data-theme="glass"]) .media-time {
    color: rgba(255, 255, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .media-count {
    color: rgba(255, 255, 255, 0.7);
  }

  :global(body[data-theme="glass"]) .media-info.empty {
    color: rgba(255, 255, 255, 0.6);
  }

  :global(body[data-theme="glass"]) .media-nav {
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.6);
  }

  :global(body[data-theme="glass"]) .media-control-btn {
    background: color-mix(in srgb, var(--accent-color) 30%, transparent);
    color: color-mix(in srgb, var(--accent-color) 60%, white);
  }

  :global(body[data-theme="glass"]) .media-control-btn:disabled,
  :global(body[data-theme="glass"]) .media-control-btn.disabled {
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.4);
  }

  /* Hide frame mode - make buttons more visible */
  :global(.widget.hide-frame) .media-control-btn {
    background: var(--accent-color);
    color: #fff;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.18);
    opacity: 1;
  }

  :global(.widget.hide-frame) .media-control-btn:hover:not(:disabled) {
    background: color-mix(in srgb, var(--accent-color) 90%, black 10%);
  }

  :global(.widget.hide-frame) .media-control-btn:disabled,
  :global(.widget.hide-frame) .media-control-btn.disabled {
    background: color-mix(in srgb, var(--accent-color) 45%, black 55%);
    color: rgba(255, 255, 255, 0.85);
  }

  :global(.widget.hide-frame) .media-info.empty,
  :global(.widget.hide-frame) .media-empty-label {
    color: color-mix(in srgb, #ffffff 85%, var(--accent-color) 15%);
    text-shadow:
      0 0 6px color-mix(in srgb, var(--accent-color) 25%, #000000 75%),
      0 0 18px color-mix(in srgb, var(--accent-color) 45%, #000000 55%);
    letter-spacing: 0.4px;
  }

  :global(body[data-theme="dark"] .widget.hide-frame) .media-info.empty,
  :global(body[data-theme="dark"] .widget.hide-frame) .media-empty-label,
  :global(body[data-theme="glass"] .widget.hide-frame) .media-info.empty,
  :global(body[data-theme="glass"] .widget.hide-frame) .media-empty-label {
    color: color-mix(in srgb, #ffffff 90%, var(--accent-color) 10%);
  }

  :global(.widget.hide-frame) .media-nav {
    background: rgba(0, 0, 0, 0.4);
    color: rgba(255, 255, 255, 0.8);
  }

  :global(.widget.hide-frame) .media-nav:disabled {
    opacity: 0.5;
  }

  :global(body[data-theme="dark"] .widget.hide-frame) .media-control-btn {
    background: var(--accent-color);
    color: white;
  }

  :global(body[data-theme="dark"] .widget.hide-frame) .media-control-btn:disabled,
  :global(body[data-theme="dark"] .widget.hide-frame) .media-control-btn.disabled {
    background: color-mix(in srgb, var(--accent-color) 55%, black 45%);
    color: rgba(255, 255, 255, 0.88);
  }

  :global(body[data-theme="dark"] .widget.hide-frame) .media-nav {
    background: rgba(255, 255, 255, 0.25);
    color: rgba(255, 255, 255, 0.85);
  }

  :global(body[data-theme="glass"] .widget.hide-frame) .media-control-btn {
    background: var(--accent-color);
    color: white;
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"] .widget.hide-frame) .media-control-btn:disabled,
  :global(body[data-theme="glass"] .widget.hide-frame) .media-control-btn.disabled {
    background: color-mix(in srgb, var(--accent-color) 55%, black 45%);
    color: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(10px);
  }

  :global(body[data-theme="glass"] .widget.hide-frame) .media-nav {
    background: rgba(255, 255, 255, 0.35);
    color: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
  }
</style>
