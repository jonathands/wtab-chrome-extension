<script>
  import { createEventDispatcher } from 'svelte';
  import { widgets } from '../../lib/stores/widgets.js';
  import Widget from '../widgets/Widget.svelte';

  const dispatch = createEventDispatcher();

  function handleOpenAddItem(event) {
    dispatch('openAddItem', event.detail);
  }
</script>

<div class="widgets-container">
  {#each $widgets as widget (widget.id)}
    <Widget {widget} on:openAddItem={handleOpenAddItem} />
  {/each}
</div>

<style>
  .widgets-container {
    position: relative;
    width: 100%;
    height: 100vh;
    padding: 80px 20px 20px;
    overflow-y: auto;
  }
</style>
