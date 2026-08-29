import './LoadingState.css';

export default function LoadingState({ variant = 'inline', label }) {
  if (variant === 'hero') {
    return (
      <div className="wx-skel wx-skel--hero" aria-busy="true" aria-label="Loading weather">
        <div className="wx-skel__line wx-skel__line--sm" />
        <div className="wx-skel__line wx-skel__line--xl" />
        <div className="wx-skel__row">
          <div className="wx-skel__block wx-skel__block--lg" />
          <div className="wx-skel__block wx-skel__block--md" />
        </div>
      </div>
    );
  }

  if (variant === 'forecast') {
    return (
      <div className="wx-skel wx-skel--row" aria-busy="true" aria-label="Loading forecast">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="wx-skel__card" style={{ animationDelay: `${i * 70}ms` }} />
        ))}
      </div>
    );
  }

  if (variant === 'aqi') {
    return (
      <div className="wx-skel wx-skel--aqi" aria-busy="true" aria-label="Loading air quality">
        <div className="wx-skel__circle" />
        <div className="wx-skel__grid">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="wx-skel__pill" />
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="wx-skel wx-skel--table" aria-busy="true" aria-label="Loading saved records">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="wx-skel__row-line" style={{ animationDelay: `${i * 80}ms` }} />
        ))}
      </div>
    );
  }

  // inline — small spinner for buttons and in-flight actions
  return (
    <span className="wx-spinner" role="status" aria-label={label || 'Loading'}>
      <span className="wx-spinner__ring" />
      {label && <span className="wx-spinner__label">{label}</span>}
    </span>
  );
}
