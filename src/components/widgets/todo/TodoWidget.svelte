<script>
  import { createEventDispatcher } from 'svelte';
  import { updateWidget } from '../../../lib/stores/widgets.js';
  import { getTodayDate } from '../../../lib/utils/helpers.js';

  export let widget;

  const dispatch = createEventDispatcher();

  if (!widget.data.title) widget.data.title = 'Todo List';
  if (!widget.data.todos) widget.data.todos = [];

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

  function openAddModal() {
    dispatch('openAddItem', {
      widgetId: widget.id,
      type: 'todo',
      title: 'Add Task'
    });
  }
</script>

<div class="todo-widget">
  <button class="widget-add-btn" on:click={openAddModal}>+</button>

  {#each widget.data.todos as todo (todo.id)}
    <div class="todo-item" class:completed={todo.completed}>
      <input
        type="checkbox"
        checked={todo.completed}
        on:change={() => handleToggle(todo.id)}
      />
      <div class="todo-text">{todo.text}</div>
      {#if todo.date}
        <div class="todo-date">{todo.date}</div>
      {/if}
      <button class="todo-delete" on:click={() => handleDelete(todo.id)}>×</button>
    </div>
  {/each}
</div>

<style>
  .todo-widget {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .widget-add-btn {
    width: 30px;
    height: 30px;
    background: var(--accent-color);
    color: #fff;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    font-size: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s;
  }

  .widget-add-btn:hover {
    transform: scale(1.1);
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

  /* Theme support */
  :global(body[data-theme="dark"]) .todo-item {
    background: rgba(50, 50, 50, 0.6);
  }

  :global(body[data-theme="dark"]) .todo-text {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .todo-date {
    color: #999;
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
</style>
