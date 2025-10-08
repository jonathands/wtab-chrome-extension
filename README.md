# Neo Tab - Svelte Chrome Extension

A customizable new tab replacement built with Svelte, featuring widgets for notes, todos, bookmarks, photos, media control, and more.

## Project Structure

```
neo_tab/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TopBar.svelte          # Top navigation bar
│   │   │   └── WidgetContainer.svelte # Container for all widgets
│   │   ├── ui/
│   │   │   ├── AddWidgetDropdown.svelte  # Widget selection menu
│   │   │   ├── SettingsModal.svelte      # Settings modal
│   │   │   ├── WidgetMenu.svelte         # Widget context menu
│   │   │   └── AddItemModal.svelte       # Modal for adding items
│   │   └── widgets/
│   │       ├── Widget.svelte              # Base widget wrapper
│   │       ├── note/NoteWidget.svelte     # Note taking widget
│   │       ├── todo/TodoWidget.svelte     # Todo list widget
│   │       ├── bookmark/BookmarkWidget.svelte  # Bookmarks widget
│   │       ├── photo/PhotoWidget.svelte   # Photo album widget
│   │       ├── media/MediaWidget.svelte   # Media control widget
│   │       └── tabcounter/TabCounterWidget.svelte  # Tab counter
│   ├── lib/
│   │   ├── stores/
│   │   │   ├── settings.js    # Global settings store
│   │   │   └── widgets.js     # Widgets state management
│   │   └── utils/
│   │       ├── fontConfig.js  # Font configuration
│   │       └── helpers.js     # Utility functions
│   ├── App.svelte     # Main app component
│   └── main.js        # Entry point
├── index.html         # HTML template
├── manifest.json      # Chrome extension manifest
├── vite.config.js     # Vite configuration
└── package.json       # Project dependencies

```

## Features

### Widgets
- **Notes**: Customizable color and font, drag-and-drop positioning
- **Todo List**: Tasks with dates, completion tracking
- **Bookmarks**: Grid layout with favicons
- **Photo Album**: Digital photo frame with slideshow
- **Media Control**: Control playback of audio/video in browser tabs
- **Open Tabs Counter**: Live count of open tabs
- **Exchange Rates**: Auto-refreshing currency dashboard powered by Coinbase
- **Weather**: Current conditions with device or manual location via Open-Meteo

### Customization
- **Themes**: Light, Dark, Glass
- **Accent Colors**: 7 different accent colors
- **Fonts**: Multiple font families with Google Fonts integration
- **Backgrounds**: Random photo categories, custom images, solid colours, or gradient presets
- **Layout Tools**: Optional grid overlay with 5×5 snap-to-grid alignment

### Widget Features
- Drag-and-drop positioning
- Resizable widgets
- Rename widgets
- Hide title/frame
- Per-widget customization (colors, fonts for notes)

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Build the extension**:

   For development (with source maps):
   ```bash
   npm run build:debug
   ```

   For production (optimized):
   ```bash
   npm run build:release
   ```

   For continuous development:
   ```bash
   npm run dev
   ```

   Or watch mode:
   ```bash
   npm run watch
   ```

3. **Load in Chrome**:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder from this project

## Development

### Run Development Server
```bash
npm run dev
```

This starts Vite dev server with HMR (Hot Module Replacement). Changes to Svelte components will update instantly.

### Build Scripts

- `npm run dev` - Start development server with HMR
- `npm run build` - Build for production
- `npm run build:debug` - Build with source maps for debugging
- `npm run build:release` - Build optimized for release
- `npm run watch` - Build in watch mode (rebuilds on file changes)
- `npm run preview` - Preview production build

### Adding New Widgets

1. Create widget component in `src/components/widgets/[widget-name]/[WidgetName].svelte`
2. Add widget to `componentMap` in `src/components/widgets/Widget.svelte`
3. Add widget type to `widgetTypes` in `src/components/ui/AddWidgetDropdown.svelte`
4. Implement widget-specific logic and styling

Example widget structure:
```svelte
<script>
  import { updateWidget } from '../../../lib/stores/widgets.js';
  export let widget;

  // Initialize widget data
  if (!widget.data.title) widget.data.title = 'My Widget';
</script>

<div class="my-widget">
  <!-- Widget content -->
</div>

<style>
  .my-widget {
    /* Widget styles */
  }
</style>
```

## Architecture

### State Management
- **Svelte Stores**: Reactive state management for widgets and settings
- **Chrome Storage API**: Persistent storage synced across devices

### Component Hierarchy
```
App.svelte
├── TopBar.svelte
│   └── AddWidgetDropdown.svelte
├── WidgetContainer.svelte
│   └── Widget.svelte (for each widget)
│       ├── WidgetMenu.svelte
│       └── [Specific Widget Component]
├── SettingsModal.svelte
└── AddItemModal.svelte
```

### Performance Considerations
- **Lazy Loading**: Widget components are only loaded when needed
- **Efficient Updates**: Svelte's reactivity ensures minimal DOM updates
- **Store Subscriptions**: Cleaned up automatically by Svelte
- **Event Delegation**: Used for dynamic content (dropdowns, menus)
- **Interval Cleanup**: `onDestroy` hooks clean up timers and intervals

### Chrome Extension APIs Used
- `chrome.storage.sync`: Store widgets and settings
- `chrome.tabs`: Query tabs for media control and tab counter
- `chrome.scripting`: Inject scripts to control media playback

## Theming

Themes are applied using CSS custom properties and data attributes on the body element:

```css
body[data-theme="dark"] { /* Dark theme styles */ }
body[data-theme="glass"] { /* Glass theme styles */ }
body[data-accent="blue"] { --accent-color: #2196F3; }
```

## Browser Compatibility

- Chrome/Chromium-based browsers with Manifest V3 support
- Requires Chrome 88+

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Troubleshooting

### Extension not loading
- Make sure you've run `npm run build` first
- Check that you're loading the `dist` folder, not the root folder
- Check the Chrome extension console for errors

### HMR not working
- Restart the dev server
- Reload the extension in Chrome

### Widgets not persisting
- Check Chrome storage quota
- Check browser console for storage errors

## Future Enhancements

- [ ] Import/export widget configurations
- [ ] Widget templates
- [ ] More widget types (weather, calendar, etc.)
- [ ] Custom widget backgrounds
- [ ] Widget grouping/tabs
- [ ] Keyboard shortcuts for widgets
