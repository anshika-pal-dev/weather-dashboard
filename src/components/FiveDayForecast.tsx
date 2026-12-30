import { CalendarDays, Droplets, Wind } from 'lucide-react';
import { useAppSelector } from '../store/hooks';
import type { DailyForecastItem } from '../types/weather';
import { formatDayLabel, formatTemp, formatWindSpeed } from '../utils/formatters';
import { describeWeatherCode } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface FiveDayForecastProps {
  daily: DailyForecastItem[];
}

export function FiveDayForecast({ daily }: FiveDayForecastProps) {
  const unit = useAppSelector((state) => state.weather.unit);
  const fiveDays = daily.slice(0, 5);

  if (fiveDays.length === 0) return null;

  const minWeekC = Math.min(...fiveDays.map((d) => d.tempMinC));
  const maxWeekC = Math.max(...fiveDays.map((d) => d.tempMaxC));
  const span = Math.max(maxWeekC - minWeekC, 1);

  return (
    <section
      aria-label="5-day forecast"
      className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarDays size={18} className="text-sky-500 dark:text-sky-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            5-Day Forecast
          </h3>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Daily highs &amp; lows
        </span>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
        {fiveDays.map((day, index) => {
          const { weekday, shortDate } = formatDayLabel(day.date, index);
          const descriptor = describeWeatherCode(day.weatherCode, true);
          const leftPercent = ((day.tempMinC - minWeekC) / span) * 100;
          const widthPercent = Math.max(((day.tempMaxC - day.tempMinC) / span) * 100, 12);

          return (
            <div
              key={day.date}
              className="grid grid-cols-[minmax(76px,1fr)_auto_minmax(130px,1.5fr)] items-center gap-3 py-3.5 first:pt-1 last:pb-1 sm:grid-cols-[120px_1fr_190px]"
            >
              {/* Day & date */}
              <div>
                <p
                  className={`text-sm font-semibold ${
                    index === 0
                      ? 'text-sky-600 dark:text-sky-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {weekday}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{shortDate}</p>
              </div>

              {/* Icon & description */}
              <div className="flex items-center gap-2.5">
                <WeatherIcon code={day.weatherCode} isDay size={24} className="shrink-0" />
                <span className="inline-flex items-center gap-0.5 text-xs font-medium text-sky-600 sm:hidden dark:text-sky-400">
                  <Droplets size={11} />
                  {day.precipitationProbabilityMax}%
                </span>
                <div className="hidden min-w-0 sm:block">
                  <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    {descriptor.label}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Droplets size={11} className="text-sky-500" />
                      {day.precipitationProbabilityMax}%
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Wind size={11} />
                      {formatWindSpeed(day.windSpeedMaxKmh, unit)}
                    </span>
                  </p>
                </div>
              </div>

              {/* Temperature range bar */}
              <div className="flex items-center justify-end gap-2.5">
                <span className="w-10 text-right text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400 sm:text-sm">
                  {formatTemp(day.tempMinC, unit)}
                </span>

                <div
                  className="relative h-2 w-16 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 sm:w-24"
                  aria-hidden="true"
                >
                  <div
                    className="absolute bottom-0 top-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500"
                    style={{
                      left: `${Math.min(leftPercent, 88)}%`,
                      width: `${Math.min(widthPercent, 100 - Math.min(leftPercent, 88))}%`,
                    }}
                  />
                </div>

                <span className="w-10 text-right text-xs font-bold text-slate-900 tabular-nums dark:text-white sm:text-sm">
                  {formatTemp(day.tempMaxC, unit)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function FiveDayForecastSkeleton() {
  return (
    <div
      aria-label="Loading 5-day forecast"
      className="animate-pulse rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-4 h-5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <div className="h-8 w-20 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-6 w-28 rounded bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
