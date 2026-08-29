import { describeWeatherCode } from '../../utils/weatherCode';
import { formatDayLabel, formatDate, formatTemp } from '../../utils/format';
import WeatherGlyph from './WeatherGlyph';
import './ForecastCard.css';

export default function ForecastCard({ date, index, code, max, min }) {
  const { label, icon } = describeWeatherCode(code);
  return (
    <li className="wx-fcard" style={{ '--i': index }}>
      <p className="wx-fcard__day">{formatDayLabel(date, index)}</p>
      <p className="wx-fcard__date">{formatDate(date)}</p>
      <div className="wx-fcard__glyph"><WeatherGlyph icon={icon} size={30} /></div>
      <p className="wx-fcard__condition">{label}</p>
      <div className="wx-fcard__temps">
        <span className="wx-fcard__max">{formatTemp(max)}</span>
        <span className="wx-fcard__min">{formatTemp(min)}</span>
      </div>
    </li>
  );
}
