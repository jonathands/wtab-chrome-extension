<script>
  import { onMount, onDestroy } from 'svelte';
  import { createEventDispatcher } from 'svelte';
  import { updateWidget } from '../../../lib/stores/widgets.js';
  import { generateId } from '../../../lib/stores/widgets.js';

  export let widget;

  const dispatch = createEventDispatcher();

  // Initialize widget data
  if (!widget.data.title) widget.data.title = 'Photo Album';
  if (!widget.data.photos) widget.data.photos = [];
  if (widget.data.slideshowMode === undefined) widget.data.slideshowMode = true;

  let currentIndex = 0;
  let isPlaying = true;
  let slideshowTimer = null;

  $: mode = widget.data.slideshowMode ? 'slideshow' : 'grid';
  $: hasPhotos = widget.data.photos.length > 0;
  $: showSlideshow = hasPhotos && widget.data.slideshowMode;

  function startSlideshow() {
    if (slideshowTimer) clearInterval(slideshowTimer);

    if (widget.data.photos.length > 0 && isPlaying) {
      slideshowTimer = setInterval(() => {
        currentIndex = (currentIndex + 1) % widget.data.photos.length;
      }, 5000); // 5 seconds per photo
    }
  }

  function stopSlideshow() {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
  }

  function togglePlayPause() {
    isPlaying = !isPlaying;
    if (isPlaying) {
      startSlideshow();
    } else {
      stopSlideshow();
    }
  }

  function previousPhoto() {
    currentIndex = (currentIndex - 1 + widget.data.photos.length) % widget.data.photos.length;
  }

  function nextPhoto() {
    currentIndex = (currentIndex + 1) % widget.data.photos.length;
  }

  function toggleMode() {
    const newMode = !widget.data.slideshowMode;
    updateWidget(widget.id, {
      data: { ...widget.data, slideshowMode: newMode }
    });

    if (newMode) {
      startSlideshow();
    } else {
      stopSlideshow();
    }
  }

  function deletePhoto(photoId) {
    const photos = widget.data.photos.filter(p => p.id !== photoId);
    updateWidget(widget.id, {
      data: { ...widget.data, photos }
    });

    // Adjust current index if needed
    if (currentIndex >= photos.length && photos.length > 0) {
      currentIndex = photos.length - 1;
    }
  }

  function openAddModal() {
    dispatch('openAddItem', {
      widgetId: widget.id,
      type: 'photo',
      title: 'Add Photo'
    });
  }

  // Lifecycle
  onMount(() => {
    if (showSlideshow) {
      startSlideshow();
    }
  });

  onDestroy(() => {
    stopSlideshow();
  });

  // Restart slideshow when mode or photos change
  $: if (showSlideshow) {
    stopSlideshow();
    startSlideshow();
  } else {
    stopSlideshow();
  }
</script>

