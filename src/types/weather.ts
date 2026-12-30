export type TemperatureUnit = 'C' | 'F';

export interface CityLocation {
  id: string;
  name: string;
  country: string;
  countryCode?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface CurrentWeather {
  temperatureC: number;
  apparentTemperatureC: number;
  humidity: number;
  weatherCode: number;
  isDay: boolean;
  precipitationMm: number;
  cloudCover: number;
  pressureHpa: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  windGustsKmh: number;
  uvIndex: number;
  observedAt: string;
}

export interface HourlyForecastItem {
  time: string;
  temperatureC: number;
  weatherCode: number;
  isDay: boolean;
  precipitationProbability: number;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  apparentMaxC: number;
  apparentMinC: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSumMm: number;
  precipitationProbabilityMax: number;
  windSpeedMaxKmh: number;
}

export interface WeatherBundle {
  location: CityLocation;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  fetchedAt: number;
}

export interface FavoriteCityWeather {
  cityId: string;
  temperatureC: number;
  weatherCode: number;
  isDay: boolean;
  highC: number;
  lowC: number;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error?: string;
  fetchedAt?: number;
}
