# AGENTS.md - Neo Tab Development Guide

## Project Overview

Neo Tab is a Chrome browser extension that provides a customizable, productivity-focused new tab page. Built with Svelte 4 and Vite, it offers a widget-based architecture where users can drag, resize, and configure various productivity tools.

**Repository**: Browser extension (Chrome)
**Tech Stack**: Svelte 4, Vite 5, Chrome Extension API
**Build Tool**: Vite with @crxjs/vite-plugin
**Package Manager**: npm

**Dependencies**:
- `@crxjs/vite-plugin` - Chrome extension development
- `sweetalert2` - Modal dialogs
- `simple-icons` - Brand icons for search providers

## Project Structure

```
neo_tab/
├── src/
│   ├── App.svelte                 # Root component
│   ├── main.js                    # Entry point
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TopBar.svelte      # Add widget button + Settings button
│   │   │   └── WidgetContainer.svelte
│   │   ├── ui/
│   │   │   ├── AddItemModal.svelte
│   │   │   ├── AddWidgetDropdown.svelte
│   │   │   ├── SettingsModal.svelte
│   │   │   └── WidgetMenu.svelte
│   │   └── widgets/
│   │       ├── Widget.svelte      # Base widget wrapper
│   │       ├── note/
│   │       ├── todo/
│   │       ├── bookmark/
│   │       ├── photo/
│   │       ├── media/
│   │       ├── search/
│   │       ├── tabcounter/
│   │       ├── currency/
│   │       ├── weather/
│   │       └── rss/
│   └── lib/
│       ├── stores/
│       │   ├── settings.js        # Global settings store
│       │   └── widgets.js         # Widget management store
│       └── utils/
│           ├── helpers.js
│           ├── fontConfig.js
│           └── accentPalette.js
├── dist/                          # Build output
├── manifest.json                  # Extension manifest
├── index.html
└── vite.config.js
```

## Core Architecture

### Widget System

**Widget Store** (`src/lib/stores/widgets.js`)
- Manages all widget instances
- Handles CRUD operations: createWidget, deleteWidget, updateWidget
- Persists to Chrome storage (local/sync)
- Z-index management for layering
- Layout snapshot system (save/restore configurations)
- Figma-style alignment guides highlight matching edges/centers while dragging widgets

**Widget Structure**:
```javascript
{
  id: string,          // Unique identifier
  type: string,        // Widget type (note, todo, bookmark, etc.)
  x: number,           // Position X
  y: number,           // Position Y
  width: number,       // Width in pixels
  height: number,      // Height in pixels
  z: number,           // Z-index for layering
  data: object         // Widget-specific data
}
```

**Available Widget Types**:
- `note` - Note-taking widget
- `todo` - Task list with done/pending tabs
- `bookmark` - Bookmark grid
- `photo` - Photo album with slideshow/grid modes and full-screen lightbox with navigation
- `media` - Media controls for browser tabs
- `search` - Quick search (Google, DuckDuckGo, ChatGPT, Bing, YouTube, GitHub)
- `tabcounter` - Open tab counter
- `currency` - Exchange rates (Coinbase API) with 40+ built-in currencies and custom currency support
- `weather` - Weather forecast (Open-Meteo API)
- `rss` - RSS feed reader

### Settings System

**Settings Store** (`src/lib/stores/settings.js`)
- Theme: light, dark, glass
- Accent colors: presets (blue, green, purple, red, orange, pink, teal) plus custom hex with live preview
- Font families: system, arial, helvetica, georgia, times, courier, verdana, comic, roboto
- Background modes: random, custom, solid, gradient
- Grid snapping toggle
- Debug visibility toggle for forced outlines
- Persists to Chrome storage

### Theming System

Themes are applied via `data-theme` attribute on body:
- `light` - Light theme with opaque backgrounds
- `dark` - Dark theme with opaque backgrounds
- `glass` - Glassmorphism with transparent backgrounds and backdrop-filter blur

