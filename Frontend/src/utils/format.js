export function formatTemp(value, { withUnit = true, decimals = 0 } = {}) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const rounded = Number(value).toFixed(decimals);
  return withUnit ? `${rounded}°` : rounded;
}

export function formatDayLabel(dateString, index) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (index === 0) return 'Today';
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

export function formatDate(dateString, opts = { month: 'short', day: 'numeric' }) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString(undefined, opts);
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isDaytimeNow(latitude) {
  // Lightweight local-hour heuristic used only when the API doesn't
  // supply an explicit is_day flag. Real is_day from Open-Meteo should
  // be preferred wherever it's available.
  const hour = new Date().getHours();
  return hour >= 6 && hour < 19;
}

export function aqiBand(aqi) {
  if (aqi === null || aqi === undefined) return { label: 'Unknown', tone: 'muted' };
  if (aqi <= 50) return { label: 'Good', tone: 'aurora' };
  if (aqi <= 100) return { label: 'Moderate', tone: 'horizon' };
  if (aqi <= 150) return { label: 'Unhealthy (Sensitive)', tone: 'horizon' };
  if (aqi <= 200) return { label: 'Unhealthy', tone: 'flare' };
  if (aqi <= 300) return { label: 'Very Unhealthy', tone: 'flare' };
  return { label: 'Hazardous', tone: 'flare' };
}
