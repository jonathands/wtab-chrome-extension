export const ACCENT_OPTIONS = [
  { id: 'blue', label: 'Blue', value: '#2196F3' },
  { id: 'green', label: 'Green', value: '#4CAF50' },
  { id: 'purple', label: 'Purple', value: '#9C27B0' },
  { id: 'red', label: 'Red', value: '#F44336' },
  { id: 'orange', label: 'Orange', value: '#FF9800' },
  { id: 'pink', label: 'Pink', value: '#E91E63' },
  { id: 'teal', label: 'Teal', value: '#009688' }
];

export const ACCENT_MAP = ACCENT_OPTIONS.reduce((map, option) => {
  map[option.id] = option.value;
  return map;
}, {});

export const DEFAULT_ACCENT_HEX = ACCENT_MAP.green;
