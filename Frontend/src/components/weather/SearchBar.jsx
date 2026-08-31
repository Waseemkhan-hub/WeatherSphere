import { useEffect, useState } from 'react';
import './SearchBar.css';

export default function SearchBar({ onSearch, disabled, defaultValue = '' }) {
  const [value, setValue] = useState(defaultValue);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  const trimmedInvalid = touched && !value.trim();

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!value.trim()) return;
    onSearch(value.trim());
  };

  return (
    <form className="wx-search" onSubmit={handleSubmit} role="search" aria-label="Search for a city">
      <label htmlFor="wx-city-input" className="wx-visually-hidden">City name</label>
      <span className="wx-search__icon" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      <input
        id="wx-city-input"
        type="text"
        inputMode="search"
        placeholder="Search a city — e.g. Peshawar, Karachi, London…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={trimmedInvalid}
        aria-describedby={trimmedInvalid ? 'wx-city-error' : undefined}
        autoComplete="off"
      />
      <button type="submit" className="wx-search__submit" disabled={disabled}>
        {disabled ? 'Searching…' : 'Search'}
      </button>
      {trimmedInvalid && (
        <p id="wx-city-error" className="wx-search__error" role="alert">
          Enter a city name to search.
        </p>
      )}
    </form>
  );
}
