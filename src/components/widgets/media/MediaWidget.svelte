<script>
  import { onMount, onDestroy } from 'svelte';

  export let widget;

  if (!widget.data.title) widget.data.title = 'Media Control';

  let mediaInfo = null;
  let updateInterval = null;
  let activeTabId = null;

  async function updateMediaInfo() {
    try {
      const tabs = await chrome.tabs.query({});
      const audibleTabs = tabs.filter(tab => tab.audible);

      if (audibleTabs.length > 0) {
        const tab = audibleTabs[0];

        try {
          // Try to get detailed media info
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

          if (results && results[0] && results[0].result && results[0].result.hasMedia) {
            mediaInfo = {
              title: tab.title,
              currentTime: results[0].result.currentTime,
              duration: results[0].result.duration,
              isPaused: results[0].result.isPaused,
              hasTimeInfo: true
            };
            activeTabId = tab.id;
          } else {
            // Tab has audio but we can't inject script (e.g., chrome:// pages)
            mediaInfo = {
              title: tab.title,
              hasTimeInfo: false,
              isPaused: false
            };
            activeTabId = tab.id;
          }
        } catch (err) {
          // Can't inject script into this tab
          mediaInfo = {
            title: tab.title,
            hasTimeInfo: false,
            isPaused: false
          };
          activeTabId = tab.id;
        }
      } else {
        // No audible tabs
        mediaInfo = null;
        activeTabId = null;
      }
    } catch (error) {
      console.error('Error updating media info:', error);
      mediaInfo = null;
      activeTabId = null;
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

      // Update immediately after toggle
      setTimeout(updateMediaInfo, 100);
    } catch (error) {
      console.error('Error toggling playback:', error);
    }
  }

  onMount(() => {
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
  {#if mediaInfo}
    <div class="media-status">
      <div class="media-title">{mediaInfo.title}</div>
      {#if mediaInfo.hasTimeInfo}
        <div class="media-time">{mediaInfo.currentTime} / {mediaInfo.duration}</div>
      {:else}
        <div class="media-time">Playing audio</div>
      {/if}
    </div>

    <div class="media-controls">
      <button
        class="media-control-btn"
        on:click={togglePlayback}
        title={mediaInfo.isPaused ? 'Play' : 'Pause'}
      >
        {#if mediaInfo.isPaused}
          <!-- Play icon -->
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
          </svg>
        {:else}
          <!-- Pause icon -->
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
          </svg>
        {/if}
      </button>
    </div>
  {:else}
    <div class="media-no-activity">
      <svg class="media-no-activity-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 9.563C9 9.252 9.252 9 9.563 9h4.874c.311 0 .563.252.563.563v4.874c0 .311-.252.563-.563.563H9.564A.562.562 0 019 14.437V9.564z" />
      </svg>
      <p>No media playing</p>
    </div>
  {/if}
</div>

<style>
  .media-widget {
    display: flex;
    flex-direction: column;
    gap: 15px;
    height: 100%;
  }

  .media-status {
    text-align: center;
    padding: 15px;
    background: #f5f5f5;
    border-radius: 8px;
    flex-shrink: 0;
  }

  .media-title {
    font-weight: 600;
    color: #333;
    margin-bottom: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
  }

  .media-time {
    color: #666;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }

  .media-controls {
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 1;
  }

  .media-control-btn {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    border: none;
    background: var(--accent-color);
    color: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s, background 0.2s;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  .media-control-btn svg {
    width: 28px;
    height: 28px;
  }

  .media-control-btn:hover {
    transform: scale(1.1);
    background: color-mix(in srgb, var(--accent-color) 85%, black);
  }

  .media-control-btn:active {
    transform: scale(1.05);
  }

  .media-no-activity {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    color: #999;
    padding: 40px 20px;
    flex: 1;
  }

  .media-no-activity-icon {
    width: 48px;
    height: 48px;
    margin-bottom: 12px;
    opacity: 0.5;
  }

  .media-no-activity p {
    margin: 0;
    font-size: 14px;
  }

  /* Theme support */
  :global(body[data-theme="dark"]) .media-status {
    background: rgba(50, 50, 50, 0.6);
  }

  :global(body[data-theme="dark"]) .media-title {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .media-time {
    color: #999;
  }

  :global(body[data-theme="dark"]) .media-no-activity {
    color: #666;
  }

  :global(body[data-theme="glass"]) .media-status {
    background: rgba(255, 255, 255, 0.15);
  }

  :global(body[data-theme="glass"]) .media-title {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .media-time {
    color: rgba(255, 255, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .media-no-activity {
    color: rgba(255, 255, 255, 0.6);
  }
</style>
