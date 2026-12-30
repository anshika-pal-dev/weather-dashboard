import { useEffect } from 'react';
import { AlertCircle, MapPin, RefreshCw, Star, Trash2, X } from 'lucide-react';
import {
  clearFavorites,
  fetchFavoriteSummary,
  removeFavorite,
} from '../store/favoritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadCityWeather } from '../store/weatherSlice';
import { formatCitySubtitle, formatTemp, isSameCity } from '../utils/formatters';
import { describeWeatherCode } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

export function FavoriteCitiesPanel() {
  const dispatch = useAppDispatch();
  const cities = useAppSelector((state) => state.favorites.cities);
  const summaries = useAppSelector((state) => state.favorites.summaries);
  const selectedLocation = useAppSelector((state) => state.weather.selectedLocation);
  const weatherStatus = useAppSelector((state) => state.weather.status);
  const unit = useAppSelector((state) => state.weather.unit);

  // Automatically fetch live weather summary for any newly added favorite city
  useEffect(() => {
    cities.forEach((city) => {
      const isCurrentlyLoadingMain =
        weatherStatus === 'loading' && isSameCity(city, selectedLocation);
      if (!summaries[city.id] && !isCurrentlyLoadingMain) {
        dispatch(fetchFavoriteSummary(city));
      }
    });
  }, [cities, summaries, selectedLocation, weatherStatus, dispatch]);

  const isAnyRefreshing = cities.some(
    (city) => summaries[city.id]?.status === 'loading',
  );

  function handleRefreshAll() {
    cities.forEach((city) => {
      dispatch(fetchFavoriteSummary(city));
    });
  }

  return (
    <aside
      aria-label="Favorite cities"
      className="flex flex-col rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Star size={18} className="fill-amber-400 text-amber-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Favorite Cities
          </h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
            {cities.length}
          </span>
        </div>

        {cities.length > 0 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={isAnyRefreshing}
              aria-label="Refresh all favorite cities"
              title="Refresh favorite cities"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <RefreshCw
                size={15}
                className={isAnyRefreshing ? 'animate-spin text-sky-500' : ''}
              />
            </button>
            <button
              type="button"
              onClick={() => dispatch(clearFavorites())}
              aria-label="Clear all favorite cities"
              title="Clear all favorites"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>

      {cities.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center dark:border-slate-800">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-950/40 dark:text-amber-400">
            <Star size={20} />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
            No favorite cities saved
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Click &ldquo;Save City&rdquo; on any forecast or star a search result to pin it here.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
          {cities.map((city) => {
            const summary = summaries[city.id];
            const isSelected = isSameCity(city, selectedLocation);
            const subtitle = formatCitySubtitle(city);

            return (
              <li key={city.id}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => dispatch(loadCityWeather(city))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      dispatch(loadCityWeather(city));
                    }
                  }}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`group relative flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                    isSelected
                      ? 'border-sky-400 bg-sky-50/80 ring-1 ring-sky-400/30 dark:border-sky-500/70 dark:bg-sky-950/40 dark:ring-sky-500/30'
                      : 'border-slate-200/80 bg-slate-50/60 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin
                        size={13}
                        className={
                          isSelected
                            ? 'shrink-0 text-sky-600 dark:text-sky-400'
                            : 'shrink-0 text-slate-400 dark:text-slate-500'
                        }
                      />
                      <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {city.name}
                      </span>
                    </div>
                    {subtitle && (
                      <p className="mt-0.5 truncate pl-4.5 text-xs text-slate-500 dark:text-slate-400">
                        {subtitle}
                      </p>
                    )}
                    {summary?.status === 'succeeded' && (
                      <p className="mt-1 pl-4.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {describeWeatherCode(summary.weatherCode, summary.isDay).label} · H:{' '}
                        {formatTemp(summary.highC, unit)} L: {formatTemp(summary.lowC, unit)}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {summary?.status === 'loading' || !summary ? (
                      <div className="h-7 w-14 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
                    ) : summary.status === 'failed' ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch(fetchFavoriteSummary(city));
                        }}
                        aria-label={`Retry loading weather for ${city.name}`}
                        title="Failed to load — click to retry"
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
                      >
                        <AlertCircle size={13} />
                        Retry
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <WeatherIcon
                          code={summary.weatherCode}
                          isDay={summary.isDay}
                          size={22}
                        />
                        <span className="text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                          {formatTemp(summary.temperatureC, unit)}
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        dispatch(removeFavorite(city.id));
                      }}
                      aria-label={`Remove ${city.name} from favorites`}
                      title="Remove from favorites"
                      className="rounded-lg p-1 text-slate-400 opacity-75 transition hover:bg-slate-200/80 hover:text-rose-600 group-hover:opacity-100 dark:hover:bg-slate-700 dark:hover:text-rose-400"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
