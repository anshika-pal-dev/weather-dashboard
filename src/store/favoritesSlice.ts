import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { fetchWeatherForLocation } from '../services/weatherApi';
import type { CityLocation, FavoriteCityWeather } from '../types/weather';
import { isSameCity } from '../utils/formatters';
import { loadFavorites, saveFavorites } from '../utils/storage';
import { loadCityWeather } from './weatherSlice';

export interface FavoritesState {
  cities: CityLocation[];
  summaries: Record<string, FavoriteCityWeather>;
}

const initialState: FavoritesState = {
  cities: loadFavorites(),
  summaries: {},
};

export const fetchFavoriteSummary = createAsyncThunk<
  FavoriteCityWeather,
  CityLocation,
  { rejectValue: string }
>('favorites/fetchSummary', async (city, { rejectWithValue, signal }) => {
  try {
    const bundle = await fetchWeatherForLocation(city, signal);
    return {
      cityId: city.id,
      temperatureC: bundle.current.temperatureC,
      weatherCode: bundle.current.weatherCode,
      isDay: bundle.current.isDay,
      highC: bundle.daily[0]?.tempMaxC ?? bundle.current.temperatureC,
      lowC: bundle.daily[0]?.tempMinC ?? bundle.current.temperatureC,
      status: 'succeeded',
      fetchedAt: bundle.fetchedAt,
    };
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Unable to refresh favorite city weather.',
    );
  }
});

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    addFavorite(state, action: PayloadAction<CityLocation>) {
      const exists = state.cities.some((c) => isSameCity(c, action.payload));
      if (!exists) {
        state.cities.unshift(action.payload);
        saveFavorites(state.cities);
      }
    },
    removeFavorite(state, action: PayloadAction<string>) {
      state.cities = state.cities.filter((c) => c.id !== action.payload);
      delete state.summaries[action.payload];
      saveFavorites(state.cities);
    },
    toggleFavorite(state, action: PayloadAction<CityLocation>) {
      const existing = state.cities.find((c) => isSameCity(c, action.payload));
      if (existing) {
        state.cities = state.cities.filter((c) => c.id !== existing.id);
        delete state.summaries[existing.id];
      } else {
        state.cities.unshift(action.payload);
      }
      saveFavorites(state.cities);
    },
    clearFavorites(state) {
      state.cities = [];
      state.summaries = {};
      saveFavorites([]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavoriteSummary.pending, (state, action) => {
        const cityId = action.meta.arg.id;
        const previous = state.summaries[cityId];
        state.summaries[cityId] = {
          cityId,
          temperatureC: previous?.temperatureC ?? 0,
          weatherCode: previous?.weatherCode ?? 0,
          isDay: previous?.isDay ?? true,
          highC: previous?.highC ?? 0,
          lowC: previous?.lowC ?? 0,
          status: 'loading',
          fetchedAt: previous?.fetchedAt,
        };
      })
      .addCase(fetchFavoriteSummary.fulfilled, (state, action) => {
        state.summaries[action.payload.cityId] = action.payload;
      })
      .addCase(fetchFavoriteSummary.rejected, (state, action) => {
        const cityId = action.meta.arg.id;
        const previous = state.summaries[cityId];
        state.summaries[cityId] = {
          cityId,
          temperatureC: previous?.temperatureC ?? 0,
          weatherCode: previous?.weatherCode ?? 0,
          isDay: previous?.isDay ?? true,
          highC: previous?.highC ?? 0,
          lowC: previous?.lowC ?? 0,
          status: 'failed',
          error: action.payload || 'Refresh failed',
          fetchedAt: previous?.fetchedAt,
        };
      })
      // Keep matching favorite summary synchronized whenever main city loads
      .addCase(loadCityWeather.fulfilled, (state, action) => {
        const bundle = action.payload;
        const matchingFav = state.cities.find((c) => isSameCity(c, bundle.location));
        if (matchingFav) {
          state.summaries[matchingFav.id] = {
            cityId: matchingFav.id,
            temperatureC: bundle.current.temperatureC,
            weatherCode: bundle.current.weatherCode,
            isDay: bundle.current.isDay,
            highC: bundle.daily[0]?.tempMaxC ?? bundle.current.temperatureC,
            lowC: bundle.daily[0]?.tempMinC ?? bundle.current.temperatureC,
            status: 'succeeded',
            fetchedAt: bundle.fetchedAt,
          };
        }
      });
  },
});

export const { addFavorite, removeFavorite, toggleFavorite, clearFavorites } =
  favoritesSlice.actions;

export default favoritesSlice.reducer;
