// Thin fetch wrapper around the existing backend. Every function here maps
// 1:1 to an endpoint described in the technical assessment brief. Nothing
// in the UI should call `fetch` directly — it should go through this file,
// so swapping mock data for the live backend is a one-line change (or, in
// dev, nothing at all — see MOCK_MODE below).

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Flip this off (or set VITE_MOCK_MODE=false) once the backend is running
// alongside the frontend. While true, mock data from services/mockData.js
// is served instead so the UI can be demoed / designed standalone.
export const MOCK_MODE = import.meta.env.VITE_MOCK_MODE !== 'false';

class ApiError extends Error {
  constructor(message, status, kind) {
    super(message);
    this.status = status;
    this.kind = kind; // 'not-found' | 'network' | 'server' | 'validation'
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
  } catch (err) {
    throw new ApiError('Network unavailable. Check your connection and try again.', 0, 'network');
  }

  if (response.status === 404) {
    throw new ApiError('That location or record could not be found.', 404, 'not-found');
  }
  if (response.status === 400) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.message || 'Invalid request.', 400, 'validation');
  }
  if (!response.ok) {
    throw new ApiError('The weather service is unavailable right now.', response.status, 'server');
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return response.json();
  return response;
}

export const weatherApi = {
  // GET /api/weather/:city — current weather + forecast
  getCurrentAndForecast: (city) => request(`/weather/${encodeURIComponent(city)}`),

  // GET /api/weather/coordinates?latitude=:latitude&longitude=:longitude
  getCurrentAndForecastByCoords: (latitude, longitude) =>
    request(`/weather/coordinates?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`),

  // GET /api/air-quality/:city
  getAirQuality: (city) => request(`/air-quality/${encodeURIComponent(city)}`),

  // GET /api/weather — saved records
  getSavedRecords: () => request('/weather'),

  // GET /api/weather/id/:id
  getSavedRecord: (id) => request(`/weather/id/${id}`),

  // POST /api/weather
  createSavedRecord: ({ Location, StartDate, EndDate }) =>
    request('/weather', {
      method: 'POST',
      body: JSON.stringify({ Location, StartDate, EndDate }),
    }),

  // PUT /api/weather/:id
  updateSavedRecord: (id, { Location, StartDate, EndDate }) =>
    request(`/weather/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ Location, StartDate, EndDate }),
    }),

  // DELETE /api/weather/:id
  deleteSavedRecord: (id) => request(`/weather/${id}`, { method: 'DELETE' }),

  // GET /api/weather/export/csv — returns a file, not JSON
  exportCsvUrl: () => `${BASE_URL}/weather/export/csv`,
};

export { ApiError };