**Glass Theme CSS Variables** (defined in App.svelte):
```css
--glass-surface: rgba(16, 18, 30, 0.55);
--glass-surface-strong: rgba(10, 12, 22, 0.7);
--glass-border: rgba(255, 255, 255, 0.16);
--glass-border-strong: rgba(255, 255, 255, 0.22);
--glass-hover: rgba(255, 255, 255, 0.18);
--glass-muted: rgba(220, 225, 240, 0.78);
```

Glass theme uses `backdrop-filter: blur(22-26px)` throughout the UI for the frosted glass effect. All major components (widgets, modals, dropdowns, topbar) have glass theme support with transparent backgrounds.

Accent colors are reflected via `data-accent` attribute (preset ids or `custom`) and the resolved `--accent-color` custom property.
Font families via `data-font` attribute.
Grid overlay via `data-grid` attribute.

### Background Application

- `applyBackground` now assigns a monotonically increasing request id so late-loading images can’t overwrite the user’s current choice.
- The function also stamps `document.body.dataset.backgroundMode`, making it easy for components to branch styles by active mode.
- Gradient mode exposes both presets and a free-form textarea: users can paste any valid CSS gradient string, which is stored verbatim so `gradientMap` fallbacks aren’t required.
- A global help modal (`HelpModal.svelte`) is launched from the `?` FAB near the add/settings controls; it offers slide-based guidance on UI, settings, shortcuts, and widget behaviors.

## Development Commands

```bash
npm install              # Install dependencies
npm run dev              # Start dev server with HMR
npm run build            # Production build
npm run build:debug      # Development mode build
npm run build:release    # Production mode build
npm run watch            # Build with watch mode
npm run preview          # Preview production build
```

## Chrome Extension Development

**Loading Extension**:
1. Run `npm run build`
2. Open `chrome://extensions`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `dist/` folder

**Manifest** (`manifest.json`):
- v3 manifest
- Overrides new tab page
- Permissions for storage, tabs

## Adding New Widgets

1. Create widget directory: `src/components/widgets/[widget-name]/`
2. Create `[WidgetName]Widget.svelte` component
3. Optional: Create settings modal: `[WidgetName]SettingsModal.svelte`
4. Update `src/components/widgets/Widget.svelte` to import and render new widget
5. Add widget type to `AddWidgetDropdown.svelte`
6. Widget data structure should be stored in `widget.data`

**Widget Component Template**:
```svelte
<script>
  export let widget;

  // Widget-specific logic
  let data = widget.data || {};

  function saveData(newData) {
    // Update widget data via widgets store
    updateWidget(widget.id, { data: newData });
  }
</script>

<div class="widget-content">
  <!-- Widget UI -->
</div>

<style>
  /* Widget-specific styles */
</style>
```

### Widget Picker Shortcuts

- The Add Widget dropdown listens for keyboard shortcuts: `1`–`9` map to the first nine widgets and `Q` selects the 10th slot (currently the RSS reader).
- When spawning contextually, the picker still honours these shortcuts, so you can open the menu, press a key, and drop the widget without touching the mouse again.

## Storage Strategy

- Uses Chrome Extension Storage API
- Falls back: chrome.storage.local → chrome.storage.sync
- All widgets and settings auto-save on change
- Layout snapshots stored separately under key `widgetLayouts`

## Styling Guidelines

- CSS custom properties for theming
- `--accent-color` for primary color
- `--font-family` for typography
- Theme-specific CSS via `body[data-theme="..."]`
- Glassmorphism uses `backdrop-filter: blur()`
- Grid overlay uses pseudo-element with `mix-blend-mode`
- Debug outlines can be forced via Settings → Debug & Maintenance, outlining widgets and their content using `body[data-debug-outline="on"]`.

### Text Selection
- **Global**: Text selection is disabled (`user-select: none`) on the body to prevent selecting background text
- **Widget content**: Text selection is enabled within all widget content areas
- This creates a cleaner UX where only meaningful content is selectable

### Widget Frame Hiding

When `hideFrame` is enabled on a widget, the entire UI chrome is removed, leaving only the core widget content visible. This creates a "floating widget" effect that integrates seamlessly with the background.

