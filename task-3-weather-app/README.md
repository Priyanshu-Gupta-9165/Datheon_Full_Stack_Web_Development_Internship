# Atmosphere — Real-Time Weather Forecast & Climate Telemetry (Task 3)

Task 3 (Advanced Features) deliverable for the **DATHEON Full-Stack Web Development Internship** (**ID:** `DT-2026-DLU7N`), built by **Priyanshu (Anshu) Gupta**.

## Live Links

- **Live Production URL:** <https://priyanshu-gupta-9165.github.io/Datheon_Full_Stack_Web_Development_Internship/task-3-weather-app/>
- **Source Repository:** <https://github.com/Priyanshu-Gupta-9165/Datheon_Full_Stack_Web_Development_Internship/tree/main/task-3-weather-app>

## Tech Stack

- **Markup:** Semantic HTML5 (`header`, `main`, `section`, `article`, `footer`, live ARIA status/alert regions)
- **Styling:** Modular CSS3 (`tokens.css`, `base.css`, `layout.css`, `components.css`) with mobile-first Flexbox/Grid layouts and `[data-theme="dark" | "light"]` support
- **Scripting:** Vanilla JavaScript (ES6+ Modules with `async/await`, `Fetch API`, `AbortController`, and Geolocation API)
- **API Integration:** Open-Meteo Geocoding & Forecast REST APIs

## Key Features & Error Resilience

- **Asynchronous Telemetry Fetching:** Queries live city coordinates (`geocoding-api.open-meteo.com`) and atmospheric forecasts (`api.open-meteo.com`) using `async/await` and `AbortController` timeouts, cancelling stale in-flight requests automatically.
- **Geolocation Support:** One-click `"Use My Location"` retrieves browser coordinates via `navigator.geolocation` and loads localized climate telemetry.
- **Resilient Error Handling:** Typed `WeatherApiError` handling catches and displays actionable banners for empty inputs, unknown cities (`404`), rate limits (`429`), upstream server faults (`5xx`), request timeouts, network outages, and denied geolocation permissions.
- **Real-Time Dynamic UI:** Renders current conditions, SVG weather icons, 6 climate metrics (humidity, wind speed/direction, pressure, cloud cover, precipitation, peak UV index), a 12-hour hourly strip, and a 7-day forecast, with instant `°C` / `°F` (`km/h` / `mph`) toggling persisted in `localStorage`.

## API Setup & Security Notes

This application uses **Open-Meteo's keyless public REST endpoints** (`geocoding-api.open-meteo.com` and `api.open-meteo.com`), so no private API key is required or exposed in client-side source code. If adapting to a key-protected provider such as OpenWeatherMap, proxy requests through a backend or serverless function and store secrets in environment variables rather than committing keys to Git.

## Directory Structure

```text
task-3-weather-app/
├── assets/
│   └── favicon.svg      # Atmosphere SVG icon
├── css/
│   ├── tokens.css       # Design tokens & dark/light theme variables
│   ├── base.css         # Reset, typography & accessibility helpers
│   ├── layout.css       # Mobile-first Grid/Flexbox layouts & breakpoints
│   └── components.css   # Search bar, banners, metric tiles, hourly & daily views
├── js/
│   ├── api.js           # Async Fetch client, timeouts & WeatherApiError handling
│   ├── weatherCodes.js  # WMO code descriptions & safe SVG DOM icon builder
│   ├── units.js         # Temperature, wind speed, compass & date formatters
│   ├── render.js        # Loading, error, current telemetry & forecast rendering
│   └── main.js          # App controller, geolocation, unit & recent city state
├── index.html
└── README.md
```

## Local Setup

Serve `task-3-weather-app/` over a local HTTP server (required for ES6+ modules):

```bash
# Option 1: Using Node.js
npx --yes serve task-3-weather-app

# Option 2: Using Python
python -m http.server 5500 --directory task-3-weather-app
```

Then open the printed `localhost` URL in your browser.
