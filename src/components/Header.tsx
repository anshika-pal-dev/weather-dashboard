import { CloudSun, Loader2, LocateFixed, Moon, Sun } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  detectAndLoadCurrentLocation,
  setUnit,
  toggleDarkMode,
} from '../store/weatherSlice';
import { SearchBar } from './SearchBar';

export function Header() {
  const dispatch = useAppDispatch();
  const unit = useAppSelector((state) => state.weather.unit);
  const darkMode = useAppSelector((state) => state.weather.darkMode);
  const geoStatus = useAppSelector((state) => state.weather.geoStatus);

  const isLocating = geoStatus === 'locating';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm shadow-sky-500/25">
              <CloudSun size={22} />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                AtmosWeather
              </h1>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Real-time forecast &amp; city tracker
              </p>
            </div>
          </div>

          {/* Mobile quick toggles */}
          <div className="flex items-center gap-2 lg:hidden">
            <div
              role="group"
              aria-label="Temperature unit"
              className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                aria-pressed={unit === 'C'}
                onClick={() => dispatch(setUnit('C'))}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  unit === 'C'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                aria-pressed={unit === 'F'}
                onClick={() => dispatch(setUnit('F'))}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  unit === 'F'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                °F
              </button>
            </div>

            <button
              type="button"
              onClick={() => dispatch(toggleDarkMode())}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={darkMode}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>

        {/* Search + Geolocation */}
        <div className="flex flex-1 items-center gap-2 lg:max-w-xl">
          <SearchBar />

          <button
            type="button"
            disabled={isLocating}
            onClick={() => dispatch(detectAndLoadCurrentLocation())}
            aria-label="Use my current location"
            title="Use current GPS location"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300"
          >
            {isLocating ? (
              <Loader2 size={17} className="animate-spin text-sky-500" />
            ) : (
              <LocateFixed size={17} className="text-sky-500 dark:text-sky-400" />
            )}
            <span className="hidden sm:inline">
              {isLocating ? 'Locating...' : 'My Location'}
            </span>
          </button>
        </div>

        {/* Desktop controls */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              aria-pressed={unit === 'C'}
              onClick={() => dispatch(setUnit('C'))}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                unit === 'C'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              aria-pressed={unit === 'F'}
              onClick={() => dispatch(setUnit('F'))}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                unit === 'F'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              °F
            </button>
          </div>

          <button
            type="button"
            onClick={() => dispatch(toggleDarkMode())}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={darkMode}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
