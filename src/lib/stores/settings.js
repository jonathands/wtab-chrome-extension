import { writable } from 'svelte/store';

// Create writable stores for settings
export const theme = writable('light');
export const accentColor = writable('green');
export const fontFamily = writable('system');
export const backgroundCategory = writable('nature');
export const backgroundUrl = writable('');
export const showButtons = writable(true);

// Load settings from Chrome storage
export async function loadSettings() {
  if (typeof chrome === 'undefined' || !chrome.storage) return;

  const result = await chrome.storage.sync.get([
    'theme',
    'accentColor',
    'fontFamily',
    'backgroundCategory',
    'backgroundUrl',
    'showButtons'
  ]);

  if (result.theme) theme.set(result.theme);
  if (result.accentColor) accentColor.set(result.accentColor);
  if (result.fontFamily) fontFamily.set(result.fontFamily);
  if (result.backgroundCategory) backgroundCategory.set(result.backgroundCategory);
  if (result.backgroundUrl) backgroundUrl.set(result.backgroundUrl);
  if (result.showButtons !== undefined) showButtons.set(result.showButtons);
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
  if (settings.showButtons !== undefined) showButtons.set(settings.showButtons);
}

// Toggle buttons visibility
export async function toggleButtons() {
  let current;
  showButtons.subscribe(v => current = v)();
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
