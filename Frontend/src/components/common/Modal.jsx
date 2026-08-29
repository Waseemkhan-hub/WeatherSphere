import { useEffect, useRef } from 'react';
import './Modal.css';

export default function Modal({ title, subtitle, onClose, children, labelledBy }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    dialogRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="wx-modal__backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        className="wx-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy || 'wx-modal-title'}
        ref={dialogRef}
        tabIndex={-1}
      >
        <button type="button" className="wx-modal__close" onClick={onClose} aria-label="Close dialog">
          ✕
        </button>
        <div className="wx-modal__head">
          <h2 id={labelledBy || 'wx-modal-title'}>{title}</h2>
          {subtitle && <p className="wx-modal__subtitle">{subtitle}</p>}
        </div>
        <div className="wx-modal__body">{children}</div>
      </div>
    </div>
  );
}
