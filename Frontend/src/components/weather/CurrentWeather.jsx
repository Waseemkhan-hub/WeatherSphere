import { describeWeatherCode } from '../../utils/weatherCode';
import { formatTemp } from '../../utils/format';
import WeatherGlyph from './WeatherGlyph';
import './CurrentWeather.css';

export default function CurrentWeather({ location, current }) {
  const { label, icon } = describeWeatherCode(current?.weather_code);
  const latitude = Number(location?.latitude);
  const longitude = Number(location?.longitude);
  const hasCoordinates =
    location?.latitude != null &&
    location?.longitude != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);
  const googleMapsUrl = hasCoordinates
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${latitude},${longitude}`)}`
    : null;

  return (
    <div className="wx-current">
      <p className="wx-eyebrow wx-current__eyebrow">Live conditions</p>
      <h1 className="wx-current__place">
        {location?.name || 'Unknown city'}
        {location?.country ? <span className="wx-current__country">, {location.country}</span> : null}
      </h1>
      {googleMapsUrl && (
        <a
          className="wx-current__map-link"
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span aria-hidden="true">📍</span>
          View on Google Maps
          <span aria-hidden="true">↗</span>
        </a>
      )}

      <div className="wx-current__row">
        <span className="wx-current__temp">{formatTemp(current?.temperature_2m)}</span>
        <div className="wx-current__meta">
          <span className="wx-current__glyph"><WeatherGlyph icon={icon} size={30} /></span>
          <span className="wx-current__condition">{label}</span>
          <span className="wx-current__feels">
            Feels like {formatTemp(current?.apparent_temperature)}
          </span>
        </div>
      </div>
    </div>
  );
}
