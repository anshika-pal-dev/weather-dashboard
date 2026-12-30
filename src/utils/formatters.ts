import type { CityLocation, TemperatureUnit } from '../types/weather';

export function convertTemp(celsius: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return (celsius * 9) / 5 + 32;
  }
  return celsius;
}

export function formatTempValue(celsius: number, unit: TemperatureUnit): number {
  const rounded = Math.round(convertTemp(celsius, unit));
  return rounded === 0 ? 0 : rounded;
}

export function formatTemp(celsius: number, unit: TemperatureUnit): string {
  return `${formatTempValue(celsius, unit)}°${unit}`;
}

export function formatWindSpeed(kmh: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function getCompassDirection(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const normalized = ((degrees % 360) + 360) % 360;
  return directions[Math.round(normalized / 45) % 8];
}

export function getUvCategory(uv: number): { label: string; badgeClass: string } {
  if (uv < 3) {
    return {
      label: 'Low',
      badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    };
  }
  if (uv < 6) {
    return {
      label: 'Moderate',
      badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    };
  }
  if (uv < 8) {
    return {
      label: 'High',
      badgeClass: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
    };
  }
  if (uv < 11) {
    return {
      label: 'Very High',
      badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
    };
  }
  return {
    label: 'Extreme',
    badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
  };
}

/**
 * Formats an ISO local timestamp returned by Open-Meteo (e.g. "2026-12-30T14:00")
 * into a human-friendly clock time like "2:00 PM".
 */
export function formatIsoClockTime(isoLocal: string): string {
  const match = /T(\d{2}):(\d{2})/.exec(isoLocal);
  if (!match) return isoLocal;
  const hour24 = Number(match[1]);
  const minute = match[2];
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minute} ${suffix}`;
}

export function formatHourlyLabel(isoLocal: string, isFirst: boolean): string {
  if (isFirst) return 'Now';
  const match = /T(\d{2}):(\d{2})/.exec(isoLocal);
  if (!match) return isoLocal;
  const hour24 = Number(match[1]);
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12} ${suffix}`;
}

export function formatDayLabel(dateStr: string, index: number): { weekday: string; shortDate: string } {
  const parts = dateStr.split('-').map(Number);
  const dateObj =
    parts.length === 3 ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0)) : new Date(dateStr);

  const shortDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj);

  if (index === 0) {
    return { weekday: 'Today', shortDate };
  }

  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(dateObj);

  return { weekday, shortDate };
}

export function formatCityCurrentClock(timezone?: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: timezone || undefined,
    }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date());
  }
}

export function buildCityId(latitude: number, longitude: number): string {
  return `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
}

export function isSameCity(a: CityLocation, b: CityLocation): boolean {
  if (a.id === b.id) return true;
  const latDiff = Math.abs(a.latitude - b.latitude);
  const lonDiff = Math.abs(a.longitude - b.longitude);
  return latDiff < 0.08 && lonDiff < 0.08;
}

export function formatCitySubtitle(city: CityLocation): string {
  return [city.admin1, city.country].filter(Boolean).join(', ');
}
