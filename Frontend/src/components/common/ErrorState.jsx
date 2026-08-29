import './ErrorState.css';

const PRESETS = {
  'not-found': {
    icon: '📍',
    title: 'City not found',
    fallback: "We couldn't find that location. Check the spelling and try again.",
  },
  validation: {
    icon: '⚠️',
    title: "That doesn't look right",
    fallback: 'Check the highlighted fields and try again.',
  },
  network: {
    icon: '📡',
    title: 'No connection',
    fallback: "We can't reach the network right now. Check your connection and try again.",
  },
  server: {
    icon: '🛠️',
    title: 'Weather service unavailable',
    fallback: 'The weather service is temporarily unavailable. Try again in a moment.',
  },
  empty: {
    icon: '🗂️',
    title: 'Nothing saved yet',
    fallback: 'Weather you save will show up here, ready to revisit or export.',
  },
};

export default function ErrorState({ kind = 'server', message, onRetry, retryLabel = 'Try again', compact = false }) {
  const preset = PRESETS[kind] ?? PRESETS.server;

  return (
    <div className={`wx-error ${compact ? 'wx-error--compact' : ''}`} role={kind === 'empty' ? 'status' : 'alert'}>
      <span className="wx-error__icon" aria-hidden="true">{preset.icon}</span>
      <div className="wx-error__copy">
        <p className="wx-error__title">{preset.title}</p>
        <p className="wx-error__message">{message || preset.fallback}</p>
      </div>
      {onRetry && (
        <button type="button" className="wx-error__retry" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  );
}
