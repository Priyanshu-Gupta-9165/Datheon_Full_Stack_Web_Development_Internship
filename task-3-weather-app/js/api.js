/**
 * Asynchronous REST client for Open-Meteo Geocoding & Forecast Telemetry APIs.
 * Uses async/await, Fetch API, AbortController timeouts, and typed error handling.
 */

const GEOCODE_ENDPOINT = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_ENDPOINT = "https://api.open-meteo.com/v1/forecast";
const DEFAULT_TIMEOUT_MS = 10000;

export class WeatherApiError extends Error {
  constructor(code, title, message, status = 0) {
    super(message);
    this.name = "WeatherApiError";
    this.code = code;
    this.title = title;
    this.status = status;
  }
}

/**
 * Performs a JSON GET request with timeout and structured HTTP/network error mapping.
 * @param {string} url
 * @param {{ timeoutMs?: number, signal?: AbortSignal, fetchFn?: typeof fetch }} options
 */
export async function fetchJsonWithTimeout(
  url,
  { timeoutMs = DEFAULT_TIMEOUT_MS, signal, fetchFn = fetch } = {},
) {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      throw new WeatherApiError("USER_ABORTED", "Request cancelled", "Search superseded by a newer request.");
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const timeoutId = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetchFn(url, { signal: controller.signal });

    if (!response.ok) {
      if (response.status === 404) {
        throw new WeatherApiError(
          "NOT_FOUND",
          "City or endpoint not found (404)",
          "We could not locate weather telemetry for that query. Check the city name and retry.",
          404,
        );
      }
      if (response.status === 429) {
        throw new WeatherApiError(
          "RATE_LIMITED",
          "Rate limit exceeded (429)",
          "Too many telemetry requests were sent in a short window. Wait a moment and retry.",
          429,
        );
      }
      if (response.status >= 500) {
        throw new WeatherApiError(
          "SERVER_ERROR",
          `Weather provider error (${response.status})`,
          "The upstream weather service encountered a temporary error. Please retry shortly.",
          response.status,
        );
      }

      throw new WeatherApiError(
        "HTTP_ERROR",
        `Request failed (${response.status})`,
        "Unable to read telemetry from the weather API.",
        response.status,
      );
    }

    const data = await response.json();
    if (!data || typeof data !== "object") {
      throw new WeatherApiError(
        "INVALID_PAYLOAD",
        "Malformed telemetry payload",
        "Received an unexpected response format from the weather API.",
      );
    }
    return data;
  } catch (error) {
    if (error instanceof WeatherApiError) {
      throw error;
    }

    if (error?.name === "AbortError") {
      if (timedOut) {
        throw new WeatherApiError(
          "TIMEOUT",
          "Request timed out",
          "The weather service took too long to respond. Check your connection and retry.",
        );
      }
      throw new WeatherApiError(
        "USER_ABORTED",
        "Request cancelled",
        "Previous telemetry request was replaced.",
      );
    }

    throw new WeatherApiError(
      "NETWORK_ERROR",
      "Network connection issue",
      "Unable to reach the weather API. Verify your internet connection and retry.",
    );
  } finally {
    globalThis.clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onExternalAbort);
  }
}

/**
 * Resolves a city name to coordinates via Open-Meteo Geocoding API.
 */
export async function geocodeCity(cityName, options = {}) {
  const trimmed = typeof cityName === "string" ? cityName.trim() : "";
  if (!trimmed) {
    throw new WeatherApiError(
      "EMPTY_INPUT",
      "City name required",
      "Please enter a city name before searching.",
    );
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: "1",
    language: "en",
    format: "json",
  });

  const payload = await fetchJsonWithTimeout(`${GEOCODE_ENDPOINT}?${params}`, options);
  const match = Array.isArray(payload.results) ? payload.results[0] : null;

  if (!match) {
    throw new WeatherApiError(
      "NOT_FOUND",
      "City not found (404)",
      `No matching city was found for "${trimmed}". Check spelling or try a nearby city.`,
      404,
    );
  }

  return {
    name: match.name,
    admin1: match.admin1 || "",
    country: match.country || "",
    latitude: match.latitude,
    longitude: match.longitude,
  };
}

/**
 * Fetches live current, hourly, and 7-day climate telemetry for coordinates.
 */
export async function fetchTelemetryByCoords(
  { latitude, longitude, name = "Current Location", admin1 = "", country = "" },
  options = {},
) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "weather_code",
      "cloud_cover",
      "surface_pressure",
      "wind_speed_10m",
      "wind_direction_10m",
    ].join(","),
    hourly: ["temperature_2m", "precipitation_probability", "weather_code", "is_day"].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_probability_max",
      "uv_index_max",
    ].join(","),
    timezone: "auto",
    forecast_days: "7",
  });

  const data = await fetchJsonWithTimeout(`${FORECAST_ENDPOINT}?${params}`, options);
  if (!data.current || !data.hourly || !data.daily) {
    throw new WeatherApiError(
      "INVALID_PAYLOAD",
      "Incomplete telemetry data",
      "The API response lacked required current or forecast weather metrics.",
    );
  }

  // Pick next 12 hourly slices starting from the current hour timestamp
  const currentHourPrefix = String(data.current.time || "").slice(0, 13);
  const hourlyTimes = data.hourly.time || [];
  let startIdx = hourlyTimes.findIndex((t) => String(t).startsWith(currentHourPrefix));
  if (startIdx < 0) startIdx = 0;

  const hourly = [];
  for (let i = startIdx; i < Math.min(startIdx + 12, hourlyTimes.length); i++) {
    hourly.push({
      time: hourlyTimes[i],
      tempC: data.hourly.temperature_2m?.[i],
      precipProb: data.hourly.precipitation_probability?.[i] ?? 0,
      weatherCode: data.hourly.weather_code?.[i] ?? 0,
      isDay: Boolean(data.hourly.is_day?.[i] ?? 1),
    });
  }

  const dailyTimes = data.daily.time || [];
  const daily = dailyTimes.map((date, idx) => ({
    date,
    weatherCode: data.daily.weather_code?.[idx] ?? 0,
    tempMaxC: data.daily.temperature_2m_max?.[idx],
    tempMinC: data.daily.temperature_2m_min?.[idx],
    precipProbMax: data.daily.precipitation_probability_max?.[idx] ?? 0,
    uvMax: data.daily.uv_index_max?.[idx] ?? null,
  }));

  return {
    location: {
      name,
      admin1,
      country,
      latitude: data.latitude ?? latitude,
      longitude: data.longitude ?? longitude,
      timezone: data.timezone || "UTC",
    },
    current: {
      time: data.current.time,
      tempC: data.current.temperature_2m,
      feelsLikeC: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      isDay: Boolean(data.current.is_day ?? 1),
      precipitationMm: data.current.precipitation ?? 0,
      weatherCode: data.current.weather_code ?? 0,
      cloudCover: data.current.cloud_cover ?? 0,
      pressureHpa: data.current.surface_pressure ?? 0,
      windKmh: data.current.wind_speed_10m ?? 0,
      windDirDeg: data.current.wind_direction_10m ?? 0,
    },
    hourly,
    daily,
    fetchedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };
}

/**
 * Convenience workflow: geocode city then retrieve full weather telemetry.
 */
export async function fetchTelemetryByCity(cityName, options = {}) {
  const location = await geocodeCity(cityName, options);
  return fetchTelemetryByCoords(location, options);
}
