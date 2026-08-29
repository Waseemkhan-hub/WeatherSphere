import { useEffect, useState } from 'react';
import './Navbar.css';

const LINKS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'saved-weather', label: 'Saved Weather' },
  { id: 'air-quality', label: 'Air Quality' },
  { id: 'about', label: 'About' },
];

export default function Navbar({ onLocate, locating, isNight, onToggleNight }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className={`wx-nav ${scrolled ? 'wx-nav--scrolled' : ''}`}>
      <div className="wx-nav__inner wx-container">
        <a href="#dashboard" className="wx-nav__brand" onClick={(e) => { e.preventDefault(); handleLinkClick('dashboard'); }}>
          <span className="wx-nav__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="22" height="22">
              <circle cx="16" cy="16" r="8" fill="url(#navGrad)" />
              <path d="M6 22c0-4 3-6 7-6h6c4 0 7 2 7 6" stroke="url(#navGrad2)" strokeWidth="2" fill="none" strokeLinecap="round" />
              <defs>
                <linearGradient id="navGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f2a65a" />
                  <stop offset="100%" stopColor="#ff6b7a" />
                </linearGradient>
                <linearGradient id="navGrad2" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6dd3c7" />
                  <stop offset="100%" stopColor="#2e5ca6" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          <span className="wx-nav__name">WeatherSphere</span>
        </a>

        <nav className="wx-nav__links" aria-label="Primary">
          {LINKS.map((link) => (
            <button key={link.id} type="button" className="wx-nav__link" onClick={() => handleLinkClick(link.id)}>
              {link.label}
            </button>
          ))}
        </nav>

        <div className="wx-nav__actions">
          <button
            type="button"
            className="wx-nav__icon-btn"
            onClick={onToggleNight}
            aria-pressed={isNight}
            aria-label={isNight ? 'Switch to day preview' : 'Switch to night preview'}
            title={isNight ? 'Day preview' : 'Night preview'}
          >
            {isNight ? '🌙' : '☀️'}
          </button>
          <button type="button" className="wx-nav__locate" onClick={onLocate} disabled={locating}>
            <span className="wx-nav__locate-dot" />
            <span className="wx-nav__locate-label">{locating ? 'Locating…' : 'Current Location'}</span>
          </button>
          <button
            type="button"
            className="wx-nav__burger"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {open && (
        <div className="wx-nav__sheet">
          {LINKS.map((link) => (
            <button key={link.id} type="button" className="wx-nav__sheet-link" onClick={() => handleLinkClick(link.id)}>
              {link.label}
            </button>
          ))}
          <button type="button" className="wx-nav__sheet-link wx-nav__sheet-link--accent" onClick={() => { setOpen(false); onLocate(); }}>
            {locating ? 'Locating…' : '📍 Current Location'}
          </button>
        </div>
      )}
    </header>
  );
}
