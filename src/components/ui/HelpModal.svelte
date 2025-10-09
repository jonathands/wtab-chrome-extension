<script>
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  const widgetCards = [
    {
      id: 'note',
      icon: '📝',
      name: 'Notes',
      description: 'Rich text pad with formatting, list support, and optional frame-free mode for sticky notes.',
      highlights: ['Rename or recolor from ⋯ → Rename/Color.', 'Hide frame for floating annotations that match your background.']
    },
    {
      id: 'todo',
      icon: '✅',
      name: 'To-do',
      description: 'Tabbed list with Pending/Done buckets, keyboard-friendly entry, and drag-to-reorder tasks.',
      highlights: ['Enter adds tasks instantly; click ✓ or drag to reorder.', 'Use ⋯ → Hide Frame for compact checklist overlays.']
    },
    {
      id: 'bookmark',
      icon: '🔖',
      name: 'Bookmarks',
      description: 'Grid of saved links with icons, quick edit, and export of all open tabs beside the counter.',
      highlights: ['Hover to reveal the export icon; tooltip shows the action.', 'Hidden frame centers the grid for a masonry feel.']
    },
    {
      id: 'photo',
      icon: '🖼️',
      name: 'Photos',
      description: 'Gallery that flips between grid and slideshow, with full-screen lightbox navigation.',
      highlights: ['⋯ → Hide Frame + slideshow = immersive hero image.', 'Use the header toggle to jump between grid and slideshow.']
    },
    {
      id: 'media',
      icon: '🎵',
      name: 'Media Control',
      description: 'Controls for audible browser tabs with play/pause and track navigation.',
      highlights: ['Forward/back buttons follow Chrome’s tab media order.', 'Displays “No media playing” glow text in hidden-frame mode.']
    },
    {
      id: 'search',
      icon: '🔍',
      name: 'Search',
      description: 'Multi-provider search bar with primary/secondary engines and brand icons from Simple Icons.',
      highlights: ['Accent-tinted button and icon follow your theme; Enter runs the default provider.', 'Hide frame for transparent floating search bars.']
    },
    {
      id: 'tabcounter',
      icon: '🧮',
      name: 'Tab Counter',
      description: 'Shows open tab counts plus a hover-only export button for current URLs.',
      highlights: ['Export all URLs as JSON directly from the counter hover icon.', 'Supports frame hiding for minimal HUD displays.']
    },
    {
      id: 'currency',
      icon: '💱',
      name: 'Currency',
      description: 'Coinbase-powered rates with custom currencies, refresh cadence, and visual change indicators.',
      highlights: ['Use ⋯ → Refresh rates or open settings for interval/base tweaks.', 'Custom currencies persist across sessions and sync devices.']
    },
    {
      id: 'weather',
      icon: '🌦️',
      name: 'Weather',
      description: 'Open-Meteo forecast with device or manual locations, detailed metrics, and recurring refresh.',
      highlights: ['Access settings via ⋯ → Weather settings to switch geo/manual.', 'Header refresh button forces an immediate forecast update.']
    },
    {
      id: 'rss',
      icon: '📰',
      name: 'RSS Reader',
      description: 'Aggregates feeds with unread markers, refresh windows, and individual feed controls.',
      highlights: ['Letter “Q” in the add menu matches the widget shortcut.', 'Cog icon in the header opens feed management; entries shift contrast with the active theme.']
    }
  ];

  const slides = [
    {
      title: 'UI Overview',
      bullets: [
        'Use the + button to add widgets. Gear opens settings; ? shows this guide.',
        'Widgets can be dragged, resized (corner handle), and layered—frame options live in each widget menu.',
        'The toggle eye button hides interface chrome for a distraction-free view.'
      ]
    },
    {
      title: 'Settings & Themes',
      bullets: [
        'Themes, accents, fonts, backgrounds, and grid snapping live under Settings → Main.',
        'Custom gradients are supported—type any CSS gradient in the editor to save it.',
        'Debug & Maintenance holds force-outlines, exports, and layout management.'
      ]
    },
    {
      title: 'Shortcuts',
      bullets: [
        'Alt + W toggles the Add Widget menu anywhere.',
        '1–9 keys (and Q) instantly add widgets while the menu is open.',
        'Enter submits search/todo items; hold Alt for ~2 seconds to reveal the shortcuts bar; Esc usually closes active modals.'
      ]
    },
    {
      title: 'Widget Library',
      bullets: [
        'Every widget menu (⋯) surfaces rename, frame hiding, and widget-specific tools.',
        'Hidden-frame mode keeps drag + menu access while stripping chrome for floating layouts.',
        'Guides appear while dragging—drop when the accent lines align to snap visually.'
      ],
      cards: widgetCards
    }
  ];

  let currentSlide = 0;

  function close() {
    dispatch('close');
  }

  function next() {
    currentSlide = (currentSlide + 1) % slides.length;
  }

  function prev() {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      close();
    } else if (event.key === 'ArrowRight') {
      next();
    } else if (event.key === 'ArrowLeft') {
      prev();
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="help-backdrop" role="presentation" on:click={(e) => e.target === e.currentTarget && close()}>
  <div class="help-modal" role="dialog" aria-modal="true" aria-label="Neo Tab help">
    <header>
      <h2>{slides[currentSlide].title}</h2>
      <button class="close-btn" on:click={close} aria-label="Close help">×</button>
    </header>

    <section>
      {#if slides[currentSlide].bullets?.length}
        <ul>
          {#each slides[currentSlide].bullets as bullet, index (index)}
            <li>{bullet}</li>
          {/each}
        </ul>
      {/if}

      {#if slides[currentSlide].cards?.length}
        <div class="card-grid">
          {#each slides[currentSlide].cards as card (card.id)}
            <article class="widget-card">
              <div class="widget-card-header">
                <span class="widget-card-icon" aria-hidden="true">{card.icon}</span>
                <h3>{card.name}</h3>
              </div>
              <p class="widget-card-description">{card.description}</p>
              {#if card.highlights?.length}
                <ul class="widget-card-highlights">
                  {#each card.highlights as highlight, idx (idx)}
                    <li>{highlight}</li>
                  {/each}
                </ul>
              {/if}
            </article>
          {/each}
        </div>
      {/if}
    </section>

    <footer>
      <div class="slide-indicator">{currentSlide + 1} / {slides.length}</div>
      <div class="actions">
        <button type="button" on:click={prev} aria-label="Previous slide">Prev</button>
        <button type="button" on:click={next} aria-label="Next slide">Next</button>
      </div>
    </footer>
  </div>
</div>

<style>
  .help-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
  }

  .help-modal {
    width: min(520px, 92vw);
    max-height: 80vh;
    background: rgba(255, 255, 255, 0.97);
    border-radius: 16px;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.25);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 22px 24px;
    gap: 18px;
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
  }

  .close-btn {
    border: none;
    background: none;
    font-size: 26px;
    line-height: 1;
    cursor: pointer;
    color: #666;
  }

  section {
    flex: 1;
    overflow-y: auto;
  }

  ul {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  li {
    font-size: 15px;
    color: #333;
  }

  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
    margin-top: 18px;
  }

  .widget-card {
    background: rgba(245, 247, 255, 0.85);
    border: 1px solid rgba(52, 72, 120, 0.12);
    border-radius: 14px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    box-shadow: 0 12px 28px rgba(18, 20, 30, 0.08);
  }

  .widget-card-header {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .widget-card-icon {
    font-size: 24px;
    line-height: 1;
  }

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: #1f2440;
  }

  .widget-card-description {
    margin: 0;
    font-size: 14px;
    color: #3a415f;
    line-height: 1.5;
  }

  .widget-card-highlights {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: #2f3654;
    font-size: 13px;
  }

  footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }

  .actions {
    display: flex;
    gap: 10px;
  }

  footer button {
    border: none;
    padding: 8px 14px;
    border-radius: 999px;
    background: var(--accent-color);
    color: #fff;
    font-weight: 600;
    cursor: pointer;
  }

  .slide-indicator {
    font-size: 13px;
    color: #666;
  }

  :global(body[data-theme="dark"]) .help-modal {
    background: rgba(30, 30, 30, 0.97);
    color: #f2f2f2;
  }

  :global(body[data-theme="dark"]) li {
    color: #ddd;
  }

  :global(body[data-theme="dark"]) .widget-card {
    background: rgba(36, 38, 52, 0.92);
    border-color: rgba(120, 130, 180, 0.22);
    box-shadow: 0 16px 30px rgba(0, 0, 0, 0.28);
  }

  :global(body[data-theme="dark"]) .widget-card-description,
  :global(body[data-theme="dark"]) .widget-card-highlights {
    color: rgba(232, 236, 255, 0.82);
  }

  :global(body[data-theme="dark"]) .close-btn {
    color: #ccc;
  }

  :global(body[data-theme="glass"]) .help-modal {
    background: var(--glass-surface-strong);
    border: 1px solid var(--glass-border);
    backdrop-filter: blur(26px);
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="glass"]) li {
    color: rgba(240, 243, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .card-grid {
    gap: 18px;
  }

  :global(body[data-theme="glass"]) .widget-card {
    background: rgba(18, 22, 34, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.18);
    box-shadow: 0 18px 36px rgba(8, 12, 28, 0.32);
    backdrop-filter: blur(22px);
  }

  :global(body[data-theme="glass"]) .widget-card-description,
  :global(body[data-theme="glass"]) .widget-card-highlights {
    color: rgba(245, 248, 255, 0.9);
  }

  :global(body[data-theme="glass"]) .close-btn {
    color: rgba(245, 248, 255, 0.8);
  }
</style>
