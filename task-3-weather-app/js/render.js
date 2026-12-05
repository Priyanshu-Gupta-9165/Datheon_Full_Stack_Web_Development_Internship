/**
 * DOM rendering module for live telemetry, forecasts, loading states, and errors.
 */

import {
  formatDayLabel,
  formatShortHour,
  formatTemp,
  formatWind,
  formatWindDirection,
} from "./units.js";
import { createWeatherSvg, describeWeatherCode } from "./weatherCodes.js";

export function renderLoading(isLoading, message = "Fetching live atmospheric telemetry...") {
  const banner = document.getElementById("loading-banner");
  const textEl = document.getElementById("loading-text");
  const dashboard = document.getElementById("telemetry-dashboard");
  const searchBtn = document.getElementById("search-btn");
  const locateBtn = document.getElementById("locate-btn");
  const refreshBtn = document.getElementById("refresh-btn");

  if (banner) banner.hidden = !isLoading;
  if (textEl && isLoading) textEl.textContent = message;
  if (dashboard) dashboard.setAttribute("aria-busy", String(isLoading));

  [searchBtn, locateBtn, refreshBtn].forEach((btn) => {
    if (btn) btn.disabled = isLoading;
  });
}

export function renderError(title, message) {
  const banner = document.getElementById("error-banner");
  const titleEl = document.getElementById("error-title");
  const msgEl = document.getElementById("error-message");

  if (!banner) return;
  if (titleEl) titleEl.textContent = title;
  if (msgEl) msgEl.textContent = message;
  banner.hidden = false;
}

export function clearError() {
  const banner = document.getElementById("error-banner");
  if (banner) banner.hidden = true;
}

export function renderUnitToggle(unitSystem) {
  const cBtn = document.getElementById("unit-c-btn");
  const fBtn = document.getElementById("unit-f-btn");
  const isMetric = unitSystem !== "imperial";

  if (cBtn) {
    cBtn.classList.toggle("is-active", isMetric);
    cBtn.setAttribute("aria-pressed", String(isMetric));
  }
  if (fBtn) {
    fBtn.classList.toggle("is-active", !isMetric);
    fBtn.setAttribute("aria-pressed", String(!isMetric));
  }
}

export function renderRecentCities(cities, activeCityName, onSelectCity) {
  const container = document.getElementById("recent-cities");
  if (!container) return;

  container.replaceChildren();
  cities.forEach((city) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "recent-chip";
    if (activeCityName && city.toLowerCase() === activeCityName.toLowerCase()) {
      btn.classList.add("is-active");
    }
    btn.textContent = city;
    btn.addEventListener("click", () => onSelectCity(city));
    container.appendChild(btn);
  });
}

/**
 * Renders full current conditions, 6 metrics, 12-hour strip, and 7-day forecast.
 */
