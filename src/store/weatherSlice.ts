import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  fetchWeatherForLocation,
  reverseGeocodeCoordinates,
} from '../services/weatherApi';
import type {
  CityLocation,
  TemperatureUnit,
  WeatherBundle,
} from '../types/weather';
import {
  loadDarkMode,
  loadLastCity,
  loadUnit,
  saveDarkMode,
  saveLastCity,
  saveUnit,
} from '../utils/storage';

export interface WeatherState {
  selectedLocation: CityLocation;
  bundle: WeatherBundle | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  geoStatus: 'idle' | 'locating' | 'failed';
  geoError: string | null;
  unit: TemperatureUnit;
  darkMode: boolean;
}

const initialState: WeatherState = {
  selectedLocation: loadLastCity(),
  bundle: null,
  status: 'idle',
  error: null,
  geoStatus: 'idle',
  geoError: null,
  unit: loadUnit(),
  darkMode: loadDarkMode(),
};

export const loadCityWeather = createAsyncThunk<
  WeatherBundle,
  CityLocation,
  { rejectValue: string }
>('weather/loadCityWeather', async (location, { rejectWithValue, signal }) => {
  try {
    saveLastCity(location);
    const bundle = await fetchWeatherForLocation(location, signal);
    saveLastCity(bundle.location);
    return bundle;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return rejectWithValue('Request cancelled.');
    }
    return rejectWithValue(
      err instanceof Error ? err.message : 'Failed to load weather data.',
    );
  }
});

function getCurrentPositionAsync(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000,
    });
  });
}

function mapGeolocationError(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = (err as { code: number }).code;
    if (code === 1) {
      return 'Location access was denied. Enable location permission in your browser settings or search for a city manually.';
    }
    if (code === 2) {
      return 'Your current position could not be determined. Please check your network or GPS and try again.';
    }
    if (code === 3) {
      return 'Location request timed out. Please try again or search for a city.';
    }
  }
  return err instanceof Error ? err.message : 'Unable to retrieve your current location.';
}

export const detectAndLoadCurrentLocation = createAsyncThunk<
  CityLocation,
  void,
  { rejectValue: string }
>('weather/detectAndLoadCurrentLocation', async (_, { dispatch, rejectWithValue }) => {
  try {
    const position = await getCurrentPositionAsync();
    const { latitude, longitude } = position.coords;
    const location = await reverseGeocodeCoordinates(latitude, longitude);
    await dispatch(loadCityWeather(location)).unwrap();
    return location;
  } catch (err) {
    return rejectWithValue(mapGeolocationError(err));
  }
});

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    setUnit(state, action: PayloadAction<TemperatureUnit>) {
      state.unit = action.payload;
      saveUnit(action.payload);
    },
    toggleUnit(state) {
      state.unit = state.unit === 'C' ? 'F' : 'C';
      saveUnit(state.unit);
    },
    setDarkMode(state, action: PayloadAction<boolean>) {
      state.darkMode = action.payload;
      saveDarkMode(action.payload);
    },
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      saveDarkMode(state.darkMode);
    },
    clearGeoError(state) {
      state.geoError = null;
      if (state.geoStatus === 'failed') {
        state.geoStatus = 'idle';
      }
    },
    clearWeatherError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCityWeather.pending, (state, action) => {
        state.selectedLocation = action.meta.arg;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadCityWeather.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.bundle = action.payload;
        state.selectedLocation = action.payload.location;
        state.error = null;
      })
      .addCase(loadCityWeather.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Unable to load weather forecast.';
      })
      .addCase(detectAndLoadCurrentLocation.pending, (state) => {
        state.geoStatus = 'locating';
        state.geoError = null;
      })
      .addCase(detectAndLoadCurrentLocation.fulfilled, (state) => {
        state.geoStatus = 'idle';
        state.geoError = null;
      })
      .addCase(detectAndLoadCurrentLocation.rejected, (state, action) => {
        state.geoStatus = 'failed';
        state.geoError = action.payload || 'Unable to detect your location.';
      });
  },
});

export const {
  setUnit,
  toggleUnit,
  setDarkMode,
  toggleDarkMode,
  clearGeoError,
  clearWeatherError,
} = weatherSlice.actions;

export default weatherSlice.reducer;
