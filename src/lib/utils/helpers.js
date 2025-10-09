// Background gradient presets
export const GRADIENT_PRESETS = [
  {
    id: 'sunset',
    name: 'Sunset Glow',
    value: 'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)'
  },
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    value: 'linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)'
  },
  {
    id: 'forest',
    name: 'Forest Haze',
    value: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
  },
  {
    id: 'twilight',
    name: 'Twilight',
    value: 'linear-gradient(135deg, #8e2de2 0%, #4a00e0 100%)'
  },
  {
    id: 'aurora',
    name: 'Aurora',
    value: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)'
  },
  {
    id: 'sunrise',
    name: 'Sunrise',
    value: 'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)'
  }
];

const gradientMap = GRADIENT_PRESETS.reduce((acc, gradient) => {
  acc[gradient.id] = gradient.value;
  return acc;
}, {});

let lastBackgroundSignature = null;
let activeBackgroundRequestId = 0;

// Reset signature to force reapply on next call
export function resetBackgroundCache() {
  lastBackgroundSignature = null;
}

// URL validation and normalization
export function isValidUrl(string) {
  try {
    const url = new URL(string.startsWith('http') ? string : `https://${string}`);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeUrl(string) {
  return string.startsWith('http') ? string : `https://${string}`;
}

export function getFaviconUrl(url) {
  try {
    const urlObj = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=64`;
  } catch {
    return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="gray"><path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg>';
  }
}

// Format time for media player
export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Get today's date in YYYY-MM-DD format
export function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Load random background
export function loadRandomBackground(category, requestId = activeBackgroundRequestId) {
  try {
    const seed = category + Date.now();
    const imageUrl = `https://picsum.photos/seed/${seed}/1920/1080`;

    const img = new Image();
    img.onload = () => {
      if (requestId !== activeBackgroundRequestId) return;
      const body = document.body;
      if (!body) return;
      body.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.25)), url(${imageUrl})`;
      body.style.backgroundColor = '#000';
    };
    img.onerror = () => {
      if (requestId !== activeBackgroundRequestId) return;
      const body = document.body;
      if (!body) return;
      body.style.backgroundImage = 'none';
      body.style.backgroundColor = '#1a1a1a';
    };
    img.src = imageUrl;
  } catch (error) {
    console.error('Error loading background:', error);
  }
}

// Load custom background URL
export function loadBackgroundUrl(url, requestId = activeBackgroundRequestId) {
  if (!url) return;

  try {
    const img = new Image();
    img.onload = () => {
      if (requestId !== activeBackgroundRequestId) return;
      const body = document.body;
      if (!body) return;
      body.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.25)), url(${url})`;
      body.style.backgroundColor = '#000';
    };
    img.onerror = () => {
      console.error('Failed to load custom background');
      if (requestId !== activeBackgroundRequestId) return;
      const body = document.body;
      if (!body) return;
      body.style.backgroundImage = 'none';
      body.style.backgroundColor = '#1a1a1a';
    };
    img.src = url;
  } catch (error) {
    console.error('Error loading custom background:', error);
  }
}

export function applyBackground({
  mode = 'random',
  color = '#0d0d0d',
  gradient = 'sunset',
  category = 'nature',
  url = '',
  force = false
} = {}) {
  // For random mode, include timestamp in signature so it always applies
  const timestamp = mode === 'random' ? Date.now() : '';
  const signature = `${mode}|${color}|${gradient}|${category}|${url}|${timestamp}`;

  // Check if we should skip (only for non-random modes)
  if (!force && signature === lastBackgroundSignature) {
    return;
  }
  lastBackgroundSignature = signature;

  activeBackgroundRequestId += 1;
  const requestId = activeBackgroundRequestId;
  const body = document.body;
  if (!body) return;

  body.dataset.backgroundMode = mode;

  switch (mode) {
    case 'solid': {
      body.style.backgroundImage = 'none';
      body.style.backgroundColor = color || '#000';
      break;
    }
    case 'gradient': {
      const gradientValue = gradientMap[gradient] || gradient;
      body.style.backgroundImage = gradientValue || gradientMap.sunset;
      body.style.backgroundColor = 'transparent';
      break;
    }
    case 'customImage': {
      if (url) {
        loadBackgroundUrl(url, requestId);
      } else {
        loadRandomBackground(category, requestId);
      }
      break;
    }
    case 'random':
    default: {
      loadRandomBackground(category, requestId);
      break;
    }
  }
}

// Fetch with timeout support
export async function fetchWithTimeout(url, options = {}, timeout = 10000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timeout');
    }
    throw error;
  }
}
