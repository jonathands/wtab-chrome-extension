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
  id={`note-textarea-${widget.id}`}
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
    color: #000;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .note-textarea::placeholder {
    color: rgba(0, 0, 0, 0.35);
  }

  .note-textarea.color-white { background: #fff; }
  .note-textarea.color-yellow { background: #ffe082; }
  .note-textarea.color-orange { background: #ffcc80; }
  .note-textarea.color-pink { background: #f48fb1; }
  .note-textarea.color-purple { background: #ce93d8; }
  .note-textarea.color-blue { background: #64b5f6; }
  .note-textarea.color-green { background: #81c784; }
  .note-textarea.color-gray { background: #cfd8dc; }

  :global(body[data-theme="dark"]) .note-textarea::placeholder {
    color: rgba(0, 0, 0, 0.35);
  }
</style>