export function renderTelemetry(telemetry, unitSystem = "metric") {
  const dashboard = document.getElementById("telemetry-dashboard");
  if (!dashboard || !telemetry) return;

  dashboard.hidden = false;

  const { location, current, hourly, daily, fetchedAt } = telemetry;
  const condition = describeWeatherCode(current.weatherCode);

  const locNameEl = document.getElementById("loc-name");
  const locMetaEl = document.getElementById("loc-meta");
  const locCoordsEl = document.getElementById("loc-coords");
  const obsTimeEl = document.getElementById("obs-time");

  if (locNameEl) locNameEl.textContent = location.name;
  if (locMetaEl) {
    const parts = [location.admin1, location.country].filter(Boolean);
    locMetaEl.textContent = parts.length > 0 ? parts.join(", ") : location.timezone;
  }
  if (locCoordsEl) {
    locCoordsEl.textContent = `${location.latitude.toFixed(2)}°, ${location.longitude.toFixed(2)}°`;
  }
  if (obsTimeEl) {
    obsTimeEl.textContent = `Updated ${fetchedAt} (${location.timezone})`;
  }

  const iconContainer = document.getElementById("current-icon");
  if (iconContainer) {
    iconContainer.replaceChildren(createWeatherSvg(condition.icon, current.isDay));
  }

  const currentTempEl = document.getElementById("current-temp");
  const currentCondEl = document.getElementById("current-condition");
  const feelsLikeEl = document.getElementById("feels-like");
  const todayRangeEl = document.getElementById("today-range");

  if (currentTempEl) currentTempEl.textContent = formatTemp(current.tempC, unitSystem);
  if (currentCondEl) currentCondEl.textContent = condition.label;
  if (feelsLikeEl) feelsLikeEl.textContent = formatTemp(current.feelsLikeC, unitSystem);

  const today = daily[0];
  if (todayRangeEl && today) {
    todayRangeEl.textContent = `${formatTemp(today.tempMaxC, unitSystem)} / ${formatTemp(today.tempMinC, unitSystem)}`;
  }

  // 6 Telemetry Metric Tiles
  const humidityEl = document.getElementById("metric-humidity");
  const windEl = document.getElementById("metric-wind");
  const windDirEl = document.getElementById("metric-wind-dir");
  const pressureEl = document.getElementById("metric-pressure");
  const cloudsEl = document.getElementById("metric-clouds");
  const precipEl = document.getElementById("metric-precip");
  const uvEl = document.getElementById("metric-uv");

  if (humidityEl) humidityEl.textContent = `${Math.round(current.humidity)}%`;
  if (windEl) windEl.textContent = formatWind(current.windKmh, unitSystem);
  if (windDirEl) windDirEl.textContent = formatWindDirection(current.windDirDeg);
  if (pressureEl) pressureEl.textContent = `${Math.round(current.pressureHpa)} hPa`;
  if (cloudsEl) cloudsEl.textContent = `${Math.round(current.cloudCover)}%`;
  if (precipEl) precipEl.textContent = `${current.precipitationMm.toFixed(1)} mm`;
  if (uvEl) {
    uvEl.textContent = today && typeof today.uvMax === "number" ? today.uvMax.toFixed(1) : "--";
  }

  // Hourly Telemetry Strip
  const hourlyList = document.getElementById("hourly-list");
  if (hourlyList) {
    hourlyList.replaceChildren();
    hourly.forEach((slot) => {
      const slotCond = describeWeatherCode(slot.weatherCode);

      const card = document.createElement("article");
      card.className = "hourly-card";
      card.setAttribute("role", "listitem");

      const timeEl = document.createElement("span");
      timeEl.className = "hourly-time";
      timeEl.textContent = formatShortHour(slot.time);

      const iconWrap = document.createElement("div");
      iconWrap.className = "hourly-icon";
      iconWrap.appendChild(createWeatherSvg(slotCond.icon, slot.isDay));

      const tempEl = document.createElement("strong");
      tempEl.className = "hourly-temp";
      tempEl.textContent = formatTemp(slot.tempC, unitSystem);

      const rainEl = document.createElement("span");
      rainEl.className = "hourly-rain";
      rainEl.textContent = `${Math.round(slot.precipProb)}% rain`;

      card.append(timeEl, iconWrap, tempEl, rainEl);
      hourlyList.appendChild(card);
    });
  }

  // 7-Day Daily Forecast
  const dailyList = document.getElementById("daily-list");
  if (dailyList) {
    dailyList.replaceChildren();
    daily.forEach((day, idx) => {
      const dayCond = describeWeatherCode(day.weatherCode);

      const card = document.createElement("article");
      card.className = "daily-card";
      card.setAttribute("role", "listitem");

      const labelEl = document.createElement("span");
      labelEl.className = "daily-day";
      labelEl.textContent = formatDayLabel(day.date, idx);

      const iconWrap = document.createElement("div");
      iconWrap.className = "daily-icon";
      iconWrap.appendChild(createWeatherSvg(dayCond.icon, true));

      const condEl = document.createElement("span");
      condEl.className = "daily-condition";
      condEl.textContent = dayCond.label;

      const tempsEl = document.createElement("div");
      tempsEl.className = "daily-temps";

      const hiEl = document.createElement("span");
      hiEl.className = "daily-hi";
      hiEl.textContent = formatTemp(day.tempMaxC, unitSystem);

      const loEl = document.createElement("span");
      loEl.className = "daily-lo";
      loEl.textContent = formatTemp(day.tempMinC, unitSystem);

      tempsEl.append(hiEl, loEl);

      const precipEl2 = document.createElement("span");
      precipEl2.className = "daily-precip";
      precipEl2.textContent = `${Math.round(day.precipProbMax)}% precip`;

      card.append(labelEl, iconWrap, condEl, tempsEl, precipEl2);
      dailyList.appendChild(card);
    });
  }
}
