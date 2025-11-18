<script>
  import { createEventDispatcher } from 'svelte';
  import { updateWidget, widgets } from '../../lib/stores/widgets.js';
  import { getTodayDate, isValidUrl, normalizeUrl } from '../../lib/utils/helpers.js';
  import { generateId } from '../../lib/stores/widgets.js';

  export let config;

  const dispatch = createEventDispatcher();

  let formData = {
    date: getTodayDate()
  };
  let isDragging = false;
  let fileInput;

  $: widget = $widgets.find(w => w.id === config.widgetId);

  function handleSubmit() {
    if (config.type === 'todo') {
      if (!formData.text?.trim()) return;

      const todos = [...(widget.data.todos || []), {
        id: generateId(),
        text: formData.text,
        date: formData.date || getTodayDate(),
        completed: false
      }];

      updateWidget(widget.id, { data: { ...widget.data, todos } });
    } else if (config.type === 'bookmark') {
      if (!formData.name?.trim() || !formData.url?.trim()) return;
      if (!isValidUrl(formData.url)) {
        alert('Please enter a valid URL');
        return;
      }

      const bookmarks = [...(widget.data.bookmarks || []), {
        id: generateId(),
        name: formData.name,
        url: normalizeUrl(formData.url)
      }];

      updateWidget(widget.id, { data: { ...widget.data, bookmarks } });
    } else if (config.type === 'photo') {
      // Photo uploads are handled in processFiles function
      // This handles URL-based photo adding (if we add that back)
      if (!formData.url?.trim()) return;

      const photos = [...(widget.data.photos || []), {
        id: generateId(),
        url: formData.url
      }];

      updateWidget(widget.id, { data: { ...widget.data, photos } });
    }

    dispatch('close');
  }

  function handleCancel() {
    dispatch('close');
  }

  function handleFileSelect(event) {
    const files = Array.from(event.target.files || []);
    processFiles(files);
  }

  function processFiles(files) {
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        return false;
      }
      if (file.size > 1024 * 1024) { // 1MB limit
        alert(`${file.name} is too large. Maximum size is 1MB.`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    // Read all valid files
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoData = {
          id: generateId(),
          url: e.target.result
        };

        // Add to widget immediately
        const photos = [...(widget.data.photos || []), photoData];
        updateWidget(widget.id, { data: { ...widget.data, photos } });
      };
      reader.readAsDataURL(file);
    });

    // Close modal after processing
    dispatch('close');
  }

  function handleDragOver(event) {
    event.preventDefault();
    isDragging = true;
  }

  function handleDragLeave(event) {
    event.preventDefault();
    isDragging = false;
  }

  function handleDrop(event) {
    event.preventDefault();
    isDragging = false;

    const files = Array.from(event.dataTransfer.files || []);
    processFiles(files);
  }

  function triggerFileInput() {
    fileInput?.click();
  }
</script>

<svelte:window on:keydown={(e) => {
  if (e.key === 'Escape') dispatch('close');
  if (e.key === 'Enter' && !e.shiftKey) handleSubmit();
}} />

<div class="modal" on:click={(e) => e.target === e.currentTarget && dispatch('close')}>
  <div class="modal-content">
    <h2>{config.title || 'Add Item'}</h2>

    <div class="form">
      {#if config.type === 'todo'}
        <div class="form-group">
          <input type="text" placeholder="Task name..." bind:value={formData.text} />
        </div>
        <div class="form-group">
          <input type="date" bind:value={formData.date} />
        </div>
      {:else if config.type === 'bookmark'}
        <div class="form-group">
          <input type="text" placeholder="Bookmark name..." bind:value={formData.name} />
        </div>
        <div class="form-group">
          <input type="url" placeholder="URL (e.g., google.com)..." bind:value={formData.url} />
        </div>
      {:else if config.type === 'photo'}
        <div
          class="drop-zone"
          class:dragging={isDragging}
          on:dragover={handleDragOver}
          on:dragleave={handleDragLeave}
          on:drop={handleDrop}
          on:click={triggerFileInput}
        >
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          <div class="drop-zone-text">
            {#if isDragging}
              Drop images here
            {:else}
              Click to select photos
            {/if}
          </div>
          <div class="drop-zone-hint">
            <strong>Select multiple files at once!</strong><br>
            Drag & drop supported • Max 1MB per image
          </div>
        </div>

        <input
          type="file"
          accept="image/*"
          multiple
          bind:this={fileInput}
          on:change={handleFileSelect}
          style="display: none;"
        />
      {/if}
    </div>

    <div class="button-group">
      <button class="btn-cancel" on:click={handleCancel}>Cancel</button>
      <button class="btn-save" on:click={handleSubmit}>Add</button>
    </div>
  </div>
</div>

<style>
  .modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2000;
  }

  .modal-content {
    background: #fff;
    padding: 30px;
    border-radius: 10px;
    width: 90%;
    max-width: 500px;
  }

  .modal-content h2 {
    margin-top: 0;
    color: #333;
  }

  .form {
    margin-bottom: 20px;
  }

  .form-group {
    margin-bottom: 10px;
  }

  .form-group input {
    width: 100%;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 5px;
    font-size: 14px;
  }

  .drop-zone {
    border: 2px dashed #ddd;
    border-radius: 8px;
    padding: 30px;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s;
    background: #fafafa;
  }

  .drop-zone:hover {
    border-color: var(--accent-color);
    background: #f5f5f5;
  }

  .drop-zone.dragging {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 10%, white);
  }

  .drop-zone svg {
    width: 48px;
    height: 48px;
    color: #999;
    margin-bottom: 10px;
  }

  .drop-zone-text {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin-bottom: 5px;
  }

  .drop-zone-hint {
    font-size: 12px;
    color: #999;
  }

  .button-group {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
  }

  button {
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
  }

  .btn-save {
    background: var(--accent-color);
    color: #fff;
  }

  .btn-cancel {
    background: #f44336;
    color: #fff;
  }
</style>
