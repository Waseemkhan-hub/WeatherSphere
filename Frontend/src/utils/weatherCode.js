// Maps Open-Meteo's WMO weather_code values to display copy, an icon key,
// and a coarse "atmosphere" bucket that HorizonCanvas uses to pick a sky
// treatment. Keep this the single source of truth so every component
// (hero, forecast cards, HorizonCanvas) agrees on what a code means.

const CODE_TABLE = {
  0: { label: 'Clear Sky', icon: 'sun', atmosphere: 'clear' },
  1: { label: 'Mostly Clear', icon: 'sun-cloud', atmosphere: 'clear' },
  2: { label: 'Partly Cloudy', icon: 'sun-cloud', atmosphere: 'cloudy' },
  3: { label: 'Overcast', icon: 'cloud', atmosphere: 'cloudy' },
  45: { label: 'Fog', icon: 'fog', atmosphere: 'fog' },
  48: { label: 'Rime Fog', icon: 'fog', atmosphere: 'fog' },
  51: { label: 'Light Drizzle', icon: 'drizzle', atmosphere: 'rain' },
  53: { label: 'Drizzle', icon: 'drizzle', atmosphere: 'rain' },
  55: { label: 'Dense Drizzle', icon: 'drizzle', atmosphere: 'rain' },
  56: { label: 'Freezing Drizzle', icon: 'drizzle', atmosphere: 'rain' },
  57: { label: 'Dense Freezing Drizzle', icon: 'drizzle', atmosphere: 'rain' },
  61: { label: 'Light Rain', icon: 'rain', atmosphere: 'rain' },
  63: { label: 'Rain', icon: 'rain', atmosphere: 'rain' },
  65: { label: 'Heavy Rain', icon: 'rain', atmosphere: 'rain' },
  66: { label: 'Freezing Rain', icon: 'rain', atmosphere: 'rain' },
  67: { label: 'Heavy Freezing Rain', icon: 'rain', atmosphere: 'rain' },
  71: { label: 'Light Snow', icon: 'snow', atmosphere: 'snow' },
  73: { label: 'Snow', icon: 'snow', atmosphere: 'snow' },
  75: { label: 'Heavy Snow', icon: 'snow', atmosphere: 'snow' },
  77: { label: 'Snow Grains', icon: 'snow', atmosphere: 'snow' },
  80: { label: 'Light Showers', icon: 'rain', atmosphere: 'rain' },
  81: { label: 'Showers', icon: 'rain', atmosphere: 'rain' },
  82: { label: 'Violent Showers', icon: 'rain', atmosphere: 'storm' },
  85: { label: 'Snow Showers', icon: 'snow', atmosphere: 'snow' },
  86: { label: 'Heavy Snow Showers', icon: 'snow', atmosphere: 'snow' },
  95: { label: 'Thunderstorm', icon: 'storm', atmosphere: 'storm' },
  96: { label: 'Thunderstorm + Hail', icon: 'storm', atmosphere: 'storm' },
  99: { label: 'Severe Thunderstorm', icon: 'storm', atmosphere: 'storm' },
};

export function describeWeatherCode(code) {
  return CODE_TABLE[code] ?? { label: 'Unknown', icon: 'cloud', atmosphere: 'cloudy' };
}

// Coarse atmosphere + local hour -> a HorizonCanvas scene key.
// isDaytime should come from the API when available; falls back to a
// simple local-hour heuristic.
export function resolveScene(code, isDaytime = true) {
  const { atmosphere } = describeWeatherCode(code);
  if (atmosphere === 'storm') return 'storm';
  if (atmosphere === 'rain') return isDaytime ? 'rain-day' : 'rain-night';
  if (atmosphere === 'snow') return 'snow';
  if (atmosphere === 'fog') return 'fog';
  if (atmosphere === 'cloudy') return isDaytime ? 'cloudy-day' : 'cloudy-night';
  return isDaytime ? 'clear-day' : 'clear-night';
}
