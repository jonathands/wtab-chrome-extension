<script>
  import { onMount, onDestroy } from 'svelte';
  import { updateWidget } from '../../../lib/stores/widgets.js';
  import { fetchWithTimeout } from '../../../lib/utils/helpers.js';
  import WeatherSettingsModal from './WeatherSettingsModal.svelte';

  export let widget;

  const DEFAULT_MANUAL = { country: '', state: '', city: '' };
  const WEATHER_CODES = {
    0: { label: 'Clear sky', icon: '☀️' },
    1: { label: 'Mainly clear', icon: '🌤️' },
    2: { label: 'Partly cloudy', icon: '⛅' },
    3: { label: 'Overcast', icon: '☁️' },
    45: { label: 'Fog', icon: '🌫️' },
    48: { label: 'Depositing rime fog', icon: '🌫️' },
    51: { label: 'Light drizzle', icon: '🌦️' },
    53: { label: 'Drizzle', icon: '🌦️' },
    55: { label: 'Heavy drizzle', icon: '🌧️' },
    56: { label: 'Freezing drizzle', icon: '🧊' },
    57: { label: 'Heavy freezing drizzle', icon: '🧊' },
    61: { label: 'Light rain', icon: '🌧️' },
    63: { label: 'Rain', icon: '🌧️' },
    65: { label: 'Heavy rain', icon: '🌧️' },
    66: { label: 'Freezing rain', icon: '🧊' },
    67: { label: 'Heavy freezing rain', icon: '🧊' },
    71: { label: 'Light snow', icon: '🌨️' },
    73: { label: 'Snow', icon: '🌨️' },
    75: { label: 'Heavy snow', icon: '❄️' },
    77: { label: 'Snow grains', icon: '🌨️' },
    80: { label: 'Light showers', icon: '🌦️' },
    81: { label: 'Showers', icon: '🌦️' },
    82: { label: 'Heavy showers', icon: '⛈️' },
    85: { label: 'Snow showers', icon: '🌨️' },
    86: { label: 'Heavy snow showers', icon: '❄️' },
    95: { label: 'Thunderstorm', icon: '⛈️' },
    96: { label: 'Thunderstorm with hail', icon: '⛈️' },
    99: { label: 'Severe thunderstorm', icon: '🌩️' }
  };

  if (!widget.data.title) widget.data.title = 'Weather';
  if (!widget.data.locationMode) widget.data.locationMode = 'geo';
  if (!widget.data.manualLocation) widget.data.manualLocation = { ...DEFAULT_MANUAL };
  if (!widget.data.refreshMinutes || widget.data.refreshMinutes < 1) widget.data.refreshMinutes = 30;
  if (!widget.data.coordinates) widget.data.coordinates = null;
  if (!widget.data.weather) widget.data.weather = null;
  if (!widget.data.forecast) widget.data.forecast = [];
  if (!widget.data.resolvedLocation) widget.data.resolvedLocation = '';
  if (!widget.data.lastUpdated) widget.data.lastUpdated = null;

  let isLoading = false;
  let error = null;
  let refreshTimer;
  let showSettings = false;
  let isRefreshing = false;

  let lastRefresh = widget.data.refreshMinutes;

  function getWeatherDetails(code) {
    return WEATHER_CODES[code] || { label: 'Unknown', icon: 'ℹ️' };
  }

  function combinedManualLocation(manual = {}) {
    return [manual.city, manual.state, manual.country].filter(Boolean).join(', ');
  }

