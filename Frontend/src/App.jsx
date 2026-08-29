import { useMemo, useState } from 'react';
import { ToastProvider, useToast } from './hooks/useToast';
import { useWeather } from './hooks/useWeather';
import { resolveScene } from './utils/weatherCode';
import { isDaytimeNow } from './utils/format';

import Navbar from './components/layout/Navbar';
import HorizonCanvas from './components/atmosphere/HorizonCanvas';
import SearchBar from './components/weather/SearchBar';
import CurrentWeather from './components/weather/CurrentWeather';
import WeatherStats from './components/weather/WeatherStats';
import Forecast from './components/weather/Forecast';
import AirQuality from './components/weather/AirQuality';
import SavedWeather from './components/saved/SavedWeather';
import About from './components/about/About';
import LoadingState from './components/common/LoadingState';
import ErrorState from './components/common/ErrorState';
import ToastContainer from './components/common/ToastContainer';

import './App.css';

function Dashboard() {
  const toast = useToast();
  const { weather, airQuality, status, error, lastQuery, search, searchByCoords } = useWeather();
  const [locating, setLocating] = useState(false);
  const [nightPreview, setNightPreview] = useState(false);

  const current = weather?.weather?.current;

  const actualIsDay = current?.is_day !== undefined ? !!current.is_day : isDaytimeNow();
  const effectiveIsDay = nightPreview ? false : actualIsDay;
  const scene = useMemo(
    () => resolveScene(current?.weather_code, effectiveIsDay),
    [current?.weather_code, effectiveIsDay]
  );

  const handleLocate = () => {
    if (!('geolocation' in navigator)) {
      toast.error("Your browser doesn't support location access.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await searchByCoords(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
        toast.success('Using your current location.');
      },
      () => {
        setLocating(false);
        toast.error("Couldn't access your location. Check your browser permissions.");
      },
      { timeout: 8000 }
    );
  };

  return (
    <>
      <Navbar
        onLocate={handleLocate}
        locating={locating}
        isNight={!effectiveIsDay}
        onToggleNight={() => setNightPreview((v) => !v)}
      />

      <section className="wx-hero" id="dashboard">
        <HorizonCanvas scene={scene} />
        <div className="wx-hero__content wx-container">
          <SearchBar onSearch={search} disabled={status === 'loading'} defaultValue={lastQuery} />

          <div className="wx-hero__result">
            {status === 'loading' ? (
              <LoadingState variant="hero" />
            ) : status === 'error' ? (
              <ErrorState kind={error?.kind} message={error?.message} onRetry={() => search(lastQuery)} />
            ) : (
              <>
                <CurrentWeather location={weather.location} current={current} />
                <WeatherStats current={current} />
              </>
            )}
          </div>
        </div>
      </section>

      <main className="wx-main wx-container">
        <Forecast daily={weather?.weather?.daily} loading={status === 'loading'} />
        <AirQuality data={airQuality} loading={status === 'loading'} />
        <SavedWeather />
        <About />
      </main>

      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Dashboard />
    </ToastProvider>
  );
}
