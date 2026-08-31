import { useCallback, useState } from 'react';
import { weatherApi, MOCK_MODE, ApiError } from '../services/api';
import { mockCurrentWeather, mockAirQuality, mockSavedRecords } from '../services/mockData';

// Simulated latency so loading states are visible in the mock-mode demo.
const MOCK_DELAY = 650;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function useWeather() {
  const [weather, setWeather] = useState(mockCurrentWeather);
  const [airQuality, setAirQuality] = useState(mockAirQuality);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [error, setError] = useState(null);
  const [lastQuery, setLastQuery] = useState('Peshawar');

  const search = useCallback(async (city) => {
    if (!city || !city.trim()) {
      setError({ kind: 'validation', message: 'Enter a city name to search.' });
      setStatus('error');
      return;
    }

    setStatus('loading');
    setError(null);
    setLastQuery(city);

    try {
      if (MOCK_MODE) {
        await wait(MOCK_DELAY);
        // Demo-mode "not found" simulation for realism in the design review.
        if (city.trim().toLowerCase() === 'nowhere') {
          throw new ApiError(`We couldn't find "${city}". Check the spelling and try again.`, 404, 'not-found');
        }
        setWeather({
          ...mockCurrentWeather,
          location: { ...mockCurrentWeather.location, name: city },
        });
        setAirQuality({
          ...mockAirQuality,
          location: { ...mockAirQuality.location, name: city },
        });
        setStatus('success');
        return;
      }

      const [weatherRes, airRes] = await Promise.all([
        weatherApi.getCurrentAndForecast(city),
        weatherApi.getAirQuality(city).catch(() => null), // air quality is supplementary
      ]);
      setWeather(weatherRes);
      if (airRes) setAirQuality(airRes);
      setStatus('success');
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(err.message, 0, 'network');
      setError({ kind: apiErr.kind, message: apiErr.message });
      setStatus('error');
    }
  }, []);

  const searchByCoords = useCallback(async (lat, lon) => {
    setStatus('loading');
    setError(null);

    try {
      if (MOCK_MODE) {
        await wait(MOCK_DELAY);
        const weatherRes = {
          ...mockCurrentWeather,
          location: { ...mockCurrentWeather.location, latitude: lat, longitude: lon },
        };
        setWeather(weatherRes);
        setLastQuery(weatherRes.location.name);
        setAirQuality(mockAirQuality);
        setStatus('success');
        return;
      }

      const weatherRes = await weatherApi.getCurrentAndForecastByCoords(lat, lon);
      setWeather(weatherRes);
      setLastQuery(weatherRes.location.name);
      setStatus('success');
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(err.message, 0, 'network');
      setError({ kind: apiErr.kind, message: apiErr.message });
      setStatus('error');
    }
  }, []);

  return { weather, airQuality, status, error, lastQuery, search, searchByCoords };
}

export function useSavedWeather() {
  const [records, setRecords] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      if (MOCK_MODE) {
        await wait(MOCK_DELAY);
        setRecords(mockSavedRecords);
        setStatus('success');
        return;
      }
      const data = await weatherApi.getSavedRecords();
      setRecords(data);
      setStatus('success');
    } catch (err) {
      setError({ message: err.message });
      setStatus('error');
    }
  }, []);

  return { records, setRecords, status, error, load };
}
