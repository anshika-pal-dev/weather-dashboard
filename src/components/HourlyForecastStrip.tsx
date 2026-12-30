import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Droplets } from 'lucide-react';
import { useAppSelector } from '../store/hooks';
import type { HourlyForecastItem } from '../types/weather';
import { formatHourlyLabel, formatTemp } from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastStripProps {
  hourly: HourlyForecastItem[];
}

export function HourlyForecastStrip({ hourly }: HourlyForecastStripProps) {
  const unit = useAppSelector((state) => state.weather.unit);
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (hourly.length === 0) return null;

  function scrollByAmount(delta: number) {
    scrollerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  }

  return (
    <section
      aria-label="Next 24 hours forecast"
      className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Next 24 Hours
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hourly temperature &amp; precipitation outlook
          </p>
        </div>

        <div className="hidden items-center gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount(-280)}
            aria-label="Scroll hourly forecast left"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(280)}
            aria-label="Scroll hourly forecast right"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1"
      >
        {hourly.map((hour, idx) => (
          <div
            key={hour.time}
            className={`flex min-w-[78px] shrink-0 flex-col items-center justify-between gap-2 rounded-2xl border px-3 py-3 text-center transition ${
              idx === 0
                ? 'border-sky-200 bg-sky-50/80 dark:border-sky-800/80 dark:bg-sky-950/40'
                : 'border-slate-100 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-800/40'
            }`}
          >
            <span
              className={`text-xs font-semibold ${
                idx === 0
                  ? 'text-sky-700 dark:text-sky-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {formatHourlyLabel(hour.time, idx === 0)}
            </span>

            <WeatherIcon code={hour.weatherCode} isDay={hour.isDay} size={22} />

            <span className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
              {formatTemp(hour.temperatureC, unit)}
            </span>

            <span
              className={`inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums ${
                hour.precipitationProbability > 0
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <Droplets size={11} />
              {hour.precipitationProbability}%
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HourlyForecastSkeleton() {
  return (
    <div
      aria-label="Loading hourly forecast"
      className="animate-pulse rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-4 h-5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="flex gap-2.5 overflow-hidden">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 min-w-[78px] shrink-0 rounded-2xl bg-slate-100 dark:bg-slate-800/60"
          />
        ))}
      </div>
    </div>
  );
}
