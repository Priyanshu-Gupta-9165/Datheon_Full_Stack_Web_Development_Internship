/**
 * Temperature, wind speed, compass bearing, and date/time formatting helpers.
 */

const COMPASS_POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export function celsiusToFahrenheit(celsius) {
  return (celsius * 9) / 5 + 32;
}

export function kmhToMph(kmh) {
  return kmh * 0.621371;
}

export function formatTemp(celsius, unitSystem = "metric") {
  if (typeof celsius !== "number" || Number.isNaN(celsius)) return "--";
  const value = unitSystem === "imperial" ? celsiusToFahrenheit(celsius) : celsius;
  const suffix = unitSystem === "imperial" ? "°F" : "°C";
  return `${Math.round(value)}${suffix}`;
}

export function formatWind(kmh, unitSystem = "metric") {
  if (typeof kmh !== "number" || Number.isNaN(kmh)) return "--";
  const value = unitSystem === "imperial" ? kmhToMph(kmh) : kmh;
  const unit = unitSystem === "imperial" ? "mph" : "km/h";
  return `${Math.round(value)} ${unit}`;
}

export function formatWindDirection(degrees) {
  if (typeof degrees !== "number" || Number.isNaN(degrees)) return "Direction --";
  const normalized = ((degrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return `${COMPASS_POINTS[idx]} · ${Math.round(normalized)}°`;
}

export function formatShortHour(isoDateTime) {
  if (typeof isoDateTime !== "string") return "--";
  const timePart = isoDateTime.split("T")[1];
  if (!timePart) return isoDateTime;
  const [hourStr] = timePart.split(":");
  const hour = Number.parseInt(hourStr, 10);
  if (Number.isNaN(hour)) return timePart.slice(0, 5);
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return `${h12} ${period}`;
}

export function formatDayLabel(isoDate, index = 0) {
  if (index === 0) return "Today";
  if (typeof isoDate !== "string") return "--";
  const parsed = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}