function queryDevicePosition() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return Promise.reject(new Error('Geolocation not supported in this environment.'));
    }
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        }),
        (err) => reject(new Error(err.message || 'Unable to retrieve device location.')),
        { enableHighAccuracy: false, timeout: 10000 }
      );
    });
  }

  async function reverseLookup(lat, lon) {
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&count=1&language=en&format=json`;
      const response = await fetchWithTimeout(url, {}, 10000);
      if (!response.ok) throw new Error('Reverse geocode failed');
      const json = await response.json();
      const place = json?.results?.[0];
      if (!place) throw new Error('No reverse results');
      return [place.name, place.admin1, place.country].filter(Boolean).join(', ');
    } catch (err) {
      console.warn('Reverse geocode fallback', err);
      return `Lat ${lat.toFixed(2)}, Lon ${lon.toFixed(2)}`;
    }
  }

  async function getCurrentPosition() {
    const coords = await queryDevicePosition();
    const label = await reverseLookup(coords.lat, coords.lon);
    return { ...coords, label };
  }

  async function geocodeManualLocation() {
    const query = combinedManualLocation(widget.data.manualLocation || {});
    if (!query) {
      throw new Error('Please provide at least a city name.');
    }
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Location lookup failed.');
    }
    const json = await response.json();
    if (!json.results || json.results.length === 0) {
      throw new Error('Unable to find that location.');
    }
    const result = json.results[0];
    return {
      lat: result.latitude,
      lon: result.longitude,
      label: [result.name, result.admin1, result.country].filter(Boolean).join(', ')
    };
  }

  async function resolveCoordinates(force = false) {
    if (!force && widget.data.coordinates && widget.data.coordinates.lat && widget.data.coordinates.lon) {
      return widget.data.coordinates;
    }

    if (widget.data.locationMode === 'geo') {
      const coords = await getCurrentPosition();
      updateWidget(widget.id, {
        data: { ...widget.data, coordinates: { lat: coords.lat, lon: coords.lon }, resolvedLocation: coords.label }
      });
      return coords;
    }

    const coords = await geocodeManualLocation();
    updateWidget(widget.id, {
      data: { ...widget.data, coordinates: { lat: coords.lat, lon: coords.lon }, resolvedLocation: coords.label }
    });
    return coords;
  }

async function fetchWeatherFor(coords) {
    const params = new URLSearchParams({
      latitude: coords.lat,
      longitude: coords.lon,
      current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_mean',
      temperature_unit: 'celsius',
      windspeed_unit: 'kmh',
      timezone: 'auto'
    });

    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    if (!response.ok) {
      throw new Error('Weather request failed.');
    }
    const json = await response.json();
    const current = json?.current;
    if (!current) {
      throw new Error('Weather data unavailable.');
    }

    const details = getWeatherDetails(current.weather_code);
    const weatherData = {
      temperature: current.temperature_2m,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      weatherCode: current.weather_code,
      description: details.label,
      icon: details.icon
    };

    const forecast = [];
    const times = json?.daily?.time || [];
    const codes = json?.daily?.weather_code || [];
    const maxTemps = json?.daily?.temperature_2m_max || [];
    const minTemps = json?.daily?.temperature_2m_min || [];
    const precip = json?.daily?.precipitation_probability_mean || [];

    times.forEach((dateString, index) => {
      if (index >= 3) return; // today + next two days
      const code = codes[index];
      const info = getWeatherDetails(code);
      forecast.push({
        date: dateString,
        icon: info.icon,
        description: info.label,
        maxTemp: maxTemps[index],
        minTemp: minTemps[index],
        precip: precip[index]
      });
    });

    updateWidget(widget.id, {
      data: {
        ...widget.data,
        weather: weatherData,
        forecast,
        lastUpdated: new Date().toISOString()
      }
    });
  }

  async function refreshWeather({ forceLocation = false } = {}) {
    isLoading = true;
    isRefreshing = true;
    error = null;
    try {
      const coords = await resolveCoordinates(forceLocation);
      await fetchWeatherFor(coords);
    } catch (err) {
      console.error('Weather refresh failed', err);
      error = err.message || 'Unable to refresh weather data.';
    } finally {
      isLoading = false;
      // Keep animation visible for at least 600ms
      setTimeout(() => {
        isRefreshing = false;
      }, 600);
    }
  }

  function scheduleRefresh() {
    if (refreshTimer) {
      clearInterval(refreshTimer);
      refreshTimer = null;
    }
    const interval = Math.max(1, widget.data.refreshMinutes || 30) * 60_000;
    refreshTimer = setInterval(() => {
      refreshWeather();
    }, interval);
  }

  onMount(() => {
    refreshWeather({ forceLocation: true });
    scheduleRefresh();
  });

  onDestroy(() => {
    if (refreshTimer) {
      clearInterval(refreshTimer);
    }
  });

  $: if (widget.data.refreshMinutes !== lastRefresh) {
    lastRefresh = widget.data.refreshMinutes;
    scheduleRefresh();
  }

  export function openSettings() {
    showSettings = true;
  }

  export function refresh({ forceLocation = false } = {}) {
    return refreshWeather({ forceLocation });
  }

  function handleSettingsCancel() {
    showSettings = false;
  }

  async function handleSettingsSave(event) {
    const { locationMode, manualLocation, refreshMinutes } = event.detail;
    showSettings = false;

    updateWidget(widget.id, {
      data: {
        ...widget.data,
        locationMode,
        manualLocation: { ...manualLocation },
        refreshMinutes: Math.max(1, refreshMinutes),
        coordinates: null,
        resolvedLocation: locationMode === 'manual' ? combinedManualLocation(manualLocation) : 'Current location'
      }
    });

    await refreshWeather({ forceLocation: true });
    scheduleRefresh();
  }

  function formatTemperature(value) {
    if (value === null || value === undefined) return '—';
    return `${Math.round(value)}°C`;
  }

  function formatWind(value) {
    if (value === null || value === undefined) return '—';
    return `${Math.round(value)} km/h`;
  }

  function formatHumidity(value) {
    if (value === null || value === undefined) return '—';
    return `${Math.round(value)}%`;
  }

  function formatDailyTemperature(value) {
    if (value === null || value === undefined) return '—';
    return `${Math.round(value)}°`;
  }

  function formatPrecip(value) {
    if (value === null || value === undefined) return '—';
    return `${Math.round(value)}%`;
  }

  function formatDay(dateString, index) {
    if (!dateString) return index === 0 ? 'Today' : `Day ${index + 1}`;
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    const formatter = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
    if (index === 0) return 'Today';
    if (index === 1) return 'Tomorrow';
    return formatter.format(date);
  }

  $: locationLabel = widget.data.locationMode === 'manual'
    ? (combinedManualLocation(widget.data.manualLocation) || 'Manual location')
    : (widget.data.resolvedLocation || 'Current location');

  $: lastUpdatedDisplay = widget.data.lastUpdated
    ? new Date(widget.data.lastUpdated).toLocaleTimeString()
    : '—';
</script>

<div class="weather-widget">
  <div class="widget-header-row">
    <div class="meta-line">
      <a
        class="source-link"
        href="https://open-meteo.com"
        target="_blank"
        rel="noopener noreferrer"
      >Open-Meteo</a>
      <span aria-hidden="true" class="separator">•</span>
      <span class="location-label">{locationLabel}</span>
      <span aria-hidden="true" class="separator">•</span>
      <span class="timestamp" title={widget.data.lastUpdated ? new Date(widget.data.lastUpdated).toLocaleString() : 'No data yet'}>
        {#if isRefreshing}
          <svg class="refresh-icon spinning" viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.284m0 0V5.064m0 4.284L18.3 7.357A8.25 8.25 0 005.197 6.059" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M7.977 14.652H3.693m0 0v4.284m0-4.284L5.7 16.643A8.25 8.25 0 0018.803 17.94" />
          </svg>
        {/if}
        Updated {lastUpdatedDisplay}
      </span>
    </div>
  </div>

  {#if error}
    <div class="error">{error}</div>
  {/if}

  <div class="current-weather">
    <div class="temp-block">
      <span class="icon">{widget.data.weather ? widget.data.weather.icon : '—'}</span>
      <span class="temperature">{widget.data.weather ? formatTemperature(widget.data.weather.temperature) : '—'}</span>
      <span class="description">{widget.data.weather ? widget.data.weather.description : 'Waiting for forecast…'}</span>
    </div>
    <div class="metrics">
      <div>
        <span class="label">Humidity</span>
        <span class="value">{widget.data.weather ? formatHumidity(widget.data.weather.humidity) : '—'}</span>
      </div>
      <div>
        <span class="label">Wind</span>
        <span class="value">{widget.data.weather ? formatWind(widget.data.weather.windSpeed) : '—'}</span>
      </div>
    </div>
  </div>

  {#if widget.data.forecast && widget.data.forecast.length > 0}
    <div class="forecast-slider">
      <div class="forecast-track">
        {#each widget.data.forecast.slice(0, 3) as day, index}
          <div class="forecast-card">
            <div class="day">{formatDay(day.date, index)}</div>
            <div class="forecast-icon">{day.icon}</div>
            <div class="temps">
              <span class="max">{formatDailyTemperature(day.maxTemp)}</span>
              <span class="min">{formatDailyTemperature(day.minTemp)}</span>
            </div>
            <div class="precip">Rain {formatPrecip(day.precip)}</div>
            <div class="summary">{day.description}</div>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  {#if showSettings}
    <WeatherSettingsModal
      locationMode={widget.data.locationMode}
      manualLocation={widget.data.manualLocation}
      refreshMinutes={widget.data.refreshMinutes}
      on:save={handleSettingsSave}
      on:cancel={handleSettingsCancel}
    />
  {/if}
</div>

<style>
  .weather-widget {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 20px;
    height: 100%;
  }

  .widget-header-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }

  .meta-line {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    font-size: 13px;
    color: #2c3147;
    font-weight: 600;
  }

  .source-link {
    color: inherit;
    text-decoration: none;
    border-bottom: 1px dashed rgba(44, 49, 71, 0.4);
    transition: color 0.2s, border-color 0.2s;
  }

  .source-link:hover,
  .source-link:focus-visible {
    color: var(--accent-color, #4a90e2);
    border-bottom-color: currentColor;
  }

  .separator {
    color: rgba(44, 49, 71, 0.4);
  }

  .location-label {
    font-weight: 600;
    color: #1e2338;
  }

  .timestamp {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    color: #5a6075;
  }

  .refresh-icon {
    width: 14px;
    height: 14px;
    color: var(--accent-color);
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .spinning {
    animation: spin 0.6s linear infinite;
  }

  .current-weather {
    display: flex;
    flex-direction: column;
    gap: 18px;
    background: rgba(0, 0, 0, 0.04);
    border-radius: 14px;
    padding: 18px;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5);
    flex: 1;
  }

  .forecast-slider {
    overflow-x: auto;
    padding-bottom: 6px;
  }

  .forecast-track {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(120px, 1fr);
    gap: 12px;
  }

  .forecast-card {
    background: rgba(0, 0, 0, 0.04);
    border-radius: 12px;
    padding: 14px 14px 10px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: center;
    text-align: center;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5);
  }

  .forecast-card .day {
    font-size: 13px;
    font-weight: 600;
    color: #555;
  }

  .forecast-icon {
    font-size: 30px;
  }

  .temps {
    display: flex;
    gap: 8px;
    font-size: 16px;
    font-weight: 600;
    color: #222;
  }

  .temps .min {
    color: #666;
  }

  .precip {
    font-size: 12px;
    color: #666;
  }

  .summary {
    font-size: 12px;
    color: #777;
  }

  .temp-block {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .icon {
    font-size: 42px;
  }

  .temperature {
    font-size: 44px;
    font-weight: 700;
    color: #222;
  }

  .description {
    font-size: 16px;
    font-weight: 500;
    color: #555;
  }

  .metrics {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 12px;
  }

  .metrics .label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: #666;
    margin-bottom: 4px;
  }

  .metrics .value {
    font-size: 18px;
    font-weight: 600;
    color: #222;
  }

  .error {
    padding: 10px 12px;
    border-radius: 8px;
    background: #ffe8e8;
    color: #d22;
    font-size: 12px;
  }

  :global(body[data-theme="dark"]) .meta-line {
    color: rgba(230, 234, 255, 0.9);
  }

  :global(body[data-theme="dark"]) .source-link {
    border-bottom-color: rgba(230, 234, 255, 0.35);
  }

  :global(body[data-theme="dark"]) .separator {
    color: rgba(160, 170, 210, 0.38);
  }

  :global(body[data-theme="dark"]) .location-label {
    color: rgba(245, 248, 255, 0.95);
  }

  :global(body[data-theme="dark"]) .timestamp {
    color: rgba(195, 202, 230, 0.75);
  }

  :global(body[data-theme="dark"]) .current-weather {
    background: rgba(255, 255, 255, 0.05);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .temperature,
  :global(body[data-theme="dark"]) .description,
  :global(body[data-theme="dark"]) .metrics .value {
    color: #f5f5f5;
  }

  :global(body[data-theme="dark"]) .metrics .label {
    color: #bbb;
  }

  :global(body[data-theme="dark"]) .error {
    background: rgba(255, 80, 80, 0.2);
    color: #ffaaaa;
  }

  :global(body[data-theme="dark"]) .forecast-card {
    background: rgba(255, 255, 255, 0.05);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  :global(body[data-theme="dark"]) .forecast-card .day,
  :global(body[data-theme="dark"]) .temps,
  :global(body[data-theme="dark"]) .precip,
  :global(body[data-theme="dark"]) .summary {
    color: #e0e0e0;
  }

  :global(body[data-theme="glass"]) .meta-line {
    color: rgba(245, 248, 255, 0.92);
  }

  :global(body[data-theme="glass"]) .source-link {
    border-bottom-color: rgba(245, 248, 255, 0.35);
  }

  :global(body[data-theme="glass"]) .separator {
    color: rgba(215, 220, 255, 0.4);
  }

  :global(body[data-theme="glass"]) .location-label {
    color: rgba(255, 255, 255, 0.98);
  }

  :global(body[data-theme="glass"]) .timestamp {
    color: rgba(215, 222, 255, 0.76);
  }

  :global(body[data-theme="glass"]) .current-weather {
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(12px);
  }

  :global(body[data-theme="glass"]) .description,
  :global(body[data-theme="glass"]) .metrics .value {
    color: #fff;
  }

  :global(body[data-theme="glass"]) .metrics .label {
    color: rgba(255, 255, 255, 0.75);
  }

  :global(body[data-theme="glass"]) .error {
    background: rgba(255, 80, 80, 0.25);
    color: #ffdcdc;
  }

  :global(body[data-theme="glass"]) .forecast-card {
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
    color: rgba(255, 255, 255, 0.95);
  }

  :global(body[data-theme="glass"]) .forecast-card .day,
  :global(body[data-theme="glass"]) .temps,
  :global(body[data-theme="glass"]) .precip,
  :global(body[data-theme="glass"]) .summary {
    color: rgba(255, 255, 255, 0.9);
  }
</style>
