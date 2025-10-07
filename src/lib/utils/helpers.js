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
export function loadRandomBackground(category) {
  try {
    const seed = category + Date.now();
    const imageUrl = `https://picsum.photos/seed/${seed}/1920/1080`;

    const img = new Image();
    img.onload = () => {
      document.body.style.backgroundImage = `url(${imageUrl})`;
    };
    img.onerror = () => {
      document.body.style.backgroundColor = '#1a1a1a';
    };
    img.src = imageUrl;
  } catch (error) {
    console.error('Error loading background:', error);
  }
}

// Load custom background URL
export function loadBackgroundUrl(url) {
  if (!url) return;

  try {
    const img = new Image();
    img.onload = () => {
      document.body.style.backgroundImage = `url(${url})`;
    };
    img.onerror = () => {
      console.error('Failed to load custom background');
      document.body.style.backgroundColor = '#1a1a1a';
    };
    img.src = url;
  } catch (error) {
    console.error('Error loading custom background:', error);
  }
}
