import ForecastCard from './ForecastCard';
import LoadingState from '../common/LoadingState';
import './Forecast.css';

export default function Forecast({ daily, loading }) {
  const days = daily?.time ?? [];

  return (
    <section className="wx-forecast">
      <div className="wx-forecast__head">
        <h2>Seven-Day Forecast</h2>
        <p className="wx-forecast__sub">Daily highs and lows for the week ahead</p>
      </div>

      {loading ? (
        <LoadingState variant="forecast" />
      ) : days.length === 0 ? (
        <p className="wx-forecast__empty">Forecast data isn't available for this location yet.</p>
      ) : (
        <ul className="wx-forecast__list">
          {days.map((date, i) => (
            <ForecastCard
              key={date}
              index={i}
              date={date}
              code={daily.weather_code?.[i]}
              max={daily.temperature_2m_max?.[i]}
              min={daily.temperature_2m_min?.[i]}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
