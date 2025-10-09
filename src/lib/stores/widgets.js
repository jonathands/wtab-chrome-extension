import { writable, get } from 'svelte/store';

export const widgets = writable([]);
export const savedLayouts = writable([]);
let highestZ = 0;

// Generate unique ID
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Create new widget
const SAVED_LAYOUTS_KEY = 'widgetLayouts';

function getCurrentWidgets() {
  return get(widgets);
}

function getMaxZIndex() {
  const current = getCurrentWidgets();
  if (!current.length) return 0;
  return current.reduce((max, widget) => Math.max(max, widget.z ?? 0), 0);
}

function getNextZIndex() {
  highestZ = Math.max(highestZ, getMaxZIndex());
  highestZ += 1;
  return highestZ;
}

export function createWidget(type, data = {}) {
  const id = data.id || generateId();
  const widget = {
    id,
    type,
    x: data.x || 100 + Math.random() * 200,
    y: data.y || 100 + Math.random() * 200,
    width: data.width || 300,
    height: data.height || 250,
    z: data.z !== undefined ? data.z : getNextZIndex(),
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

  try {
    const currentWidgets = getCurrentWidgets();
    await area.set({ widgets: currentWidgets });
  } catch (error) {
    console.error('Failed to save widgets:', error);
  }
}

async function saveLayouts(layouts) {
  const area = getStorageArea();
  if (!area) return;

  try {
    await area.set({ [SAVED_LAYOUTS_KEY]: layouts });
  } catch (error) {
    console.error('Failed to save layouts:', error);
  }
}

// Load widgets from Chrome storage
export async function loadWidgets() {
  if (typeof chrome === 'undefined' || !chrome.storage) return;

  try {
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
      let max = 0;
      const normalised = result.widgets.map((widget, index) => {
        const z = typeof widget.z === 'number' ? widget.z : index + 1;
        if (z > max) max = z;
        return { ...widget, z };
      });
      highestZ = Math.max(highestZ, max);
      widgets.set(normalised);
    }
  } catch (error) {
    console.error('Failed to load widgets:', error);
  }
}

export async function loadSavedLayouts() {
  if (typeof chrome === 'undefined' || !chrome.storage) return;

  const area = getStorageArea();
  if (!area) {
    savedLayouts.set([]);
    return;
  }

  try {
    const result = await area.get([SAVED_LAYOUTS_KEY]);
    const layouts = result?.[SAVED_LAYOUTS_KEY];
    if (Array.isArray(layouts)) {
      savedLayouts.set(layouts);
    } else {
      savedLayouts.set([]);
    }
  } catch (error) {
    console.error('Failed to load saved layouts:', error);
    savedLayouts.set([]);
  }
}

export async function saveLayoutSnapshot(name) {
  const currentWidgets = get(widgets);
  const serialized = JSON.parse(JSON.stringify(currentWidgets || []));

  const layout = {
    id: generateId(),
    name: name?.trim() || `Layout ${new Date().toLocaleString()}`,
    createdAt: new Date().toISOString(),
    widgets: serialized
  };

  let updatedLayouts;
  savedLayouts.update(existing => {
    updatedLayouts = [layout, ...existing];
    return updatedLayouts;
  });

  await saveLayouts(updatedLayouts);
  return layout;
}

export async function applyLayoutSnapshot(id) {
  const layouts = get(savedLayouts);
  const targetLayout = layouts.find(layout => layout.id === id);

  if (!targetLayout) return false;

  const clonedWidgets = JSON.parse(JSON.stringify(targetLayout.widgets || []));
  widgets.set(clonedWidgets);
  highestZ = getMaxZIndex();
  await saveWidgets();
  return true;
}

export async function deleteLayoutSnapshot(id) {
  let updatedLayouts;
  savedLayouts.update(existing => {
    updatedLayouts = existing.filter(layout => layout.id !== id);
    return updatedLayouts;
  });

  await saveLayouts(updatedLayouts);
}

export function bumpWidgetZ(id) {
  const nextZ = getNextZIndex();
  widgets.update(w => w.map(widget => widget.id === id ? { ...widget, z: nextZ } : widget));
  saveWidgets();
  return nextZ;
}

export function moveWidgetLayer(id, direction) {
  let changed = false;
  widgets.update(w => {
    if (w.length <= 1) return w;

    const sorted = [...w].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
    const index = sorted.findIndex(widget => widget.id === id);
    if (index === -1) return w;

    if (direction === 'up' && index < sorted.length - 1) {
      [sorted[index], sorted[index + 1]] = [sorted[index + 1], sorted[index]];
      changed = true;
    } else if (direction === 'down' && index > 0) {
      [sorted[index], sorted[index - 1]] = [sorted[index - 1], sorted[index]];
      changed = true;
    }

    if (!changed) return w;

    sorted.forEach((widget, idx) => {
      widget.z = idx + 1;
    });
    highestZ = sorted.length;
    return sorted;
  });

  if (changed) {
    saveWidgets();
  }

  return changed;
}
