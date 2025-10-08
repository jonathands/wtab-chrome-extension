<script>
  import { updateWidget } from '../../../lib/stores/widgets.js';

  export let widget;

  if (!widget.data.title) widget.data.title = 'Todo List';
  if (!widget.data.todos) widget.data.todos = [];

  let activeTab = 'todo';

  $: todosPending = widget.data.todos.filter(todo => !todo.completed);
  $: todosCompleted = widget.data.todos.filter(todo => todo.completed);

  function handleToggle(todoId) {
    const todos = widget.data.todos.map(todo =>
      todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
    );
    updateWidget(widget.id, { data: { ...widget.data, todos } });
  }

  function handleDelete(todoId) {
    const todos = widget.data.todos.filter(todo => todo.id !== todoId);
    updateWidget(widget.id, { data: { ...widget.data, todos } });
  }
</script>

<div class="todo-widget">
  <div class="todo-tabs" role="tablist" aria-label="Todo tabs">
    <button
      class="todo-tab"
      class:active={activeTab === 'todo'}
      type="button"
      role="tab"
      aria-selected={activeTab === 'todo'}
      on:click={() => activeTab = 'todo'}
    >
      Todo
      <span class="todo-count">{todosPending.length}</span>
    </button>
    <button
      class="todo-tab"
      class:active={activeTab === 'done'}
      type="button"
      role="tab"
      aria-selected={activeTab === 'done'}
      on:click={() => activeTab = 'done'}
    >
      Done
      <span class="todo-count">{todosCompleted.length}</span>
    </button>
  </div>

  {#if activeTab === 'todo'}
    <div class="todo-list" role="tabpanel" aria-label="Todo items">
      {#if todosPending.length === 0}
        <div class="todo-empty">All caught up!</div>
      {:else}
        {#each todosPending as todo (todo.id)}
          <div class="todo-item">
            <input
              type="checkbox"
              checked={todo.completed}
              on:change={() => handleToggle(todo.id)}
              aria-label={`Mark ${todo.text} as done`}
            />
            <div class="todo-text">{todo.text}</div>
            {#if todo.date}
              <div class="todo-date">{todo.date}</div>
            {/if}
            <button class="todo-delete" on:click={() => handleDelete(todo.id)} title="Delete task">×</button>
          </div>
        {/each}
      {/if}
    </div>
  {:else}
    <div class="todo-list" role="tabpanel" aria-label="Completed items">
      {#if todosCompleted.length === 0}
        <div class="todo-empty">No completed tasks yet</div>
      {:else}
        {#each todosCompleted as todo (todo.id)}
          <div class="todo-item completed">
            <input
              type="checkbox"
              checked={todo.completed}
              on:change={() => handleToggle(todo.id)}
              aria-label={`Move ${todo.text} back to todo`}
            />
            <div class="todo-text">{todo.text}</div>
            {#if todo.date}
              <div class="todo-date">{todo.date}</div>
            {/if}
            <button class="todo-delete" on:click={() => handleDelete(todo.id)} title="Delete task">×</button>
          </div>
        {/each}
      {/if}
    </div>
  {/if}
</div>

<style>
  .todo-widget {
    display: flex;
    flex-direction: column;
    gap: 12px;
    height: 100%;
  }

  .todo-tabs {
    display: inline-flex;
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 999px;
    overflow: hidden;
    align-self: flex-start;
    background: rgba(0, 0, 0, 0.03);
  }

  .todo-tab {
    position: relative;
    padding: 6px 16px;
    border: none;
    background: transparent;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    color: #555;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: background 0.2s, color 0.2s;
  }

  .todo-tab.active {
    background: var(--accent-color);
    color: #fff;
  }

  .todo-count {
    min-width: 18px;
    padding: 0 6px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    background: rgba(0, 0, 0, 0.1);
    color: inherit;
  }

  .todo-tab.active .todo-count {
    background: rgba(255, 255, 255, 0.3);
    color: inherit;
  }

  .todo-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
    padding-right: 4px;
  }

  .todo-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px;
    background: #f9f9f9;
    border-radius: 5px;
  }

  .todo-item input[type="checkbox"] {
    cursor: pointer;
  }

  .todo-item.completed .todo-text {
    text-decoration: line-through;
    opacity: 0.6;
  }

  .todo-text {
    flex: 1;
  }

  .todo-date {
    font-size: 12px;
    color: #666;
  }

  .todo-delete {
    background: none;
    border: none;
    color: #f44336;
    cursor: pointer;
    padding: 5px;
    font-size: 18px;
  }

  .todo-empty {
    padding: 16px;
    text-align: center;
    font-size: 13px;
    color: #777;
    background: rgba(0, 0, 0, 0.03);
    border-radius: 8px;
  }

  /* Theme support */
  :global(body[data-theme="dark"]) .todo-tabs {
    border-color: rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .todo-tab {
    color: #bbb;
  }

  :global(body[data-theme="dark"]) .todo-tab.active {
    background: var(--accent-color);
    color: #fff;
  }

  :global(body[data-theme="dark"]) .todo-item {
    background: rgba(50, 50, 50, 0.6);
  }

  :global(body[data-theme="dark"]) .todo-text {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .todo-date {
    color: #999;
  }

  :global(body[data-theme="dark"]) .todo-empty {
    background: rgba(255, 255, 255, 0.05);
    color: #999;
  }

  :global(body[data-theme="glass"]) .todo-tabs {
    border-color: rgba(255, 255, 255, 0.25);
    background: rgba(255, 255, 255, 0.15);
  }

  :global(body[data-theme="glass"]) .todo-tab {
    color: rgba(255, 255, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .todo-tab.active {
    background: rgba(255, 255, 255, 0.25);
    color: #fff;
  }

  :global(body[data-theme="glass"]) .todo-count {
    background: rgba(255, 255, 255, 0.2);
  }

  :global(body[data-theme="glass"]) .todo-item {
    background: rgba(255, 255, 255, 0.15);
  }

  :global(body[data-theme="glass"]) .todo-text {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .todo-date {
    color: rgba(255, 255, 255, 0.8);
  }

  :global(body[data-theme="glass"]) .todo-empty {
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.7);
  }
</style>
