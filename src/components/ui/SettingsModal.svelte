<script>
  import { createEventDispatcher } from 'svelte';
  import { theme, accentColor, fontFamily, backgroundCategory, backgroundUrl, saveSettings, getCurrentBackgroundUrl } from '../../lib/stores/settings.js';
  import { widgets } from '../../lib/stores/widgets.js';
  import Swal from 'sweetalert2';

  const dispatch = createEventDispatcher();

  let localTheme = $theme;
  let localAccent = $accentColor;
  let localFont = $fontFamily;
  let localBgCategory = $backgroundCategory;
  let localBgUrl = $backgroundUrl;

  async function handleSave() {
    await saveSettings({
      theme: localTheme,
      accentColor: localAccent,
      fontFamily: localFont,
      backgroundCategory: localBgCategory,
      backgroundUrl: localBgUrl
    });
    dispatch('close');
  }

  function handleSaveCurrentBackground() {
    const currentUrl = getCurrentBackgroundUrl();
    if (currentUrl) {
      localBgUrl = currentUrl;
    }
  }

  function handleCancel() {
    dispatch('close');
  }

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) {
      dispatch('close');
    }
  }

  function selectTheme(themeValue) {
    localTheme = themeValue;
  }

  async function handleResetWidgets() {
    const result = await Swal.fire({
      title: 'Reset All Widgets?',
      text: 'This will permanently delete all your widgets. This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f44336',
      cancelButtonColor: '#999',
      confirmButtonText: 'Reset All',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      // Clear all widgets
      widgets.set([]);
      await chrome.storage.sync.set({ widgets: [] });

      await Swal.fire({
        title: 'Widgets Deleted',
        text: 'All widgets have been removed.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
    }
  }
</script>

<svelte:window on:keydown={(e) => {
  if (e.key === 'Escape') dispatch('close');
  if (e.key === 'Enter') handleSave();
}} />

<div class="modal" on:click={handleBackdropClick}>
  <div class="modal-content">
    <div class="modal-header">
      <h2>Settings</h2>
      <button class="close-btn" on:click={handleCancel}>×</button>
    </div>

    <div class="modal-body">
      <div class="theme-selector">
      <div class="theme-selector-label">Theme Style</div>
      <div class="theme-options" role="group" aria-label="Theme selection">
        <button
          type="button"
          class="theme-option"
          class:active={localTheme === 'light'}
          on:click={() => selectTheme('light')}
          aria-pressed={localTheme === 'light'}
        >
          <div class="theme-option-label">Light</div>
          <div class="theme-option-preview light"></div>
        </button>
        <button
          type="button"
          class="theme-option"
          class:active={localTheme === 'dark'}
          on:click={() => selectTheme('dark')}
          aria-pressed={localTheme === 'dark'}
        >
          <div class="theme-option-label">Dark</div>
          <div class="theme-option-preview dark"></div>
        </button>
        <button
          type="button"
          class="theme-option"
          class:active={localTheme === 'glass'}
          on:click={() => selectTheme('glass')}
          aria-pressed={localTheme === 'glass'}
        >
          <div class="theme-option-label">Glass</div>
          <div class="theme-option-preview glass"></div>
        </button>
      </div>
    </div>

    <div class="form-group">
      <label for="accentColor">Accent Color</label>
      <select id="accentColor" bind:value={localAccent}>
        <option value="blue">Blue</option>
        <option value="green">Green</option>
        <option value="purple">Purple</option>
        <option value="red">Red</option>
        <option value="orange">Orange</option>
        <option value="pink">Pink</option>
        <option value="teal">Teal</option>
      </select>
    </div>

    <div class="form-group">
      <label for="fontFamily">Font Family</label>
      <select id="fontFamily" bind:value={localFont}>
        <option value="system">System Default</option>
        <option value="arial">Arial</option>
        <option value="helvetica">Helvetica</option>
        <option value="georgia">Georgia</option>
        <option value="times">Times New Roman</option>
        <option value="courier">Courier New</option>
        <option value="verdana">Verdana</option>
        <option value="comic">Comic Sans MS</option>
        <option value="roboto">Roboto</option>
      </select>
    </div>

    <div class="form-group">
      <label for="backgroundUrl">Custom Background URL (optional)</label>
      <div class="background-url-group">
        <input
          id="backgroundUrl"
          type="text"
          bind:value={localBgUrl}
          placeholder="https://example.com/image.jpg"
        />
        <button
          type="button"
          class="btn-save-current"
          on:click={handleSaveCurrentBackground}
          title="Save current background URL"
        >
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
        </button>
      </div>
      <div class="hint">Leave empty to use random background from category</div>
    </div>

    <div class="form-group">
      <label for="backgroundCategory">Background Category</label>
      <select id="backgroundCategory" bind:value={localBgCategory}>
        <option value="nature">Nature</option>
        <option value="city">City</option>
        <option value="minimal">Minimal</option>
        <option value="abstract">Abstract</option>
        <option value="mountains">Mountains</option>
        <option value="ocean">Ocean</option>
        <option value="space">Space</option>
        <option value="architecture">Architecture</option>
      </select>
    </div>

      <div class="danger-zone">
        <h3>Danger Zone</h3>
        <button class="btn-reset" on:click={handleResetWidgets}>Reset All Widgets</button>
      </div>

      <div class="button-group">
        <button class="btn-cancel" on:click={handleCancel}>Cancel</button>
        <button class="btn-save" on:click={handleSave}>Save</button>
      </div>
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
    background: rgba(255, 255, 255, 0.95);
    border-radius: 10px;
    width: 90%;
    max-width: 500px;
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    overflow: hidden;
  }

  .modal-header {
    background: rgba(0, 0, 0, 0.05);
    padding: 15px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }

  .modal-header h2 {
    margin: 0;
    color: #333;
    font-size: 18px;
    font-weight: 600;
    flex: 1;
    text-align: center;
  }

  .close-btn {
    background: none;
    border: none;
    color: #666;
    cursor: pointer;
    font-size: 28px;
    line-height: 1;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: all 0.2s;
  }

  .close-btn:hover {
    background: rgba(0, 0, 0, 0.1);
    color: #333;
  }

  .modal-body {
    padding: 30px;
    max-height: 70vh;
    overflow-y: auto;
  }

  .theme-selector {
    margin-bottom: 20px;
  }

  .theme-selector-label {
    display: block;
    margin-bottom: 10px;
    font-weight: bold;
    color: #333;
  }

  .theme-options {
    display: flex;
    gap: 10px;
  }

  .theme-option {
    flex: 1;
    padding: 15px;
    border: 2px solid #ddd;
    border-radius: 5px;
    cursor: pointer;
    text-align: center;
    transition: all 0.3s;
    background: #f9f9f9;
    font-family: inherit;
    font-size: inherit;
  }

  .theme-option:hover {
    border-color: var(--accent-color);
  }

  .theme-option.active {
    border-color: var(--accent-color);
    background: color-mix(in srgb, var(--accent-color) 15%, white);
  }

  .theme-option-label {
    font-weight: bold;
    margin-bottom: 5px;
    color: #333;
  }

  .theme-option-preview {
    width: 100%;
    height: 30px;
    border-radius: 3px;
    margin-top: 5px;
  }

  .theme-option-preview.light {
    background: linear-gradient(135deg, #fff 50%, #f5f5f5 50%);
  }

  .theme-option-preview.dark {
    background: linear-gradient(135deg, #1a1a1a 50%, #333 50%);
  }

  .theme-option-preview.glass {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.3) 50%, rgba(255, 255, 255, 0.1) 50%);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }

  .form-group {
    margin-bottom: 20px;
  }

  .form-group label {
    display: block;
    margin-bottom: 5px;
    color: #333;
    font-weight: bold;
  }

  .form-group select,
  .form-group input[type="text"] {
    width: 100%;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 5px;
    font-size: 14px;
    background: white;
  }

  .form-group select {
    cursor: pointer;
  }

  .background-url-group {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .background-url-group input {
    flex: 1;
  }

  .btn-save-current {
    padding: 10px;
    background: var(--accent-color);
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .btn-save-current svg {
    width: 20px;
    height: 20px;
  }

  .btn-save-current:hover {
    opacity: 0.9;
  }

  .hint {
    margin-top: 5px;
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

  .danger-zone {
    margin-top: 30px;
    padding-top: 20px;
    border-top: 2px solid #f44336;
  }

  .danger-zone h3 {
    margin: 0 0 15px 0;
    color: #f44336;
    font-size: 16px;
  }

  .btn-reset {
    width: 100%;
    padding: 12px 20px;
    background: #fff;
    color: #f44336;
    border: 2px solid #f44336;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    transition: all 0.2s;
  }

  .btn-reset:hover {
    background: #f44336;
    color: #fff;
  }

  /* Dark theme support */
  :global(body[data-theme="dark"]) .modal-content {
    background: rgba(30, 30, 30, 0.95);
  }

  :global(body[data-theme="dark"]) .modal-header {
    background: rgba(0, 0, 0, 0.3);
    border-bottom-color: rgba(255, 255, 255, 0.1);
  }

  :global(body[data-theme="dark"]) .modal-header h2 {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .close-btn {
    color: #999;
  }

  :global(body[data-theme="dark"]) .close-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .theme-selector-label,
  :global(body[data-theme="dark"]) .form-group label {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .theme-option {
    background: rgba(50, 50, 50, 0.5);
    border-color: #555;
  }

  :global(body[data-theme="dark"]) .theme-option:hover {
    background: rgba(60, 60, 60, 0.6);
  }

  :global(body[data-theme="dark"]) .theme-option.active {
    background: rgba(70, 70, 70, 0.7);
  }

  :global(body[data-theme="dark"]) .theme-option-label {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .form-group select,
  :global(body[data-theme="dark"]) .form-group input[type="text"] {
    background: rgba(50, 50, 50, 0.5);
    border-color: #555;
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .hint {
    color: #777;
  }

  :global(body[data-theme="dark"]) .btn-reset {
    background: rgba(50, 50, 50, 0.5);
    color: #ff6b6b;
    border-color: #ff6b6b;
  }

  :global(body[data-theme="dark"]) .btn-reset:hover {
    background: #ff6b6b;
    color: #fff;
  }

  /* Glass theme support */
  :global(body[data-theme="glass"]) .modal-content {
    background: rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }

  :global(body[data-theme="glass"]) .modal-header {
    background: rgba(255, 255, 255, 0.1);
    border-bottom-color: rgba(255, 255, 255, 0.2);
  }

  :global(body[data-theme="glass"]) .modal-header h2 {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .close-btn {
    color: rgba(255, 255, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .close-btn:hover {
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .theme-selector-label,
  :global(body[data-theme="glass"]) .form-group label {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .theme-option {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.3);
  }

  :global(body[data-theme="glass"]) .theme-option:hover {
    background: rgba(255, 255, 255, 0.25);
  }

  :global(body[data-theme="glass"]) .theme-option.active {
    background: rgba(255, 255, 255, 0.35);
  }

  :global(body[data-theme="glass"]) .theme-option-label {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .form-group select,
  :global(body[data-theme="glass"]) .form-group input[type="text"] {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.3);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .form-group select option {
    background: rgba(30, 30, 30, 0.95);
    color: #e0e0e0;
  }

  :global(body[data-theme="glass"]) .hint {
    color: rgba(255, 255, 255, 0.7);
  }

  :global(body[data-theme="glass"]) .btn-reset {
    background: rgba(255, 255, 255, 0.2);
    color: #ff6b6b;
    border-color: #ff6b6b;
  }

  :global(body[data-theme="glass"]) .btn-reset:hover {
    background: #ff6b6b;
    color: #fff;
  }
</style>
