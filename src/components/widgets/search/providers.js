import {
  siGoogle,
  siDuckduckgo,
  siOpenai,
  siYoutube,
  siGithub
} from 'simple-icons';

const iconConfig = icon => ({
  iconPath: icon.path,
  iconColor: `#${icon.hex}`
});

// Simple Icons paths - viewBox: 0 0 24 24
export const SEARCH_PROVIDERS = [
  {
    id: 'google',
    label: 'Google',
    ...iconConfig(siGoogle),
    run: value => `https://www.google.com/search?q=${encodeURIComponent(value)}`
  },
  {
    id: 'duckduckgo',
    label: 'DuckDuckGo',
    ...iconConfig(siDuckduckgo),
    run: value => `https://duckduckgo.com/?q=${encodeURIComponent(value)}`
  },
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    ...iconConfig(siOpenai),
    run: value => `https://chatgpt.com/?q=${encodeURIComponent(value)}`
  },
  {
    id: 'bing',
    label: 'Bing',
    iconPath: 'M5.71 3.67v16.02l5.16 2.26 9.13-3.93v-7.67l-6.16 2.89v.09l3.27 2.34-4.63 2.34-4.88-2.14V6.47l6.13 2.21v3.82l3.36-1.65V4.45L5.71 3.67z',
    iconColor: '#008373',
    run: value => `https://www.bing.com/search?q=${encodeURIComponent(value)}`
  },
  {
    id: 'youtube',
    label: 'YouTube',
    ...iconConfig(siYoutube),
    run: value => `https://www.youtube.com/results?search_query=${encodeURIComponent(value)}`
  },
  {
    id: 'github',
    label: 'GitHub',
    ...iconConfig(siGithub),
    run: value => `https://github.com/search?q=${encodeURIComponent(value)}`
  }
];

export function getProviderById(id) {
  return SEARCH_PROVIDERS.find(provider => provider.id === id);
}

export function getAlternateProvider(id) {
  return SEARCH_PROVIDERS.find(provider => provider.id !== id);
}
