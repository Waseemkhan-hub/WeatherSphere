import { useEffect, useRef } from 'react';
import './HorizonCanvas.css';

/**
 * HorizonCanvas — the signature visual of WeatherSphere.
 *
 * Rather than a decorative gradient blob, this encodes the actual
 * weather data: `scene` (derived from utils/weatherCode.resolveScene)
 * picks the sky palette, sun/moon position, cloud density and any
 * precipitation particles. It sits behind the hero (and, faded, behind
 * a couple of other sections) as full-bleed atmosphere rather than a
 * bounded illustration.
 *
 * A very light pointer-parallax on the cloud layers is the app's one
 * "3D" moment — everything else stays flat and disciplined.
 */
export default function HorizonCanvas({ scene = 'clear-day', className = '' }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return; // skip on touch

    let raf = null;
    const handleMove = (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 2; // -1..1
      const y = (e.clientY / innerHeight - 0.5) * 2;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--parallax-x', x.toFixed(3));
        el.style.setProperty('--parallax-y', y.toFixed(3));
      });
    };
    window.addEventListener('pointermove', handleMove);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const isNight = scene.includes('night');
  const showRain = scene.startsWith('rain') || scene === 'storm';
  const showSnow = scene === 'snow';
  const showFog = scene === 'fog';

  return (
    <div ref={rootRef} className={`hz hz--${scene} ${className}`} aria-hidden="true">
      <div className="hz__sky" />
      <div className="hz__orb" />
      <div className="hz__glow" />

      <svg className="hz__clouds hz__clouds--back" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice">
        <path d="M0,260 C180,220 260,300 420,270 C600,235 700,300 900,265 C1080,235 1220,290 1440,255 L1440,400 L0,400 Z" />
      </svg>

      <svg className="hz__clouds hz__clouds--mid" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice">
        <path d="M0,300 C160,270 300,330 480,300 C660,270 780,330 960,300 C1140,270 1300,320 1440,295 L1440,400 L0,400 Z" />
      </svg>

      <svg className="hz__clouds hz__clouds--front" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice">
        <path d="M0,340 C200,315 340,360 520,338 C700,315 860,360 1040,338 C1220,315 1320,350 1440,330 L1440,400 L0,400 Z" />
      </svg>

      {showFog && <div className="hz__fog" />}

      {showRain && (
        <div className="hz__rain">
          {Array.from({ length: 40 }).map((_, i) => (
            <span key={i} style={{ '--i': i }} />
          ))}
        </div>
      )}

      {showSnow && (
        <div className="hz__snow">
          {Array.from({ length: 28 }).map((_, i) => (
            <span key={i} style={{ '--i': i }} />
          ))}
        </div>
      )}

      {!isNight && !showRain && !showSnow && (
        <div className="hz__particles">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} style={{ '--i': i }} />
          ))}
        </div>
      )}

      <div className="hz__horizon-line" />
      <div className="hz__vignette" />
    </div>
  );
}
