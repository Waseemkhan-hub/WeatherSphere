// Minimal, consistent line-icon set for the icon keys produced by
// utils/weatherCode.js. Kept as inline SVG (no icon-font dependency) so
// stroke color always follows currentColor / the design tokens.
const PATHS = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4.5" />
      <g strokeLinecap="round">
        <path d="M12 2v2.4M12 19.6V22M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M2 12h2.4M19.6 12H22M4.2 19.8l1.7-1.7M18.1 5.9l1.7-1.7" />
      </g>
    </>
  ),
  'sun-cloud': (
    <>
      <circle cx="8.5" cy="9" r="3.4" />
      <path d="M8.5 3.6v1.6M13.7 5.7l-1.1 1.1M3.3 5.7l1.1 1.1" strokeLinecap="round" />
      <path d="M6 21h11.5a3.8 3.8 0 0 0 .5-7.56A5.5 5.5 0 0 0 7.3 12.2 4 4 0 0 0 6 21Z" />
    </>
  ),
  cloud: <path d="M6.5 19h11a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.7 12.6 4.2 4.2 0 0 0 6.5 19Z" />,
  fog: (
    <g strokeLinecap="round">
      <path d="M6.5 15h11a4 4 0 0 0 .3-8 6 6 0 0 0-11.2 1.1A4.2 4.2 0 0 0 6.5 15Z" />
      <path d="M4 19h16M6 22h12" />
    </g>
  ),
  drizzle: (
    <g strokeLinecap="round">
      <path d="M6.5 12h11a4 4 0 0 0 .3-8 6 6 0 0 0-11.2 1.1A4.2 4.2 0 0 0 6.5 12Z" />
      <path d="M9 16.5 8 19M13 16.5l-1 2.5M17 16.5l-1 2.5" />
    </g>
  ),
  rain: (
    <g strokeLinecap="round">
      <path d="M6.5 11h11a4 4 0 0 0 .3-8 6 6 0 0 0-11.2 1.1A4.2 4.2 0 0 0 6.5 11Z" />
      <path d="M8 15l-1.5 4M13 15l-1.5 4M18 15l-1.5 4" />
    </g>
  ),
  storm: (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 10h11a4 4 0 0 0 .3-8 6 6 0 0 0-11.2 1.1A4.2 4.2 0 0 0 6.5 10Z" />
      <path d="M13 13l-3 5h3l-2 4" />
    </g>
  ),
  snow: (
    <g strokeLinecap="round">
      <path d="M6.5 11h11a4 4 0 0 0 .3-8 6 6 0 0 0-11.2 1.1A4.2 4.2 0 0 0 6.5 11Z" />
      <path d="M9 15v5M6.5 17.5h5M15 15v5M12.5 17.5h5" />
    </g>
  ),
};

export default function WeatherGlyph({ icon = 'cloud', size = 24, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      {PATHS[icon] ?? PATHS.cloud}
    </svg>
  );
}
