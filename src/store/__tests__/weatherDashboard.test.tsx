import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { createAppStore } from '../index';
import {
  addFavorite,
  clearFavorites,
  removeFavorite,
  toggleFavorite,
} from '../favoritesSlice';
import { setDarkMode, toggleDarkMode, toggleUnit } from '../weatherSlice';
import type { CityLocation } from '../../types/weather';

function buildForecastPayload(tempC: number, timezone = 'Asia/Kolkata') {
  const days = [
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
    '2027-01-03',
    '2027-01-04',
  ];

  const hourlyTimes = Array.from({ length: 24 }, (_, h) => {
    const hourStr = String(h).padStart(2, '0');
    return `2026-12-30T${hourStr}:00`;
  });

  return {
    timezone,
    current: {
      time: '2026-12-30T14:00',
      temperature_2m: tempC,
      relative_humidity_2m: 55,
      apparent_temperature: tempC + 1,
      is_day: 1,
      precipitation: 0,
      weather_code: 1,
      cloud_cover: 20,
      surface_pressure: 1014,
      wind_speed_10m: 12,
      wind_direction_10m: 180,
      wind_gusts_10m: 22,
    },
    hourly: {
      time: hourlyTimes,
      temperature_2m: hourlyTimes.map((_, idx) => tempC - 2 + (idx % 5)),
      weather_code: hourlyTimes.map(() => 1),
      precipitation_probability: hourlyTimes.map(() => 10),
      is_day: hourlyTimes.map((_, idx) => (idx >= 6 && idx <= 18 ? 1 : 0)),
      uv_index: hourlyTimes.map(() => 4.5),
    },
    daily: {
      time: days,
      weather_code: [1, 2, 61, 0, 3, 0],
      temperature_2m_max: days.map((_, i) => tempC + 3 + i),
      temperature_2m_min: days.map((_, i) => tempC - 5 + i),
      apparent_temperature_max: days.map((_, i) => tempC + 4 + i),
      apparent_temperature_min: days.map((_, i) => tempC - 6 + i),
      sunrise: days.map((d) => `${d}T06:55`),
      sunset: days.map((d) => `${d}T17:35`),
      uv_index_max: [5, 4, 3, 6, 4, 5],
      precipitation_sum: [0, 0.2, 4.5, 0, 0, 0],
      precipitation_probability_max: [5, 20, 80, 10, 15, 5],
      wind_speed_10m_max: [14, 18, 22, 12, 15, 11],
    },
  };
}

