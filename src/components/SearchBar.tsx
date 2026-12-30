import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Loader2, MapPin, Search, Star, X } from 'lucide-react';
import { searchCities } from '../services/weatherApi';
import { toggleFavorite } from '../store/favoritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadCityWeather } from '../store/weatherSlice';
import type { CityLocation } from '../types/weather';
import { formatCitySubtitle, isSameCity } from '../utils/formatters';

export function SearchBar() {
  const dispatch = useAppDispatch();
  const favorites = useAppSelector((state) => state.favorites.cities);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [retryToken, setRetryToken] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsLoading(false);
      setSearchError(null);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setSearchError(null);

    const timer = window.setTimeout(async () => {
      try {
        const cities = await searchCities(trimmed, controller.signal);
        setResults(cities);
        setIsOpen(true);
        setActiveIndex(cities.length > 0 ? 0 : -1);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setResults([]);
        setIsOpen(true);
        setSearchError(
          err instanceof Error ? err.message : 'Unable to search cities right now.',
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, retryToken]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function selectCity(city: CityLocation) {
    dispatch(loadCityWeather(city));
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!isOpen && results.length > 0 && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
      }
    } else if (event.key === 'Enter') {
      if (results.length > 0) {
        event.preventDefault();
        const chosen = results[activeIndex >= 0 ? activeIndex : 0];
        if (chosen) {
          selectCity(chosen);
        }
      }
    }
  }

  const trimmedQuery = query.trim();
  const showDropdown = isOpen && trimmedQuery.length >= 2;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 text-slate-400 dark:text-slate-500"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search city"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-activedescendant={
            showDropdown && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
          }
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            if (trimmedQuery.length >= 2) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search city (e.g., Tokyo, London, Mumbai)..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
        />

        {isLoading ? (
          <Loader2
            size={16}
            className="absolute right-3.5 animate-spin text-sky-500"
            aria-label="Searching cities"
          />
        ) : query.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
              setIsOpen(false);
              setSearchError(null);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2.5 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={16} />
          </button>
        ) : null}
      </div>

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="City suggestions"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 dark:border-slate-700/80 dark:bg-slate-900 dark:shadow-black/40"
        >
          {searchError ? (
            <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
              <span>{searchError}</span>
              <button
                type="button"
                onClick={() => setRetryToken((t) => t + 1)}
                className="shrink-0 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-950"
              >
                Retry
              </button>
            </div>
          ) : isLoading && results.length === 0 ? (
            <div className="flex items-center gap-2.5 px-4 py-3.5 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 size={16} className="animate-spin text-sky-500" />
              <span>Searching matching cities...</span>
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-3.5 text-sm text-slate-500 dark:text-slate-400">
              No cities found for &ldquo;{trimmedQuery}&rdquo;. Try another city name.
            </div>
          ) : (
            <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/80">
              {results.map((city, idx) => {
                const isActive = idx === activeIndex;
                const isFavorite = favorites.some((fav) => isSameCity(fav, city));
                const subtitle = formatCitySubtitle(city);

                return (
                  <li
                    key={`${city.id}-${city.name}-${idx}`}
                    id={`${listboxId}-option-${idx}`}
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectCity(city)}
                    className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 transition ${
                      isActive
                        ? 'bg-sky-50 dark:bg-sky-950/50'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        <MapPin size={15} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {city.name}
                          </span>
                          {city.countryCode && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              {city.countryCode}
                            </span>
                          )}
                        </div>
                        {subtitle && (
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        dispatch(toggleFavorite(city));
                      }}
                      aria-label={
                        isFavorite
                          ? `Remove ${city.name} from favorites`
                          : `Add ${city.name} to favorites`
                      }
                      title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                      className={`shrink-0 rounded-lg p-1.5 transition ${
                        isFavorite
                          ? 'text-amber-500 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/50'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      <Star size={16} className={isFavorite ? 'fill-current' : ''} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