<div class="photo-widget">
  <div class="photo-controls">
    <button class="widget-add-btn" on:click={openAddModal}>+</button>
    {#if hasPhotos}
      <button class="mode-toggle-btn" on:click={toggleMode} title={widget.data.slideshowMode ? 'Switch to Grid' : 'Switch to Slideshow'}>
        {#if widget.data.slideshowMode}
          <!-- Grid icon -->
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
          </svg>
        {:else}
          <!-- Play icon -->
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
          </svg>
        {/if}
      </button>
    {/if}
  </div>

  {#if !hasPhotos}
    <div class="photo-empty">
      <p>No photos yet</p>
      <p class="photo-empty-hint">Click + to add photos</p>
    </div>
  {:else if showSlideshow}
    <div class="photo-slideshow">
      <div class="photo-slides">
        {#each widget.data.photos as photo, index (photo.id)}
          <div
            class="photo-slide"
            class:active={index === currentIndex}
            style="background-image: url({photo.url})"
          />
        {/each}
      </div>

      <div class="slideshow-controls">
        <button class="slideshow-btn" on:click={previousPhoto} title="Previous">
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 16.811c0 .864-.933 1.405-1.683.977l-7.108-4.062a1.125 1.125 0 010-1.953l7.108-4.062A1.125 1.125 0 0121 8.688v8.123zM11.25 16.811c0 .864-.933 1.405-1.683.977l-7.108-4.062a1.125 1.125 0 010-1.953L9.567 7.71a1.125 1.125 0 011.683.977v8.123z" />
          </svg>
        </button>
        <button class="slideshow-btn play-pause" on:click={togglePlayPause} title={isPlaying ? 'Pause' : 'Play'}>
          {#if isPlaying}
            <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
            </svg>
          {:else}
            <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
            </svg>
          {/if}
        </button>
        <button class="slideshow-btn" on:click={nextPhoto} title="Next">
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8.688c0-.864.933-1.405 1.683-.977l7.108 4.062a1.125 1.125 0 010 1.953l-7.108 4.062A1.125 1.125 0 013 16.81V8.688zM12.75 8.688c0-.864.933-1.405 1.683-.977l7.108 4.062a1.125 1.125 0 010 1.953l-7.108 4.062a1.125 1.125 0 01-1.683-.977V8.688z" />
          </svg>
        </button>
      </div>

      <div class="slideshow-indicator">
        {currentIndex + 1} / {widget.data.photos.length}
      </div>
    </div>
  {:else}
    <div class="photo-grid">
      {#each widget.data.photos as photo (photo.id)}
        <div class="photo-grid-item">
          <img src={photo.url} alt="Photo" />
          <button
            class="photo-delete-btn"
            on:click={() => deletePhoto(photo.id)}
          >
            ×
          </button>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .photo-widget {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .photo-controls {
    display: flex;
    gap: 8px;
    margin-bottom: 10px;
  }

  .widget-add-btn,
  .mode-toggle-btn {
    width: 30px;
    height: 30px;
    background: var(--accent-color);
    color: #fff;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s;
  }

  .widget-add-btn:hover,
  .mode-toggle-btn:hover {
    transform: scale(1.1);
  }

  .mode-toggle-btn {
    background: #666;
  }

  .mode-toggle-btn svg {
    width: 18px;
    height: 18px;
  }

  /* Empty state */
  .photo-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #999;
    text-align: center;
  }

  .photo-empty p {
    margin: 5px 0;
  }

  .photo-empty-hint {
    font-size: 12px;
    color: #ccc;
  }

  /* Grid mode */
  .photo-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 4px;
    overflow-y: auto;
    flex: 1;
  }

  .photo-grid-item {
    position: relative;
    padding-top: 100%;
    background: #f0f0f0;
    border-radius: 2px;
    overflow: hidden;
  }

  .photo-grid-item img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .photo-delete-btn {
    position: absolute;
    top: 5px;
    right: 5px;
    width: 24px;
    height: 24px;
    background: rgba(255, 255, 255, 0.9);
    border: none;
    border-radius: 50%;
    color: #f44336;
    cursor: pointer;
    font-size: 18px;
    display: none;
    align-items: center;
    justify-content: center;
    z-index: 2;
  }

  .photo-grid-item:hover .photo-delete-btn {
    display: flex;
  }

  /* Slideshow mode */
  .photo-slideshow {
    position: relative;
    flex: 1;
    background: #000;
    border-radius: 8px;
    overflow: hidden;
  }

  .photo-slides {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .photo-slide {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-size: contain;
    background-position: center;
    background-repeat: no-repeat;
    opacity: 0;
    transition: opacity 1s ease-in-out;
    pointer-events: none;
  }

  .photo-slide.active {
    opacity: 1;
    z-index: 1;
    pointer-events: auto;
  }

  .slideshow-controls {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 10px;
    background: rgba(0, 0, 0, 0.5);
    padding: 10px 15px;
    border-radius: 25px;
    backdrop-filter: blur(10px);
    z-index: 10;
  }

  .slideshow-btn {
    width: 40px;
    height: 40px;
    background: rgba(255, 255, 255, 0.2);
    border: none;
    border-radius: 50%;
    color: #fff;
    cursor: pointer;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s;
  }

  .slideshow-btn svg {
    width: 20px;
    height: 20px;
  }

  .slideshow-btn:hover {
    background: rgba(255, 255, 255, 0.3);
  }

  .slideshow-btn.play-pause {
    background: var(--accent-color);
  }

  .slideshow-btn.play-pause:hover {
    background: color-mix(in srgb, var(--accent-color) 80%, white);
  }

  .slideshow-indicator {
    position: absolute;
    top: 15px;
    right: 15px;
    background: rgba(0, 0, 0, 0.5);
    color: #fff;
    padding: 5px 12px;
    border-radius: 15px;
    font-size: 12px;
    backdrop-filter: blur(10px);
    z-index: 10;
  }

  /* Theme support */
  :global(body[data-theme="dark"]) .photo-grid-item {
    background: rgba(50, 50, 50, 0.6);
  }

  :global(body[data-theme="dark"]) .photo-empty {
    color: #666;
  }

  :global(body[data-theme="dark"]) .photo-empty-hint {
    color: #555;
  }

  :global(body[data-theme="glass"]) .photo-grid-item {
    background: rgba(255, 255, 255, 0.1);
  }

  :global(body[data-theme="glass"]) .photo-empty {
    color: rgba(255, 255, 255, 0.6);
  }

  :global(body[data-theme="glass"]) .photo-empty-hint {
    color: rgba(255, 255, 255, 0.4);
  }
</style>