function mockFetchImplementation() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);

    if (url.includes('geocoding-api.open-meteo.com')) {
      return new Response(
        JSON.stringify({
          results: [
            {
              id: 2988507,
              name: 'Paris',
              latitude: 48.85341,
              longitude: 2.3488,
              country: 'France',
              country_code: 'FR',
              admin1: 'Île-de-France',
              timezone: 'Europe/Paris',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.includes('bigdatacloud.net')) {
      return new Response(
        JSON.stringify({
          city: 'Seattle',
          principalSubdivision: 'Washington',
          countryName: 'United States',
          countryCode: 'US',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.includes('latitude=48.85341')) {
      return new Response(JSON.stringify(buildForecastPayload(10, 'Europe/Paris')), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.includes('latitude=47.6062')) {
      return new Response(
        JSON.stringify(buildForecastPayload(8, 'America/Los_Angeles')),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    return new Response(JSON.stringify(buildForecastPayload(20, 'Asia/Kolkata')), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

describe('Redux store slices', () => {
  it('adds, toggles, deduplicates, and removes favorite cities with persistence', () => {
    const store = createAppStore();
    store.dispatch(clearFavorites());
    expect(store.getState().favorites.cities).toEqual([]);

    const mumbai: CityLocation = {
      id: '19.07,72.88',
      name: 'Mumbai',
      country: 'India',
      latitude: 19.076,
      longitude: 72.877,
    };

    store.dispatch(addFavorite(mumbai));
    store.dispatch(addFavorite({ ...mumbai, id: 'dup', latitude: 19.08, longitude: 72.88 }));
    expect(store.getState().favorites.cities).toHaveLength(1);

    store.dispatch(toggleFavorite(mumbai));
    expect(store.getState().favorites.cities).toHaveLength(0);

    store.dispatch(addFavorite(mumbai));
    store.dispatch(removeFavorite(mumbai.id));
    expect(store.getState().favorites.cities).toHaveLength(0);
    expect(localStorage.getItem('weather-dashboard:favorites')).toBe('[]');
  });

  it('toggles temperature unit and dark mode preferences', () => {
    const store = createAppStore();
    expect(store.getState().weather.unit).toBe('C');
    store.dispatch(toggleUnit());
    expect(store.getState().weather.unit).toBe('F');
    expect(localStorage.getItem('weather-dashboard:unit')).toBe('F');

    store.dispatch(setDarkMode(false));
    store.dispatch(toggleDarkMode());
    expect(store.getState().weather.darkMode).toBe(true);
    expect(localStorage.getItem('weather-dashboard:dark-mode')).toBe('true');
  });
});

describe('Weather Dashboard UI integration', () => {
  it('renders current weather, 5-day forecast, unit toggle, and dark mode', async () => {
    vi.stubGlobal('fetch', mockFetchImplementation());
    const user = userEvent.setup();
    const store = createAppStore();

    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    expect(await screen.findByText('5-Day Forecast')).toBeInTheDocument();
    expect(screen.getByText('Next 24 Hours')).toBeInTheDocument();
    expect(screen.getAllByText('Mainly clear').length).toBeGreaterThan(0);
    expect(screen.getAllByText('New Delhi').length).toBeGreaterThan(0);

    // Toggle Celsius -> Fahrenheit (20°C -> 68°F)
    const fButtons = screen.getAllByRole('button', { name: '°F' });
    await user.click(fButtons[0]);
    expect(store.getState().weather.unit).toBe('F');
    expect(screen.getAllByText('68°F').length).toBeGreaterThan(0);

    // Toggle Dark Mode
    const darkButtons = screen.getAllByRole('button', { name: /switch to dark mode/i });
    await user.click(darkButtons[0]);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('searches cities with autocomplete, selects a city, and pins favorites in Redux', async () => {
    vi.stubGlobal('fetch', mockFetchImplementation());
    const user = userEvent.setup();
    const store = createAppStore();

    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    await screen.findByText('5-Day Forecast');

    const searchInput = screen.getByRole('combobox', { name: /search city/i });
    await user.type(searchInput, 'Par');

    const parisOption = await screen.findByRole('option', { name: /paris/i });
    await user.click(parisOption);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Paris' })).toBeInTheDocument();
    });

    // Save Paris to Redux favorites
    const saveButton = screen.getByRole('button', {
      name: /save paris to favorite cities/i,
    });
    await user.click(saveButton);
    expect(store.getState().favorites.cities.some((c) => c.name === 'Paris')).toBe(true);
  });

  it('supports geolocation lookup and shows error + retry when forecast fetch fails', async () => {
    const fetchMock = mockFetchImplementation();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    const store = createAppStore();

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((success: PositionCallback) => {
          success({
            coords: {
              latitude: 47.6062,
              longitude: -122.3321,
              accuracy: 10,
              altitude: null,
              altitudeAccuracy: null,
              heading: null,
              speed: null,
              toJSON: () => ({}),
            },
            timestamp: Date.now(),
            toJSON: () => ({}),
          } as GeolocationPosition);
        }),
      },
    });

    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    await screen.findByText('5-Day Forecast');

    const geoButton = screen.getByRole('button', { name: /use my current location/i });
    await user.click(geoButton);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Seattle' })).toBeInTheDocument();
    });

    // Simulate network failure on refresh and verify error banner + retry recovery
    fetchMock.mockRejectedValueOnce(new Error('Network offline'));
    const refreshButton = screen.getByRole('button', { name: /refresh weather/i });
    await user.click(refreshButton);

    expect(await screen.findByRole('alert')).toHaveTextContent('Network offline');

    const retryButton = screen.getByRole('button', { name: /^retry$/i });
    await user.click(retryButton);

    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });
});
