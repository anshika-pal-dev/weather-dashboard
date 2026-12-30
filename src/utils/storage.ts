import type { CityLocation, TemperatureUnit } from '../types/weather';

const STORAGE_KEYS = {
  FAVORITES: 'weather-dashboard:favorites',
  UNIT: 'weather-dashboard:unit',
  DARK_MODE: 'weather-dashboard:dark-mode',
  LAST_CITY: 'weather-dashboard:last-city',
} as const;

export const DEFAULT_CITY: CityLocation = {
  id: '28.65,77.23',
  name: 'New Delhi',
  admin1: 'Delhi',
  country: 'India',
  countryCode: 'IN',
  latitude: 28.65195,
  longitude: 77.23149,
  timezone: 'Asia/Kolkata',
};

export const STARTER_FAVORITES: CityLocation[] = [
  DEFAULT_CITY,
  {
    id: '51.51,-0.13',
    name: 'London',
    admin1: 'England',
    country: 'United Kingdom',
    countryCode: 'GB',
    latitude: 51.50853,
    longitude: -0.12574,
    timezone: 'Europe/London',
  },
  {
    id: '35.69,139.69',
    name: 'Tokyo',
    admin1: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    latitude: 35.6895,
    longitude: 139.69171,
    timezone: 'Asia/Tokyo',
  },
];

export function loadFavorites(): CityLocation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    if (raw === null) {
      return STARTER_FAVORITES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return STARTER_FAVORITES;
    }
    return parsed.filter(
      (item): item is CityLocation =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.latitude === 'number' &&
        typeof item.longitude === 'number',
    );
  } catch {
    return STARTER_FAVORITES;
  }
}

export function saveFavorites(favorites: CityLocation[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  } catch {
    // Ignore storage quota or private browsing write failures
  }
}

export function loadUnit(): TemperatureUnit {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.UNIT);
    return raw === 'F' ? 'F' : 'C';
  } catch {
    return 'C';
  }
}

export function saveUnit(unit: TemperatureUnit): void {
  try {
    localStorage.setItem(STORAGE_KEYS.UNIT, unit);
  } catch {
    // Ignore storage errors
  }
}

export function loadDarkMode(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DARK_MODE);
    if (raw !== null) {
      return raw === 'true';
    }
    return (
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
    );
  } catch {
    return false;
  }
}

export function saveDarkMode(isDark: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, String(isDark));
  } catch {
    // Ignore storage errors
  }
}

export function loadLastCity(): CityLocation {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LAST_CITY);
    if (!raw) return DEFAULT_CITY;
    const parsed = JSON.parse(raw) as CityLocation;
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      typeof parsed.name === 'string' &&
      typeof parsed.latitude === 'number' &&
      typeof parsed.longitude === 'number'
    ) {
      return parsed;
    }
    return DEFAULT_CITY;
  } catch {
    return DEFAULT_CITY;
  }
}

export function saveLastCity(city: CityLocation): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_CITY, JSON.stringify(city));
  } catch {
    // Ignore storage errors
  }
}
