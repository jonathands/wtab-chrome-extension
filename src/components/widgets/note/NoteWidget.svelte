<script>
  import { updateWidget } from '../../../lib/stores/widgets.js';
  import { loadGoogleFont, getFontFamily } from '../../../lib/utils/fontConfig.js';

  export let widget;

  // Initialize defaults
  if (!widget.data.title) widget.data.title = 'Notes';
  if (!widget.data.color) widget.data.color = 'yellow';
  if (!widget.data.font) widget.data.font = 'system';
  if (!widget.data.content) widget.data.content = '';

  // Load font
  loadGoogleFont(widget.data.font);

  function handleInput(e) {
    updateWidget(widget.id, {
      data: { ...widget.data, content: e.target.value }
    });
  }

  $: fontFamily = getFontFamily(widget.data.font);
</script>

<textarea
  class="note-textarea"
  class:color-yellow={widget.data.color === 'yellow'}
  class:color-orange={widget.data.color === 'orange'}
  class:color-pink={widget.data.color === 'pink'}
  class:color-purple={widget.data.color === 'purple'}
  class:color-blue={widget.data.color === 'blue'}
  class:color-green={widget.data.color === 'green'}
  class:color-gray={widget.data.color === 'gray'}
  class:color-white={widget.data.color === 'white'}
  value={widget.data.content}
  on:input={handleInput}
  placeholder="Write your notes here..."
  style="font-family: {fontFamily};"
></textarea>

<style>
  .note-textarea {
    width: 100%;
    height: 100%;
    border: none;
    padding: 15px;
    font-size: 14px;
    resize: none;
    background: transparent;
    color: #333;
  }

  .note-textarea::placeholder {
    color: rgba(0, 0, 0, 0.3);
  }

  .note-textarea.color-white { background: #fff; }
  .note-textarea.color-yellow { background: #fff9c4; }
  .note-textarea.color-orange { background: #ffe0b2; }
  .note-textarea.color-pink { background: #f8bbd0; }
  .note-textarea.color-purple { background: #e1bee7; }
  .note-textarea.color-blue { background: #bbdefb; }
  .note-textarea.color-green { background: #c8e6c9; }
  .note-textarea.color-gray { background: #e0e0e0; }

  :global(body[data-theme="dark"]) .note-textarea {
    color: #e0e0e0;
  }

  :global(body[data-theme="dark"]) .note-textarea::placeholder {
    color: rgba(255, 255, 255, 0.3);
  }

  :global(body[data-theme="glass"]) .note-textarea {
    color: #333;
  }

  :global(body[data-theme="glass"]) .note-textarea::placeholder {
    color: rgba(0, 0, 0, 0.3);
  }
</style>
