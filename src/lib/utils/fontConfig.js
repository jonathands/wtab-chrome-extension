export const FONT_CONFIG = {
  system: {
    name: 'System Default',
    googleFont: null,
    fallback: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  inter: {
    name: 'Inter',
    googleFont: 'Inter:wght@400;600;700',
    fallback: 'system-ui, sans-serif'
  },
  roboto: {
    name: 'Roboto',
    googleFont: 'Roboto:wght@400;500;700',
    fallback: 'Arial, sans-serif'
  },
  'open-sans': {
    name: 'Open Sans',
    googleFont: 'Open+Sans:wght@400;600;700',
    fallback: 'Arial, sans-serif'
  },
  lora: {
    name: 'Lora',
    googleFont: 'Lora:wght@400;600;700',
    fallback: 'Georgia, serif'
  },
  'playfair-display': {
    name: 'Playfair Display',
    googleFont: 'Playfair+Display:wght@400;600;700',
    fallback: 'Georgia, serif'
  },
  merriweather: {
    name: 'Merriweather',
    googleFont: 'Merriweather:wght@400;700',
    fallback: 'Georgia, serif'
  },
  'roboto-mono': {
    name: 'Roboto Mono',
    googleFont: 'Roboto+Mono:wght@400;500;700',
    fallback: '"Courier New", monospace'
  },
  'source-code-pro': {
    name: 'Source Code Pro',
    googleFont: 'Source+Code+Pro:wght@400;600;700',
    fallback: '"Courier New", monospace'
  },
  poppins: {
    name: 'Poppins',
    googleFont: 'Poppins:wght@400;600;700',
    fallback: 'Arial, sans-serif'
  },
  montserrat: {
    name: 'Montserrat',
    googleFont: 'Montserrat:wght@400;600;700',
    fallback: 'Arial, sans-serif'
  },
  nunito: {
    name: 'Nunito',
    googleFont: 'Nunito:wght@400;600;700',
    fallback: 'Arial, sans-serif'
  }
};

const loadedFonts = new Set();

export function loadGoogleFont(fontKey) {
  const fontConfig = FONT_CONFIG[fontKey];

  if (!fontConfig || !fontConfig.googleFont) {
    return;
  }

  if (loadedFonts.has(fontKey)) {
    return;
  }

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${fontConfig.googleFont}&display=swap`;
  link.id = `font-${fontKey}`;
  document.head.appendChild(link);

  loadedFonts.add(fontKey);
}

export function getFontFamily(fontKey) {
  const fontConfig = FONT_CONFIG[fontKey] || FONT_CONFIG.system;
  const fontName = fontConfig.name.replace(' Display', '').replace(' Code Pro', '');
  return `"${fontName}", ${fontConfig.fallback}`;
}

export function preloadCommonFonts() {
  const commonFonts = ['inter', 'roboto', 'open-sans', 'poppins'];
  commonFonts.forEach(loadGoogleFont);
}
