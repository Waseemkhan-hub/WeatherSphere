import { aqiBand } from '../../utils/format';
import LoadingState from '../common/LoadingState';
import './AirQuality.css';

const GAUGE_RADIUS = 54;
const GAUGE_CIRC = 2 * Math.PI * GAUGE_RADIUS;
const GAUGE_MAX = 300; // US AQI hazardous ceiling used for gauge scaling

function Gauge({ aqi }) {
  const band = aqiBand(aqi);
  const pct = Math.min(Math.max((aqi ?? 0) / GAUGE_MAX, 0), 1);
  const offset = GAUGE_CIRC * (1 - pct);

  return (
    <div className={`wx-aqi-gauge wx-aqi-gauge--${band.tone}`}>
      <svg viewBox="0 0 130 130" width="150" height="150">
        <circle cx="65" cy="65" r={GAUGE_RADIUS} className="wx-aqi-gauge__track" />
        <circle
          cx="65"
          cy="65"
          r={GAUGE_RADIUS}
          className="wx-aqi-gauge__value"
          strokeDasharray={GAUGE_CIRC}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="wx-aqi-gauge__center">
        <span className="wx-aqi-gauge__number">{aqi ?? '—'}</span>
        <span className="wx-aqi-gauge__unit">US AQI</span>
      </div>
    </div>
  );
}

function Pollutant({ label, value, unit }) {
  return (
    <div className="wx-aqi-stat">
      <p className="wx-aqi-stat__value">
        {value ?? '—'}
        <span className="wx-aqi-stat__unit">{unit}</span>
      </p>
      <p className="wx-aqi-stat__label">{label}</p>
    </div>
  );
}

export default function AirQuality({ data, loading }) {
  const current = data?.airQuality?.current;
  const band = aqiBand(current?.us_aqi);

  return (
    <section className="wx-aqi" id="air-quality">
      <div className="wx-aqi__head">
        <h2>Air Quality</h2>
        <p className="wx-aqi__sub">Live pollutant levels for {data?.location?.name ?? 'your city'}</p>
      </div>

      {loading ? (
        <LoadingState variant="aqi" />
      ) : (
        <div className="wx-aqi__body">
          <div className="wx-aqi__gauge-col">
            <Gauge aqi={current?.us_aqi} />
            <span className={`wx-aqi__badge wx-aqi__badge--${band.tone}`}>{band.label}</span>
          </div>
          <div className="wx-aqi__grid">
            <Pollutant label="PM2.5" value={current?.pm2_5} unit="µg/m³" />
            <Pollutant label="PM10" value={current?.pm10} unit="µg/m³" />
            <Pollutant label="Ozone" value={current?.ozone} unit="µg/m³" />
            <Pollutant label="Nitrogen Dioxide" value={current?.nitrogen_dioxide} unit="µg/m³" />
            <Pollutant label="UV Index" value={current?.uv_index} unit="" />
          </div>
        </div>
      )}
    </section>
  );
}