**Visual changes**:
- **Header**: Completely hidden (no title bar, no buttons)
- **Background**: Widget container background is transparent (enforced across all themes with `!important`)
- **Padding**: All padding removed from content area
- **Border-radius**: Set to 0 (sharp corners)
- **Box-shadow**: Removed
- **Backdrop-filter**: Disabled
- **Borders**: Removed
- **Min dimensions**: Removed (no minimum width/height constraints)
- **Height**: Auto (follows content height instead of fixed height)
- **Overflow**: Set to visible (except note widget which uses `overflow: hidden` on parent)
- **Content alignment**: Widget content area switches to a flex layout that centers its children so floating widgets stay balanced.
- **Status styling**: Empty-state text (e.g. "No media playing", "Open Tabs") picks up an accent-tinted glow for readability on busy photos.
- **Resizer**: Hidden
- **Theme compatibility**: Transparency overrides applied for light, dark, and glass themes

**Interaction**:
- **Menu button**: A floating "⋯" button appears on hover (top-right corner)
- **Dragging**: Widget can still be dragged by clicking anywhere on its content
- **Menu access**: All widget settings accessible via the hover menu
- **Media controls**: Play/pause remains a solid accent disc even when the frame is hidden so the control stands out.

**Use case**: Perfect for search widgets, clocks, or any widget you want to blend naturally into your background image

## Icon System

- **Search widget icons** use Simple Icons (package: `simple-icons`)
- Avoid inline SVG paths when possible
- Use icon libraries (Simple Icons, Lucide Icons, Hero Icons) per user guidelines

### Search Widget Details

The search widget provides quick access to multiple search providers:

**Available providers** (from `providers.js`):
- Google - Web search
- DuckDuckGo - Privacy-focused search
- ChatGPT - AI chat interface
- Bing - Web search
- YouTube - Video search
- GitHub - Code search

**Features**:
- Icon-based buttons using Simple Icons
- Configurable default provider
- Secondary provider button (shows alternate provider)
- Enter key submits to default provider
- Frame-hiding by default for cleaner look

## External APIs Used

- **Coinbase API** - Currency exchange rates (supports 100+ currencies and cryptocurrencies)
- **Open-Meteo API** - Weather data
- **Pexels** - Random background images (mentioned in user guidelines)

## Currency Widget Details

The currency widget fetches live exchange rates from Coinbase API and includes:

**Built-in currencies (40+)**:
- Fiat: USD, EUR, GBP, JPY, CAD, AUD, CHF, CNY, INR, BRL, MXN, RUB, KRW, SGD, HKD, NOK, SEK, DKK, PLN, THB, IDR, HUF, CZK, ILS, CLP, PHP, AED, COP, SAR, MYR, RON, NZD
- Crypto: BTC, ETH, USDT, BNB, XRP, ADA, DOGE, SOL, DOT, MATIC

**Custom currency support**:
- Users can add any currency code supported by Coinbase (2-8 uppercase characters)
- Custom currencies persist across sessions
- Can be removed individually via settings modal
- Custom currencies appear alongside built-in currencies in the display grid

**Features**:
- Configurable base currency
- Live rate updates with visual indicators (up/down/unchanged)
- Auto-refresh intervals (1-120 minutes)
- Rate comparison with previous fetch

## Code Conventions

- Svelte stores for state management
- Async/await for Chrome storage operations
- Event dispatching for component communication
- SweetAlert2 for alerts/dialogs
- No direct SVG usage (prefer icon libraries per user guidelines)

## Known Limitations

- Chrome extension only (not Firefox/Safari)
- Storage limits: Chrome sync storage (100KB), local storage (5MB)
- Background fetch requires active internet connection

## Testing

Currently no automated tests configured. Manual testing workflow:
1. Build extension
2. Load in Chrome
3. Test widget interactions
4. Verify persistence across tab reopens

## Git Workflow

- Main branch: `master`
- Use remote alias `githubmy` for user jonathands repositories
- No Claude attribution in commits (per user guidelines)

## Future Considerations

- Widget marketplace/plugin system
- Export/import widget configurations
- Sync across devices via Chrome sync
- Keyboard shortcuts system
- Accessibility improvements
- Unit/integration tests
