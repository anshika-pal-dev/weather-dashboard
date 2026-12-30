import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
  MoonStar,
  Snowflake,
  Sun,
} from 'lucide-react';
import { describeWeatherCode, type WeatherIconKind } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  size?: number;
  className?: string;
  onGradient?: boolean;
}

function getIconClasses(kind: WeatherIconKind, onGradient: boolean): string {
  if (onGradient) {
    switch (kind) {
      case 'clear-day':
        return 'text-amber-300 drop-shadow-[0_2px_10px_rgba(252,211,77,0.45)]';
      case 'clear-night':
        return 'text-indigo-200 drop-shadow-[0_2px_10px_rgba(199,210,254,0.35)]';
      case 'partly-cloudy-day':
        return 'text-amber-200';
      case 'storm':
        return 'text-amber-200';
      default:
        return 'text-sky-100';
    }
  }

  switch (kind) {
    case 'clear-day':
      return 'text-amber-500 dark:text-amber-400';
    case 'clear-night':
      return 'text-indigo-500 dark:text-indigo-300';
    case 'partly-cloudy-day':
      return 'text-amber-500 dark:text-amber-300';
    case 'partly-cloudy-night':
      return 'text-indigo-400 dark:text-indigo-300';
    case 'cloudy':
      return 'text-slate-500 dark:text-slate-300';
    case 'fog':
      return 'text-slate-400 dark:text-slate-400';
    case 'drizzle':
      return 'text-cyan-500 dark:text-cyan-400';
    case 'rain':
      return 'text-blue-500 dark:text-blue-400';
    case 'snow':
      return 'text-sky-400 dark:text-sky-300';
    case 'storm':
      return 'text-violet-500 dark:text-violet-400';
  }
}

export function WeatherIcon({
  code,
  isDay = true,
  size = 24,
  className = '',
  onGradient = false,
}: WeatherIconProps) {
  const { iconKind, label } = describeWeatherCode(code, isDay);
  const colorClasses = getIconClasses(iconKind, onGradient);
  const combinedClassName = `${colorClasses} ${className}`.trim();

  const props = {
    size,
    className: combinedClassName,
    'aria-label': label,
    strokeWidth: 1.9,
  };

  switch (iconKind) {
    case 'clear-day':
      return <Sun {...props} />;
    case 'clear-night':
      return <MoonStar {...props} />;
    case 'partly-cloudy-day':
      return <CloudSun {...props} />;
    case 'partly-cloudy-night':
      return <CloudMoon {...props} />;
    case 'cloudy':
      return <Cloud {...props} />;
    case 'fog':
      return <CloudFog {...props} />;
    case 'drizzle':
      return <CloudDrizzle {...props} />;
    case 'rain':
      return <CloudRain {...props} />;
    case 'snow':
      return <Snowflake {...props} />;
    case 'storm':
      return <CloudLightning {...props} />;
  }
}
