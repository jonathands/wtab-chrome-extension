<script>
  import { createEventDispatcher } from 'svelte';

  export let baseCurrency = 'USD';
  export let refreshMinutes = 5;
  export let options = [];

  const dispatch = createEventDispatcher();

  let localBase = baseCurrency;
  let localRefresh = refreshMinutes;

  function handleSave() {
    dispatch('save', {
      baseCurrency: localBase,
      refreshMinutes: Math.max(1, parseInt(localRefresh, 10) || 1)
    });
  }

  function handleCancel() {
    dispatch('cancel');
  }
</script>

<div class="modal" role="dialog" aria-modal="true">
  <div class="modal-content">
    <header>
      <h3>Currency Settings</h3>
      <button class="close" on:click={handleCancel}>×</button>
    </header>

    <div class="body">
      <label>
        Base currency
        <select bind:value={localBase}>
          {#each options as option}
            <option value={option}>{option}</option>
          {/each}
        </select>
      </label>

      <label>
        Refresh interval (minutes)
        <input type="number" min="1" max="120" bind:value={localRefresh} />
      </label>
    </div>

    <footer>
      <button class="ghost" on:click={handleCancel}>Cancel</button>
      <button class="primary" on:click={handleSave}>Save</button>
    </footer>
  </div>
</div>

<style>
  .modal {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 50;
  }

  .modal-content {
    width: min(320px, 90vw);
    background: rgba(255, 255, 255, 0.97);
    border-radius: 12px;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }

  .close {
    border: none;
    background: none;
    color: #666;
    font-size: 22px;
    cursor: pointer;
    line-height: 1;
    padding: 0;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 20px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #555;
  }

  select,
  input[type="number"] {
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    font-size: 14px;
    background: rgba(255, 255, 255, 0.9);
  }

  footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 16px 20px;
    background: rgba(0, 0, 0, 0.02);
  }

  .primary,
  .ghost {
    border-radius: 8px;
    border: none;
    padding: 10px 16px;
    font-weight: 600;
    cursor: pointer;
  }

  .ghost {
    background: rgba(0, 0, 0, 0.05);
    color: #555;
  }

  .primary {
    background: var(--accent-color);
    color: #fff;
  }

  .primary:hover {
    opacity: 0.9;
  }

  .ghost:hover {
    background: rgba(0, 0, 0, 0.08);
  }

  :global(body[data-theme="dark"]) .modal-content {
    background: rgba(25, 25, 25, 0.97);
  }

  :global(body[data-theme="dark"]) h3,
  :global(body[data-theme="dark"]) label {
    color: #eee;
  }

  :global(body[data-theme="dark"]) select,
  :global(body[data-theme="dark"]) input[type="number"] {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.15);
    color: #f2f2f2;
  }

  :global(body[data-theme="dark"]) .ghost {
    background: rgba(255, 255, 255, 0.08);
    color: #ddd;
  }

  :global(body[data-theme="dark"]) footer {
    background: rgba(255, 255, 255, 0.04);
  }

  :global(body[data-theme="glass"]) .modal-content {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(18px);
  }

  :global(body[data-theme="glass"]) h3,
  :global(body[data-theme="glass"]) label {
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) select,
  :global(body[data-theme="glass"]) input[type="number"] {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.25);
    color: #fff;
  }

  :global(body[data-theme="glass"]) footer {
    background: rgba(255, 255, 255, 0.12);
  }

  :global(body[data-theme="glass"]) .ghost {
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.9);
  }
</style>
