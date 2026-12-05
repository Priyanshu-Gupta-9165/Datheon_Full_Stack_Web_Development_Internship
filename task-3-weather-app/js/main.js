/**
 * Atmosphere entry point: manages async telemetry requests, geolocation,
 * unit conversions, recent cities, and theme persistence.
 */

import { WeatherApiError, fetchTelemetryByCity, fetchTelemetryByCoords } from "./api.js";
import {
  clearError,
  renderError,
  renderLoading,
  renderRecentCities,
  renderTelemetry,
  renderUnitToggle,
} from "./render.js";

const UNIT_STORAGE_KEY = "datheon-weather-unit-v1";
const RECENT_STORAGE_KEY = "datheon-weather-recent-v1";
const THEME_STORAGE_KEY = "weather-theme";
const DEFAULT_CITIES = ["Varanasi", "Chandigarh", "Bengaluru", "London"];
const THEME_COLORS = { dark: "#090e17", light: "#f8fafc" };

function readStorageJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors cleanly.
  }
}

function readStorageString(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function initTheme() {
  const toggleBtn = document.getElementById("theme-toggle");

  const getPreferred = () => {
    if (typeof window.matchMedia === "function") {
      return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    return "dark";
  };

  const applyTheme = (theme) => {
    const safeTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", safeTheme);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLORS[safeTheme]);

    if (toggleBtn) {
      const next = safeTheme === "dark" ? "light" : "dark";
      toggleBtn.setAttribute("aria-pressed", String(safeTheme === "dark"));
      toggleBtn.setAttribute("aria-label", `Switch to ${next} mode`);
      const label = toggleBtn.querySelector(".theme-label");
      if (label) label.textContent = next === "light" ? "Light" : "Dark";
    }
  };

  const saved = readStorageString(THEME_STORAGE_KEY, "");
  applyTheme(saved === "light" || saved === "dark" ? saved : getPreferred());

  toggleBtn?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    writeStorage(THEME_STORAGE_KEY, next);
  });
}

function requestBrowserPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(
        new WeatherApiError(
          "GEO_UNAVAILABLE",
          "Geolocation unsupported",
          "Your browser does not support geolocation. Please search by city name instead.",
        ),
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, (geoError) => {
      if (geoError.code === geoError.PERMISSION_DENIED) {
        reject(
          new WeatherApiError(
            "GEO_DENIED",
            "Location permission denied",
            "Allow location access in your browser settings or search for any city manually.",
          ),
        );
      } else {
        reject(
          new WeatherApiError(
            "GEO_UNAVAILABLE",
            "Location unavailable",
            "Unable to determine your coordinates right now. Try searching by city name.",
          ),
        );
      }
    }, { timeout: 8000, maximumAge: 300000 });
  });
}

