import type {
  CityLocation,
  DailyForecastItem,
  HourlyForecastItem,
  WeatherBundle,
} from '../types/weather';
import { buildCityId } from '../utils/formatters';

const GEOCODING_URL =
  import.meta.env.VITE_GEOCODING_API_URL ||
  'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL =
  import.meta.env.VITE_FORECAST_API_URL ||
  'https://api.open-meteo.com/v1/forecast';
const REVERSE_GEOCODE_URL =
  import.meta.env.VITE_REVERSE_GEOCODE_URL ||
  'https://api.bigdatacloud.net/data/reverse-geocode-client';

interface OpenMeteoGeoItem {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

interface OpenMeteoGeoResponse {
  results?: OpenMeteoGeoItem[];
}

interface OpenMeteoForecastResponse {
  timezone?: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    surface_pressure: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: (number | null)[];
    is_day: number[];
    uv_index: (number | null)[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max: number[];
    apparent_temperature_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: (number | null)[];
    precipitation_sum: (number | null)[];
    precipitation_probability_max: (number | null)[];
    wind_speed_10m_max: number[];
  };
}

interface BigDataCloudReverseResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: '6',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`City search failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as OpenMeteoGeoResponse;
  if (!data.results || data.results.length === 0) {
    return [];
  }

  return data.results.map((item) => ({
    id: buildCityId(item.latitude, item.longitude),
    name: item.name,
    country: item.country || item.country_code || 'Unknown',
    countryCode: item.country_code,
    admin1: item.admin1,
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
  }));
}

export async function reverseGeocodeCoordinates(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<CityLocation> {
  const fallback: CityLocation = {
    id: buildCityId(latitude, longitude),
    name: 'My Location',
    country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    latitude,
    longitude,
  };

  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: 'en',
    });
    const response = await fetch(`${REVERSE_GEOCODE_URL}?${params.toString()}`, { signal });
    if (!response.ok) {
      return fallback;
    }

    const data = (await response.json()) as BigDataCloudReverseResponse;
    const cityName = data.city || data.locality || data.principalSubdivision;
    if (!cityName) {
      return fallback;
    }

    return {
      id: buildCityId(latitude, longitude),
      name: cityName,
      admin1: data.principalSubdivision && data.principalSubdivision !== cityName
        ? data.principalSubdivision
        : undefined,
      country: data.countryName || data.countryCode || 'Local Area',
      countryCode: data.countryCode,
      latitude,
      longitude,
    };
  } catch {
    return fallback;
  }
}

export async function fetchWeatherForLocation(
  location: CityLocation,
  signal?: AbortSignal,
): Promise<WeatherBundle> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: ['temperature_2m', 'weather_code', 'precipitation_probability', 'is_day', 'uv_index'].join(
      ',',
    ),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '6',
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Unable to fetch forecast for ${location.name} (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as OpenMeteoForecastResponse;

  // Match the current hour prefix ("YYYY-MM-DDTHH") in hourly arrays for current UV and next 24h slice
  const currentHourPrefix = data.current.time.slice(0, 13);
  const matchedHourIdx = data.hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
  const startIdx = matchedHourIdx >= 0 ? matchedHourIdx : 0;

  const currentUv = data.hourly.uv_index[startIdx] ?? data.daily.uv_index_max[0] ?? 0;

  const hourly: HourlyForecastItem[] = data.hourly.time
    .slice(startIdx, startIdx + 24)
    .map((time, offset) => {
      const idx = startIdx + offset;
      return {
        time,
        temperatureC: data.hourly.temperature_2m[idx],
        weatherCode: data.hourly.weather_code[idx],
        isDay: data.hourly.is_day[idx] === 1,
        precipitationProbability: data.hourly.precipitation_probability[idx] ?? 0,
      };
    });

  const daily: DailyForecastItem[] = data.daily.time.slice(0, 5).map((date, idx) => ({
    date,
    weatherCode: data.daily.weather_code[idx],
    tempMaxC: data.daily.temperature_2m_max[idx],
    tempMinC: data.daily.temperature_2m_min[idx],
    apparentMaxC: data.daily.apparent_temperature_max[idx],
    apparentMinC: data.daily.apparent_temperature_min[idx],
    sunrise: data.daily.sunrise[idx],
    sunset: data.daily.sunset[idx],
    uvIndexMax: data.daily.uv_index_max[idx] ?? 0,
    precipitationSumMm: data.daily.precipitation_sum[idx] ?? 0,
    precipitationProbabilityMax: data.daily.precipitation_probability_max[idx] ?? 0,
    windSpeedMaxKmh: data.daily.wind_speed_10m_max[idx] ?? 0,
  }));

  return {
    location: {
      ...location,
      timezone: data.timezone || location.timezone,
    },
    current: {
      temperatureC: data.current.temperature_2m,
      apparentTemperatureC: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      weatherCode: data.current.weather_code,
      isDay: data.current.is_day === 1,
      precipitationMm: data.current.precipitation,
      cloudCover: data.current.cloud_cover,
      pressureHpa: data.current.surface_pressure,
      windSpeedKmh: data.current.wind_speed_10m,
      windDirectionDeg: data.current.wind_direction_10m,
      windGustsKmh: data.current.wind_gusts_10m,
      uvIndex: currentUv,
      observedAt: data.current.time,
    },
    hourly,
    daily,
    fetchedAt: Date.now(),
  };
}
