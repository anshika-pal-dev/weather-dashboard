import { Cloud, CloudRain, Droplets, Gauge, Sun, Wind } from 'lucide-react';
import { useAppSelector } from '../store/hooks';
import type { WeatherBundle } from '../types/weather';
import {
  formatWindSpeed,
  getCompassDirection,
  getUvCategory,
} from '../utils/formatters';

interface WeatherMetricsGridProps {
  bundle: WeatherBundle;
}

export function WeatherMetricsGrid({ bundle }: WeatherMetricsGridProps) {
  const unit = useAppSelector((state) => state.weather.unit);
  const { current, daily } = bundle;
  const uv = getUvCategory(current.uvIndex);
  const compass = getCompassDirection(current.windDirectionDeg);
  const todayPrecip = daily[0]?.precipitationSumMm ?? current.precipitationMm;

  const metrics = [
    {
      label: 'Humidity',
      value: `${current.humidity}%`,
      subtext:
        current.humidity >= 70
          ? 'Humid conditions'
          : current.humidity <= 30
            ? 'Dry air'
            : 'Comfortable moisture',
      icon: Droplets,
      iconColor: 'text-sky-500 dark:text-sky-400',
    },
    {
      label: 'Wind',
      value: formatWindSpeed(current.windSpeedKmh, unit),
      subtext: `${compass} · Gusts ${formatWindSpeed(current.windGustsKmh, unit)}`,
      icon: Wind,
      iconColor: 'text-teal-500 dark:text-teal-400',
    },
    {
      label: 'UV Index',
      value: current.uvIndex.toFixed(1),
      badge: uv,
      subtext: 'Peak solar intensity',
      icon: Sun,
      iconColor: 'text-amber-500 dark:text-amber-400',
    },
    {
      label: 'Pressure',
      value: `${Math.round(current.pressureHpa)} hPa`,
      subtext:
        current.pressureHpa >= 1018
          ? 'High pressure'
          : current.pressureHpa <= 1005
            ? 'Low pressure'
            : 'Normal sea-level range',
      icon: Gauge,
      iconColor: 'text-indigo-500 dark:text-indigo-400',
    },
    {
      label: 'Precipitation',
      value: `${current.precipitationMm.toFixed(1)} mm`,
      subtext: `Today total: ${todayPrecip.toFixed(1)} mm`,
      icon: CloudRain,
      iconColor: 'text-blue-500 dark:text-blue-400',
    },
    {
      label: 'Cloud Cover',
      value: `${current.cloudCover}%`,
      subtext:
        current.cloudCover < 20
          ? 'Mostly clear skies'
          : current.cloudCover < 65
            ? 'Partly overcast'
            : 'Dense cloud cover',
      icon: Cloud,
      iconColor: 'text-slate-500 dark:text-slate-300',
    },
  ];

  return (
    <section aria-label="Detailed weather metrics">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {metrics.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {item.label}
                </span>
                <Icon size={17} className={item.iconColor} aria-hidden="true" />
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                  {item.value}
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${item.badge.badgeClass}`}
                  >
                    {item.badge.label}
                  </span>
                )}
              </div>

              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {item.subtext}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function WeatherMetricsSkeleton() {
  return (
    <div
      aria-label="Loading weather metrics"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="h-3.5 w-20 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 h-7 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2 h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
      ))}
    </div>
  );
}
