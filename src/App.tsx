import { useEffect } from 'react';
import {
  CurrentWeatherCard,
  CurrentWeatherSkeleton,
} from './components/CurrentWeatherCard';
import { ErrorAlert } from './components/ErrorAlert';
import { FavoriteCitiesPanel } from './components/FavoriteCitiesPanel';
import { FiveDayForecast, FiveDayForecastSkeleton } from './components/FiveDayForecast';
import { Header } from './components/Header';
import {
  HourlyForecastSkeleton,
  HourlyForecastStrip,
} from './components/HourlyForecastStrip';
import {
  WeatherMetricsGrid,
  WeatherMetricsSkeleton,
} from './components/WeatherMetricsGrid';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { clearGeoError, clearWeatherError, loadCityWeather } from './store/weatherSlice';
import { isSameCity } from './utils/formatters';

export function App() {
  const dispatch = useAppDispatch();
  const selectedLocation = useAppSelector((state) => state.weather.selectedLocation);
  const bundle = useAppSelector((state) => state.weather.bundle);
  const status = useAppSelector((state) => state.weather.status);
  const error = useAppSelector((state) => state.weather.error);
  const geoError = useAppSelector((state) => state.weather.geoError);
  const darkMode = useAppSelector((state) => state.weather.darkMode);

  // Sync Tailwind dark mode class with Redux state
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Load initial weather forecast on first mount
  useEffect(() => {
    const promise = dispatch(loadCityWeather(selectedLocation));
    return () => {
      promise.abort();
    };
    // Run only once on mount for the persisted/default location
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const isSwitchingCity =
    status === 'loading' &&
    (!bundle || !isSameCity(bundle.location, selectedLocation));
  const isRefreshingCurrent = status === 'loading' && !isSwitchingCity;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <Header />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {geoError && (
          <ErrorAlert
            title="Location unavailable"
            message={geoError}
            onDismiss={() => dispatch(clearGeoError())}
          />
        )}

        {status === 'failed' && error && (
          <ErrorAlert
            title={`Could not load weather for ${selectedLocation.name}`}
            message={error}
            onRetry={() => dispatch(loadCityWeather(selectedLocation))}
            onDismiss={bundle ? () => dispatch(clearWeatherError()) : undefined}
          />
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Primary forecast column */}
          <div className="flex flex-col gap-6 lg:col-span-8">
            {isSwitchingCity ? (
              <>
                <CurrentWeatherSkeleton />
                <WeatherMetricsSkeleton />
                <HourlyForecastSkeleton />
                <FiveDayForecastSkeleton />
              </>
            ) : bundle ? (
              <>
                <CurrentWeatherCard
                  bundle={bundle}
                  isRefreshing={isRefreshingCurrent}
                />
                <WeatherMetricsGrid bundle={bundle} />
                <HourlyForecastStrip hourly={bundle.hourly} />
                <FiveDayForecast daily={bundle.daily} />
              </>
            ) : (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                  Weather data is currently unavailable.
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Search for another city above or retry loading {selectedLocation.name}.
                </p>
                <button
                  type="button"
                  onClick={() => dispatch(loadCityWeather(selectedLocation))}
                  className="mt-4 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>

          {/* Redux-powered Favorite Cities sidebar */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <FavoriteCitiesPanel />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/60 py-4 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:bg-slate-950/60 dark:text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          AtmosWeather · Live forecasts &amp; geocoding powered by{' '}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-sky-600 hover:underline dark:text-sky-400"
          >
            Open-Meteo
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
