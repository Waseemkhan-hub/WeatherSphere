import './Toast.css';

const ICONS = { success: '✓', error: '!', info: 'i' };

export default function Toast({ message, tone = 'info', onDismiss }) {
  return (
    <div className={`wx-toast wx-toast--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="wx-toast__icon" aria-hidden="true">{ICONS[tone]}</span>
      <p className="wx-toast__message">{message}</p>
      <button type="button" className="wx-toast__close" onClick={onDismiss} aria-label="Dismiss notification">
        ✕
      </button>
    </div>
  );
}
