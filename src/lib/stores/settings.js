import { writable, get } from 'svelte/store';

// Create writable stores for settings
export const theme = writable('light');
export const accentColor = writable('green');
export const fontFamily = writable('system');
export const backgroundCategory = writable('nature');
export const backgroundUrl = writable('');
export const backgroundMode = writable('random');
export const backgroundColor = writable('#0d0d0d');
export const backgroundGradient = writable('sunset');
export const snapToGrid = writable(false);
export const showButtons = writable(true);
export const forceDebugOutlines = writable(false);

// Load settings from Chrome storage
export async function loadSettings() {
  if (typeof chrome === 'undefined' || !chrome.storage) return;

  const result = await chrome.storage.sync.get([
    'theme',
    'accentColor',
    'fontFamily',
    'backgroundCategory',
    'backgroundUrl',
    'backgroundMode',
    'backgroundColor',
    'backgroundGradient',
    'snapToGrid',
    'showButtons',
    'forceDebugOutlines'
  ]);

  if (result.theme) theme.set(result.theme);
  if (result.accentColor) accentColor.set(result.accentColor);
  if (result.fontFamily) fontFamily.set(result.fontFamily);
  if (result.backgroundCategory) backgroundCategory.set(result.backgroundCategory);
  if (result.backgroundUrl !== undefined) backgroundUrl.set(result.backgroundUrl);

  const inferredMode = result.backgroundMode
    || (result.backgroundUrl ? 'customImage' : 'random');
  if (inferredMode) backgroundMode.set(inferredMode);

  if (result.backgroundColor) backgroundColor.set(result.backgroundColor);
  if (result.backgroundGradient) backgroundGradient.set(result.backgroundGradient);
  if (result.snapToGrid !== undefined) snapToGrid.set(result.snapToGrid);
  if (result.showButtons !== undefined) showButtons.set(result.showButtons);
  if (result.forceDebugOutlines !== undefined) forceDebugOutlines.set(result.forceDebugOutlines);
}

// Save settings to Chrome storage
export async function saveSettings(settings) {
  if (typeof chrome === 'undefined' || !chrome.storage) return;

  await chrome.storage.sync.set(settings);

  // Update stores
  if (settings.theme) theme.set(settings.theme);
  if (settings.accentColor) accentColor.set(settings.accentColor);
  if (settings.fontFamily) fontFamily.set(settings.fontFamily);
  if (settings.backgroundCategory) backgroundCategory.set(settings.backgroundCategory);
  if (settings.backgroundUrl !== undefined) backgroundUrl.set(settings.backgroundUrl);
  if (settings.backgroundMode !== undefined) backgroundMode.set(settings.backgroundMode);
  if (settings.backgroundColor !== undefined) backgroundColor.set(settings.backgroundColor);
  if (settings.backgroundGradient !== undefined) backgroundGradient.set(settings.backgroundGradient);
  if (settings.snapToGrid !== undefined) snapToGrid.set(settings.snapToGrid);
  if (settings.showButtons !== undefined) showButtons.set(settings.showButtons);
  if (settings.forceDebugOutlines !== undefined) forceDebugOutlines.set(settings.forceDebugOutlines);
}

// Toggle buttons visibility
export async function toggleButtons() {
  const current = get(showButtons);
  const newValue = !current;
  showButtons.set(newValue);
  if (typeof chrome !== 'undefined' && chrome.storage) {
    await chrome.storage.sync.set({ showButtons: newValue });
  }
}

// Get current background URL from body style
export function getCurrentBackgroundUrl() {
  const bgImage = document.body.style.backgroundImage;
  if (!bgImage) return '';
  const match = bgImage.match(/url\(['"]?([^'"]+)['"]?\)/);
  return match ? match[1] : '';
}