function bootstrapWeatherApp() {
  initTheme();

  const savedUnit = readStorageString(UNIT_STORAGE_KEY, "metric");
  let unitSystem = savedUnit === "imperial" ? "imperial" : "metric";

  const savedRecent = readStorageJson(RECENT_STORAGE_KEY, null);
  let recentCities =
    Array.isArray(savedRecent) && savedRecent.length > 0 ? savedRecent : [...DEFAULT_CITIES];

  let currentTelemetry = null;
  let lastQuery = { type: "city", city: recentCities[0] };
  let activeController = null;

  const searchForm = document.getElementById("search-form");
  const cityInput = document.getElementById("city-input");
  const searchErrorEl = document.getElementById("search-error");
  const locateBtn = document.getElementById("locate-btn");
  const refreshBtn = document.getElementById("refresh-btn");
  const retryBtn = document.getElementById("retry-btn");
  const dismissErrorBtn = document.getElementById("dismiss-error-btn");
  const unitCBtn = document.getElementById("unit-c-btn");
  const unitFBtn = document.getElementById("unit-f-btn");

  const setSearchError = (message) => {
    if (!cityInput || !searchErrorEl) return;
    if (message) {
      cityInput.setAttribute("aria-invalid", "true");
      searchErrorEl.textContent = message;
      searchErrorEl.hidden = false;
    } else {
      cityInput.removeAttribute("aria-invalid");
      searchErrorEl.textContent = "";
      searchErrorEl.hidden = true;
    }
  };

  const pushRecentCity = (cityName) => {
    const clean = cityName.trim();
    if (!clean) return;
    recentCities = [clean, ...recentCities.filter((c) => c.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    writeStorage(RECENT_STORAGE_KEY, recentCities);
  };

  const syncRecentChips = () => {
    renderRecentCities(recentCities, currentTelemetry?.location?.name || "", (selectedCity) => {
      if (cityInput) cityInput.value = selectedCity;
      loadCityWeather(selectedCity);
    });
  };

  const executeQuery = async (loadingMsg, queryFn) => {
    activeController?.abort();
    const controller = new AbortController();
    activeController = controller;

    clearError();
    renderLoading(true, loadingMsg);

    try {
      const telemetry = await queryFn(controller.signal);
      currentTelemetry = telemetry;
      renderTelemetry(currentTelemetry, unitSystem);
      if (lastQuery.type === "city" && telemetry.location?.name) {
        pushRecentCity(telemetry.location.name);
      }
      syncRecentChips();
    } catch (err) {
      if (err instanceof WeatherApiError && err.code === "USER_ABORTED") {
        return;
      }

      if (err instanceof WeatherApiError) {
        renderError(err.title, err.message);
      } else {
        renderError(
          "Unexpected telemetry error",
          "Something went wrong while processing weather data. Please retry.",
        );
      }
    } finally {
      if (activeController === controller) {
        renderLoading(false);
        activeController = null;
      }
    }
  };

  const loadCityWeather = async (cityName) => {
    const trimmed = cityName.trim();
    if (!trimmed) {
      setSearchError("Please enter a city name before searching.");
      cityInput?.focus();
      return;
    }

    setSearchError("");
    lastQuery = { type: "city", city: trimmed };
    await executeQuery(`Fetching live telemetry for ${trimmed}...`, (signal) =>
      fetchTelemetryByCity(trimmed, { signal }),
    );
  };

  const loadGeolocationWeather = async () => {
    setSearchError("");
    clearError();
    renderLoading(true, "Requesting device coordinates...");

    try {
      const pos = await requestBrowserPosition();
      const { latitude, longitude } = pos.coords;
      lastQuery = { type: "coords", latitude, longitude };
      await executeQuery("Fetching live telemetry for your location...", (signal) =>
        fetchTelemetryByCoords(
          { latitude, longitude, name: "Current Location" },
          { signal },
        ),
      );
    } catch (err) {
      renderLoading(false);
      if (err instanceof WeatherApiError) {
        renderError(err.title, err.message);
      } else {
        renderError("Location error", "Unable to retrieve device location.");
      }
    }
  };

  const setUnit = (nextUnit) => {
    unitSystem = nextUnit === "imperial" ? "imperial" : "metric";
    writeStorage(UNIT_STORAGE_KEY, unitSystem);
    renderUnitToggle(unitSystem);
    if (currentTelemetry) {
      renderTelemetry(currentTelemetry, unitSystem);
    }
  };

  cityInput?.addEventListener("input", () => {
    if (cityInput.value.trim()) setSearchError("");
  });

  searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    loadCityWeather(cityInput?.value ?? "");
  });

  locateBtn?.addEventListener("click", loadGeolocationWeather);

  const rerunLastQuery = () => {
    if (lastQuery.type === "coords") {
      executeQuery("Refreshing local telemetry...", (signal) =>
        fetchTelemetryByCoords(
          {
            latitude: lastQuery.latitude,
            longitude: lastQuery.longitude,
            name: "Current Location",
          },
          { signal },
        ),
      );
    } else {
      loadCityWeather(lastQuery.city || recentCities[0]);
    }
  };

  refreshBtn?.addEventListener("click", rerunLastQuery);
  retryBtn?.addEventListener("click", rerunLastQuery);
  dismissErrorBtn?.addEventListener("click", clearError);

  unitCBtn?.addEventListener("click", () => setUnit("metric"));
  unitFBtn?.addEventListener("click", () => setUnit("imperial"));

  renderUnitToggle(unitSystem);
  syncRecentChips();
  loadCityWeather(recentCities[0]);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapWeatherApp);
} else {
  bootstrapWeatherApp();
}
