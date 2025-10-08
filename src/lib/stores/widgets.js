import { writable } from 'svelte/store';

export const widgets = writable([]);

// Generate unique ID
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Create new widget
export function createWidget(type, data = {}) {
  const id = data.id || generateId();
  const widget = {
    id,
    type,
    x: data.x || 100 + Math.random() * 200,
    y: data.y || 100 + Math.random() * 200,
    width: data.width || 300,
    height: data.height || 250,
    data: data.data || {}
  };

  widgets.update(w => [...w, widget]);
  saveWidgets();
  return widget;
}

// Delete widget
export function deleteWidget(id) {
  widgets.update(w => w.filter(widget => widget.id !== id));
  saveWidgets();
}

// Update widget
export function updateWidget(id, updates) {
  widgets.update(w =>
    w.map(widget => widget.id === id ? { ...widget, ...updates } : widget)
  );
  saveWidgets();
}

// Save widgets to Chrome storage
function getStorageArea() {
  if (typeof chrome === 'undefined' || !chrome.storage) return null;
  if (chrome.storage.local) return chrome.storage.local;
  return chrome.storage.sync || null;
}

async function saveWidgets() {
  const area = getStorageArea();
  if (!area) return;

  let currentWidgets;
  widgets.subscribe(w => currentWidgets = w)();

  await area.set({ widgets: currentWidgets });
}

// Load widgets from Chrome storage
export async function loadWidgets() {
  if (typeof chrome === 'undefined' || !chrome.storage) return;

  let result = {};

  if (chrome.storage.local) {
    result = await chrome.storage.local.get(['widgets']);
  }

  if ((!result.widgets || result.widgets.length === 0) && chrome.storage.sync) {
    const syncResult = await chrome.storage.sync.get(['widgets']);
    if (syncResult.widgets) {
      result = syncResult;
    }
  }

  if (result.widgets && result.widgets.length > 0) {
    widgets.set(result.widgets);
  }
}
