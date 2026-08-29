import './WeatherStats.css';

function Stat({ icon, label, value }) {
  return (
    <div className="wx-stat">
      <span className="wx-stat__icon" aria-hidden="true">{icon}</span>
      <div>
        <p className="wx-stat__value">{value}</p>
        <p className="wx-stat__label">{label}</p>
      </div>
    </div>
  );
}

export default function WeatherStats({ current }) {
  if (!current) return null;
  return (
    <div className="wx-stats" role="list" aria-label="Current conditions">
      <Stat icon="💧" label="Humidity" value={`${current.relative_humidity_2m ?? '—'}%`} />
      <Stat icon="🌬️" label="Wind" value={`${current.wind_speed_10m ?? '—'} km/h`} />
      <Stat icon="🌡️" label="Feels like" value={`${current.apparent_temperature ?? '—'}°`} />
    </div>
  );
}
