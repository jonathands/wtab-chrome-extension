<script>
  import { onMount, onDestroy } from 'svelte';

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
        url: tab.url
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
            title: tab.title,
            host,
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
        title: tab.title,
        host,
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
      <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 16.811c0 .864-.933 1.405-1.683.977l-7.108-4.062a1.125 1.125 0 010-1.953l7.108-4.062A1.125 1.125 0 0121 8.688v8.123zM11.25 16.811c0 .864-.933 1.405-1.683.977l-7.108-4.062a1.125 1.125 0 010-1.953L9.567 7.71a1.125 1.125 0 011.683.977v8.123z" />
      </svg>
    </button>

    <button
      class="media-control-btn"
      class:disabled={!mediaInfo}
      on:click={togglePlayback}
      title={mediaInfo ? (mediaInfo.isPaused ? 'Play' : 'Pause') : 'No media to control'}
      disabled={!mediaInfo}
    >
      {#if mediaInfo}
        {#if mediaInfo.isPaused}
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
          </svg>
        {:else}
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
          </svg>
        {/if}
      {:else}
        <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
        </svg>
      {/if}
    </button>

    <button class="media-nav" title="Next source" on:click={() => selectRelative(1)} disabled={!mediaInfo || audibleTabs.length <= 1}>
      <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 8.688c0-.864.933-1.405 1.683-.977l7.108 4.062a1.125 1.125 0 010 1.953l-7.108 4.062A1.125 1.125 0 013 16.81V8.688zM12.75 8.688c0-.864.933-1.405 1.683-.977l7.108 4.062a1.125 1.125 0 010 1.953l-7.108 4.062a1.125 1.125 0 01-1.683-.977V8.688z" />
      </svg>
    </button>
  </div>

  {#if mediaInfo}
    <div class="media-info">
      <div class="media-title">{mediaInfo.title}</div>
      <div class="media-host">{mediaInfo.host}</div>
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
    background: rgba(0, 0, 0, 0.08);
    color: #333;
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

  .media-nav svg {
    width: 18px;
    height: 18px;
  }

  .media-nav:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  .media-control-btn {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: none;
    background: var(--accent-color);
    color: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s, background 0.2s, opacity 0.2s;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.18);
  }

  .media-control-btn svg {
    width: 22px;
    height: 22px;
  }

  .media-control-btn:hover:not(:disabled) {
    transform: scale(1.08);
    background: color-mix(in srgb, var(--accent-color) 85%, black);
  }

  .media-control-btn:disabled,
  .media-control-btn.disabled {
    cursor: default;
    opacity: 0.6;
    transform: none;
    background: rgba(255, 255, 255, 0.2);
    color: rgba(0, 0, 0, 0.35);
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

  .media-host {
    font-size: 11px;
    color: #666;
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
    color: #bbb;
  }

  :global(body[data-theme="dark"]) .media-time {
    color: #999;
  }

  :global(body[data-theme="dark"]) .media-info.empty {
    color: #777;
  }

  :global(body[data-theme="dark"]) .media-nav {
    background: rgba(255, 255, 255, 0.12);
    color: #ddd;
  }

  :global(body[data-theme="glass"]) .media-title {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .media-host {
    color: rgba(255, 255, 255, 0.75);
  }

  :global(body[data-theme="glass"]) .media-time {
    color: rgba(255, 255, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .media-info.empty {
    color: rgba(255, 255, 255, 0.6);
  }

  :global(body[data-theme="glass"]) .media-nav {
    background: rgba(255, 255, 255, 0.25);
    color: rgba(255, 255, 255, 0.9);
  }
</style>
