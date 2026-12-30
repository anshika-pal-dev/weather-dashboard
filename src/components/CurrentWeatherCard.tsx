import { MapPin, RefreshCw, Star, Sunrise, Sunset } from 'lucide-react';
import { toggleFavorite } from '../store/favoritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadCityWeather } from '../store/weatherSlice';
import type { WeatherBundle } from '../types/weather';
import {
  formatCityCurrentClock,
  formatCitySubtitle,
  formatIsoClockTime,
  formatTemp,
  formatTempValue,
  isSameCity,
} from '../utils/formatters';
import { describeWeatherCode } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherCardProps {
  bundle: WeatherBundle;
  isRefreshing: boolean;
}

export function CurrentWeatherCard({ bundle, isRefreshing }: CurrentWeatherCardProps) {
  const dispatch = useAppDispatch();
  const unit = useAppSelector((state) => state.weather.unit);
  const favorites = useAppSelector((state) => state.favorites.cities);

  const { location, current, daily } = bundle;
  const descriptor = describeWeatherCode(current.weatherCode, current.isDay);
  const today = daily[0];
  const isFavorite = favorites.some((fav) => isSameCity(fav, location));
  const subtitle = formatCitySubtitle(location);
  const localClock = formatCityCurrentClock(location.timezone);

  return (
    <section
      aria-label="Current weather"
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${descriptor.accentGradient} p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8 dark:shadow-black/30`}
    >
      {/* Subtle decorative atmospheric glow */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-sky-300/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col gap-6">
        {/* Top bar: city info + favorite / refresh buttons */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-white/90">
              <MapPin size={16} className="shrink-0" />
              <h2 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">
                {location.name}
              </h2>
            </div>
            <p className="mt-1 text-sm text-white/80">
              {subtitle ? `${subtitle} • ` : ''}
              {localClock}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch(loadCityWeather(location))}
              disabled={isRefreshing}
              aria-label="Refresh weather"
              title="Refresh forecast"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => dispatch(toggleFavorite(location))}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Remove ${location.name} from favorite cities`
                  : `Save ${location.name} to favorite cities`
              }
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold backdrop-blur-sm transition ${
                isFavorite
                  ? 'border-amber-300/60 bg-amber-400/20 text-amber-100 hover:bg-amber-400/30'
                  : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Star
                size={15}
                className={isFavorite ? 'fill-amber-300 text-amber-300' : 'text-white'}
              />
              <span>{isFavorite ? 'Saved' : 'Save City'}</span>
            </button>
          </div>
        </div>

        {/* Center: big temperature & weather condition */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm sm:h-24 sm:w-24">
              <WeatherIcon
                code={current.weatherCode}
                isDay={current.isDay}
                size={48}
                onGradient
              />
            </div>

            <div>
              <div className="flex items-start gap-1">
                <span className="text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
                  {formatTempValue(current.temperatureC, unit)}
                </span>
                <span className="mt-1.5 text-2xl font-semibold text-white/85">
                  °{unit}
                </span>
              </div>
              <p className="mt-1 text-base font-semibold text-white/95">
                {descriptor.label}
              </p>
            </div>
          </div>

          {/* Right side summary pills */}
          <div className="flex flex-wrap gap-2.5 sm:justify-end">
            <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-sm">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-white/70">
                Feels like
              </span>
              <span className="text-sm font-bold tabular-nums">
                {formatTemp(current.apparentTemperatureC, unit)}
              </span>
            </div>

            {today && (
              <>
                <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-sm">
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-white/70">
                    Today H / L
                  </span>
                  <span className="text-sm font-bold tabular-nums">
                    {formatTemp(today.tempMaxC, unit)} / {formatTemp(today.tempMinC, unit)}
                  </span>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-sm">
                  <span className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-white/70">
                    <Sunrise size={12} /> Sunrise · <Sunset size={12} /> Sunset
                  </span>
                  <span className="text-sm font-bold tabular-nums">
                    {formatIsoClockTime(today.sunrise)} · {formatIsoClockTime(today.sunset)}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CurrentWeatherSkeleton() {
  return (
    <div
      aria-label="Loading current weather"
      className="animate-pulse rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2.5">
          <div className="h-7 w-44 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-56 rounded-md bg-slate-100 dark:bg-slate-800/70" />
        </div>
        <div className="h-9 w-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="mt-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="flex items-center gap-5">
          <div className="h-20 w-20 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-2.5">
            <div className="h-12 w-32 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-24 rounded-md bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </div>
        <div className="flex gap-2.5">
          <div className="h-14 w-24 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-14 w-28 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
        </div>
      </div>
    </div>
  );
}
