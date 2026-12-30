export type WeatherIconKind =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy-day'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm';

export interface WeatherDescriptor {
  label: string;
  iconKind: WeatherIconKind;
  accentGradient: string;
}

const WMO_WEATHER_MAP: Record<
  number,
  { label: string; dayIcon: WeatherIconKind; nightIcon: WeatherIconKind; accentGradient: string }
> = {
  0: {
    label: 'Clear sky',
    dayIcon: 'clear-day',
    nightIcon: 'clear-night',
    accentGradient: 'from-sky-500 via-blue-600 to-indigo-700',
  },
  1: {
    label: 'Mainly clear',
    dayIcon: 'partly-cloudy-day',
    nightIcon: 'partly-cloudy-night',
    accentGradient: 'from-sky-500 via-blue-600 to-indigo-700',
  },
  2: {
    label: 'Partly cloudy',
    dayIcon: 'partly-cloudy-day',
    nightIcon: 'partly-cloudy-night',
    accentGradient: 'from-sky-600 via-slate-600 to-indigo-800',
  },
  3: {
    label: 'Overcast',
    dayIcon: 'cloudy',
    nightIcon: 'cloudy',
    accentGradient: 'from-slate-600 via-slate-700 to-slate-900',
  },
  45: {
    label: 'Foggy',
    dayIcon: 'fog',
    nightIcon: 'fog',
    accentGradient: 'from-slate-500 via-slate-600 to-slate-800',
  },
  48: {
    label: 'Rime fog',
    dayIcon: 'fog',
    nightIcon: 'fog',
    accentGradient: 'from-slate-500 via-slate-600 to-slate-800',
  },
  51: {
    label: 'Light drizzle',
    dayIcon: 'drizzle',
    nightIcon: 'drizzle',
    accentGradient: 'from-cyan-700 via-slate-700 to-slate-900',
  },
  53: {
    label: 'Moderate drizzle',
    dayIcon: 'drizzle',
    nightIcon: 'drizzle',
    accentGradient: 'from-cyan-700 via-slate-700 to-slate-900',
  },
  55: {
    label: 'Dense drizzle',
    dayIcon: 'drizzle',
    nightIcon: 'drizzle',
    accentGradient: 'from-cyan-800 via-slate-800 to-slate-900',
  },
  56: {
    label: 'Freezing drizzle',
    dayIcon: 'drizzle',
    nightIcon: 'drizzle',
    accentGradient: 'from-cyan-800 via-blue-900 to-slate-900',
  },
  57: {
    label: 'Heavy freezing drizzle',
    dayIcon: 'drizzle',
    nightIcon: 'drizzle',
    accentGradient: 'from-cyan-800 via-blue-900 to-slate-900',
  },
  61: {
    label: 'Light rain',
    dayIcon: 'rain',
    nightIcon: 'rain',
    accentGradient: 'from-blue-700 via-slate-800 to-slate-950',
  },
  63: {
    label: 'Moderate rain',
    dayIcon: 'rain',
    nightIcon: 'rain',
    accentGradient: 'from-blue-800 via-indigo-900 to-slate-950',
  },
  65: {
    label: 'Heavy rain',
    dayIcon: 'rain',
    nightIcon: 'rain',
    accentGradient: 'from-indigo-800 via-slate-900 to-slate-950',
  },
  66: {
    label: 'Freezing rain',
    dayIcon: 'rain',
    nightIcon: 'rain',
    accentGradient: 'from-cyan-800 via-blue-900 to-slate-950',
  },
  67: {
    label: 'Heavy freezing rain',
    dayIcon: 'rain',
    nightIcon: 'rain',
    accentGradient: 'from-cyan-800 via-blue-950 to-slate-950',
  },
  71: {
    label: 'Light snow',
    dayIcon: 'snow',
    nightIcon: 'snow',
    accentGradient: 'from-sky-700 via-indigo-800 to-slate-900',
  },
  73: {
    label: 'Moderate snow',
    dayIcon: 'snow',
    nightIcon: 'snow',
    accentGradient: 'from-sky-800 via-indigo-900 to-slate-950',
  },
  75: {
    label: 'Heavy snow',
    dayIcon: 'snow',
    nightIcon: 'snow',
    accentGradient: 'from-blue-800 via-indigo-950 to-slate-950',
  },
  77: {
    label: 'Snow grains',
    dayIcon: 'snow',
    nightIcon: 'snow',
    accentGradient: 'from-sky-800 via-slate-800 to-slate-950',
  },
  80: {
    label: 'Rain showers',
    dayIcon: 'rain',
    nightIcon: 'rain',
    accentGradient: 'from-blue-700 via-slate-800 to-slate-950',
  },
  81: {
    label: 'Moderate showers',
    dayIcon: 'rain',
    nightIcon: 'rain',
    accentGradient: 'from-blue-800 via-indigo-900 to-slate-950',
  },
  82: {
    label: 'Violent showers',
    dayIcon: 'storm',
    nightIcon: 'storm',
    accentGradient: 'from-indigo-900 via-slate-900 to-slate-950',
  },
  85: {
    label: 'Snow showers',
    dayIcon: 'snow',
    nightIcon: 'snow',
    accentGradient: 'from-sky-700 via-indigo-900 to-slate-950',
  },
  86: {
    label: 'Heavy snow showers',
    dayIcon: 'snow',
    nightIcon: 'snow',
    accentGradient: 'from-blue-800 via-indigo-950 to-slate-950',
  },
  95: {
    label: 'Thunderstorm',
    dayIcon: 'storm',
    nightIcon: 'storm',
    accentGradient: 'from-violet-900 via-slate-900 to-slate-950',
  },
  96: {
    label: 'Thunderstorm with hail',
    dayIcon: 'storm',
    nightIcon: 'storm',
    accentGradient: 'from-purple-900 via-slate-900 to-slate-950',
  },
  99: {
    label: 'Severe thunderstorm',
    dayIcon: 'storm',
    nightIcon: 'storm',
    accentGradient: 'from-purple-950 via-slate-900 to-slate-950',
  },
};

const NIGHT_GRADIENT = 'from-slate-800 via-indigo-950 to-slate-950';

export function describeWeatherCode(code: number, isDay = true): WeatherDescriptor {
  const entry = WMO_WEATHER_MAP[code];
  if (!entry) {
    return {
      label: 'Variable weather',
      iconKind: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
      accentGradient: isDay ? 'from-sky-600 via-blue-700 to-indigo-900' : NIGHT_GRADIENT,
    };
  }

  return {
    label: entry.label,
    iconKind: isDay ? entry.dayIcon : entry.nightIcon,
    accentGradient: isDay ? entry.accentGradient : NIGHT_GRADIENT,
  };
}
