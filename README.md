# AtmosWeather — Weather Dashboard

[![Deploy Weather Dashboard to GitHub Pages](https://github.com/anshika-pal-dev/weather-dashboard/actions/workflows/deploy.yml/badge.svg)](https://github.com/anshika-pal-dev/weather-dashboard/actions/workflows/deploy.yml)

A modern, responsive weather dashboard rebuilt with **React**, **TypeScript**, **Vite**, **Redux Toolkit**, and **Tailwind CSS**, powered by the keyless **Open-Meteo** API.

**Live Demo:** [https://anshika-pal-dev.github.io/weather-dashboard/](https://anshika-pal-dev.github.io/weather-dashboard/)

## Screenshots

### Desktop (Light Mode & Dark Mode)

| Light Mode | Dark Mode |
| :---: | :---: |
| ![AtmosWeather Desktop Light Mode](./docs/screenshots/desktop-light.png) | ![AtmosWeather Desktop Dark Mode](./docs/screenshots/desktop-dark.png) |

### City Autocomplete & Mobile Responsive View

| Search with Autocomplete | Mobile Responsive View |
| :---: | :---: |
| ![City Search Autocomplete](./docs/screenshots/search-autocomplete.png) | ![Mobile Responsive Layout](./docs/screenshots/mobile-dark.png) |

## Features

- **Search with Autocomplete** — Debounced city search (`280ms`) with `AbortController` request cancellation, keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`), loading/empty/error states, and quick pin-to-favorites right from the dropdown.
- **Current Weather & 5-Day Forecast** — Real-time temperature, feels-like, today's high/low, sunrise/sunset, next-24-hour hourly outlook, detailed weather metrics (humidity, wind & gusts with compass bearing, UV index badge, pressure, precipitation, cloud cover), and a 5-day forecast with proportional temperature range bars.
- **Geolocation Button** — One-click **My Location** button using browser GPS and reverse geocoding with friendly permission, timeout, and error handling.
- **°C / °F Toggle** — Instant unit conversion across current conditions, hourly forecast, 5-day forecast, wind speed (`km/h` / `mph`), and favorite cities, persisted in `localStorage`.
- **Favorite Cities (Redux Toolkit)** — Manage pinned cities in Redux (`favoritesSlice`) with live weather summaries, automatic sync when viewing a favorite, refresh/clear controls, and `localStorage` persistence.
- **Dark Mode** — System-aware light/dark theme toggle synced with Redux and pre-hydrated on load to prevent flash of unstyled content.
- **Loading & Error States** — Skeleton placeholders while switching cities and dismissible error banners with retry actions.
- **Responsive Layout & Automated Deployment** — Mobile-first layout tested across desktop and mobile viewports, automatically tested, built, and deployed via GitHub Actions to GitHub Pages.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`), React Redux
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Testing:** Vitest, React Testing Library, JSDOM
- **Weather & Geocoding APIs:** Open-Meteo Forecast API, Open-Meteo Geocoding API, BigDataCloud Reverse Geocoding API
- **CI/CD & Hosting:** GitHub Actions, GitHub Pages

## Setup Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/anshika-pal-dev/weather-dashboard.git
   cd weather-dashboard
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment variables (optional)**

   No API key is required to run AtmosWeather. If you want to override the default Open-Meteo or reverse geocoding endpoints, copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Run tests & production build**

   ```bash
   npm test
   npm run build
   ```

## Project Structure

```text
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD pipeline (test, build, deploy)
├── .env.example                   # Optional API endpoint configuration template
├── docs/screenshots/              # README UI screenshots (light, dark, autocomplete, mobile)
├── src/
│   ├── components/                # Header, SearchBar, CurrentWeatherCard, forecasts, favorites
│   ├── services/weatherApi.ts     # Open-Meteo & BigDataCloud API clients
│   ├── store/                     # Redux store, weatherSlice, favoritesSlice, integration tests
│   ├── types/weather.ts           # Shared TypeScript interfaces
│   └── utils/                     # Temperature/unit formatters, WMO mapping, storage helpers
```
