<script>
  import { onMount, onDestroy } from 'svelte';
  import { updateWidget } from '../../../lib/stores/widgets.js';

  export let widget;

  // Initialize widget data
  if (!widget.data.title) widget.data.title = 'Photo Album';
  if (!widget.data.photos) widget.data.photos = [];
  if (widget.data.slideshowMode === undefined) widget.data.slideshowMode = true;

  let currentIndex = 0;
  let isPlaying = true;
  let slideshowTimer = null;
  let lightboxOpen = false;
  let lightboxPhoto = null;

  $: mode = widget.data.slideshowMode ? 'slideshow' : 'grid';
  $: hasPhotos = widget.data.photos.length > 0;
  $: showSlideshow = hasPhotos && widget.data.slideshowMode;
  $: hideFrame = !!widget.data.hideFrame;
  const MINIMUM_SLIDESHOW_HEIGHT = 220;
  $: slideshowHeight = hideFrame && showSlideshow
    ? Math.max(MINIMUM_SLIDESHOW_HEIGHT, widget?.height ?? MINIMUM_SLIDESHOW_HEIGHT)
    : null;
  $: slideshowStyle = slideshowHeight
    ? `min-height: ${slideshowHeight}px; height: ${slideshowHeight}px;`
    : '';

  function openLightbox(photo) {
    lightboxPhoto = photo;
    lightboxOpen = true;
  }

  function closeLightbox() {
    lightboxOpen = false;
    lightboxPhoto = null;
  }

  function handleLightboxBackdropClick(e) {
    if (e.target === e.currentTarget) {
      closeLightbox();
    }
  }

  function lightboxPrevious() {
    const currentPhotoIndex = widget.data.photos.findIndex(p => p.id === lightboxPhoto.id);
    const prevIndex = (currentPhotoIndex - 1 + widget.data.photos.length) % widget.data.photos.length;
    lightboxPhoto = widget.data.photos[prevIndex];
  }

  function lightboxNext() {
    const currentPhotoIndex = widget.data.photos.findIndex(p => p.id === lightboxPhoto.id);
    const nextIndex = (currentPhotoIndex + 1) % widget.data.photos.length;
    lightboxPhoto = widget.data.photos[nextIndex];
  }

  function handleLightboxKeydown(e) {
    if (!lightboxOpen) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      lightboxPrevious();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      lightboxNext();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    }
  }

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

  {#if !hasPhotos}
    <div class="photo-empty">
      <p>No photos yet</p>
      <p class="photo-empty-hint">Use the + button in the header to add photos</p>
    </div>
  {:else if showSlideshow}
    <div class="photo-slideshow" style={slideshowStyle}>
      <div class="photo-slides">
        {#each widget.data.photos as photo, index (photo.id)}
          <div
            class="photo-slide"
            class:active={index === currentIndex}
            style="background-image: url({photo.url})"
            on:click={() => openLightbox(photo)}
            role="button"
            tabindex="0"
            on:keydown={(e) => e.key === 'Enter' && openLightbox(photo)}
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
          <img
            src={photo.url}
            alt="Photo"
            on:click={() => openLightbox(photo)}
            role="button"
            tabindex="0"
            on:keydown={(e) => e.key === 'Enter' && openLightbox(photo)}
          />
          <button
            class="photo-delete-btn"
            on:click|stopPropagation={() => deletePhoto(photo.id)}
          >
            ×
          </button>
        </div>
      {/each}
    </div>
  {/if}
</div>

<svelte:window on:keydown={handleLightboxKeydown} />

{#if lightboxOpen && lightboxPhoto}
  <div class="lightbox" on:click={handleLightboxBackdropClick}>
    <button class="lightbox-close" on:click={closeLightbox} aria-label="Close lightbox">
      ×
    </button>

    {#if widget.data.photos.length > 1}
      <button class="lightbox-nav lightbox-prev" on:click={lightboxPrevious} aria-label="Previous image">
        <svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
      </button>

      <button class="lightbox-nav lightbox-next" on:click={lightboxNext} aria-label="Next image">
        <svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </button>
    {/if}

    <div class="lightbox-image-container">
      <img src={lightboxPhoto.url} alt="Photo" class="lightbox-image" />
    </div>

    {#if widget.data.photos.length > 1}
      <div class="lightbox-counter">
        {widget.data.photos.findIndex(p => p.id === lightboxPhoto.id) + 1} / {widget.data.photos.length}
      </div>
    {/if}
  </div>
{/if}

<style>
  .photo-widget {
    height: 100%;
    display: flex;
    flex-direction: column;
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
    padding: 0;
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
    cursor: pointer;
    transition: transform 0.2s;
  }

  .photo-grid-item img:hover {
    transform: scale(1.05);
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
    border-radius: 0;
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
    cursor: pointer;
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

  :global(.widget.hide-frame) .photo-widget {
    align-self: stretch;
    width: 100%;
  }

  :global(.widget.hide-frame) .photo-slideshow {
    width: 100%;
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

  /* Lightbox */
  .lightbox {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.96);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    backdrop-filter: blur(20px);
    animation: fadeIn 0.3s ease-out;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .lightbox-image-container {
    display: flex;
    align-items: center;
    justify-content: center;
    max-width: 85vw;
    max-height: 85vh;
    animation: zoomIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .lightbox-image {
    max-width: 100%;
    max-height: 85vh;
    object-fit: contain;
    border-radius: 8px;
    box-shadow: 0 25px 80px rgba(0, 0, 0, 0.6);
    user-select: none;
  }

  @keyframes zoomIn {
    from {
      transform: scale(0.85);
      opacity: 0;
    }
    to {
      transform: scale(1);
      opacity: 1;
    }
  }

  .lightbox-close {
    position: absolute;
    top: 30px;
    right: 30px;
    width: 56px;
    height: 56px;
    background: rgba(0, 0, 0, 0.6);
    border: 2px solid rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    color: #fff;
    font-size: 36px;
    font-weight: 300;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    backdrop-filter: blur(10px);
    z-index: 10001;
  }

  .lightbox-close:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.4);
    transform: scale(1.1) rotate(90deg);
  }

  .lightbox-nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 60px;
    height: 60px;
    background: rgba(0, 0, 0, 0.6);
    border: 2px solid rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    backdrop-filter: blur(10px);
    z-index: 10001;
  }

  .lightbox-nav svg {
    width: 28px;
    height: 28px;
  }

  .lightbox-nav:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.4);
    transform: translateY(-50%) scale(1.1);
  }

  .lightbox-prev {
    left: 30px;
  }

  .lightbox-next {
    right: 30px;
  }

  .lightbox-counter {
    position: absolute;
    bottom: 30px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.7);
    color: #fff;
    padding: 8px 20px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 500;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.15);
    z-index: 10001;
  }
</style>
