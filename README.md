# AtmosWeather — Weather Dashboard

A modern, responsive weather dashboard rebuilt with **React**, **TypeScript**, **Vite**, **Redux Toolkit**, and **Tailwind CSS**, powered by the keyless **Open-Meteo** API.

**Live Site:** [https://anshika-pal-dev.github.io/weather-dashboard/](https://anshika-pal-dev.github.io/weather-dashboard/)

## Features

- **Search with Autocomplete** — Debounced city search with keyboard navigation (`ArrowUp` / `ArrowDown` / `Enter` / `Escape`), quick pin-to-favorites button, loading spinner, and empty/error states.
- **Current Weather & 5-Day Forecast** — Real-time temperature, feels-like, today's high/low, sunrise/sunset, next-24-hour hourly strip, detailed weather metrics (humidity, wind & gusts, UV index, pressure, precipitation, cloud cover), and a 5-day forecast with temperature range bars.
- **Geolocation Support** — One-click "My Location" button using browser GPS and reverse geocoding with friendly permission/error handling.
- **°C / °F Toggle** — Instant unit conversion across current conditions, hourly outlook, 5-day forecast, wind speed (`km/h` / `mph`), and favorite cities, persisted in `localStorage`.
- **Favorite Cities (Redux Toolkit)** — Manage pinned cities in Redux (`favoritesSlice`) with live weather summaries, automatic sync when viewing a favorite, refresh/clear controls, and persistence.
- **Dark Mode** — System-aware light/dark theme toggle persisted across visits.
- **Loading & Error States** — Skeleton placeholders while loading cities and dismissible error banners with retry actions.
- **Responsive Layout** — Mobile-first design adapting seamlessly from mobile to desktop.

## Tech Stack

- React 19 + TypeScript
- Vite 6
- Redux Toolkit & React Redux
- Tailwind CSS v4
- Lucide React Icons
- Vitest & React Testing Library
- Open-Meteo Forecast & Geocoding APIs + BigDataCloud Reverse Geocoding
- GitHub Actions → GitHub Pages

## Local Development

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test
npm run build
```
