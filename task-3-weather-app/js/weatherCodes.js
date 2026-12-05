/**
 * WMO weather code metadata and safe SVG icon builder (createElementNS).
 */

const SVG_NS = "http://www.w3.org/2000/svg";

const WMO_MAP = {
  0: { label: "Clear sky", icon: "clear" },
  1: { label: "Mainly clear", icon: "clear" },
  2: { label: "Partly cloudy", icon: "partly-cloudy" },
  3: { label: "Overcast", icon: "cloudy" },
  45: { label: "Fog", icon: "fog" },
  48: { label: "Depositing rime fog", icon: "fog" },
  51: { label: "Light drizzle", icon: "rain" },
  53: { label: "Moderate drizzle", icon: "rain" },
  55: { label: "Dense drizzle", icon: "rain" },
  56: { label: "Freezing drizzle", icon: "rain" },
  57: { label: "Heavy freezing drizzle", icon: "rain" },
  61: { label: "Slight rain", icon: "rain" },
  63: { label: "Moderate rain", icon: "rain" },
  65: { label: "Heavy rain", icon: "rain" },
  66: { label: "Freezing rain", icon: "rain" },
  67: { label: "Heavy freezing rain", icon: "rain" },
  71: { label: "Slight snowfall", icon: "snow" },
  73: { label: "Moderate snowfall", icon: "snow" },
  75: { label: "Heavy snowfall", icon: "snow" },
  77: { label: "Snow grains", icon: "snow" },
  80: { label: "Rain showers", icon: "rain" },
  81: { label: "Moderate showers", icon: "rain" },
  82: { label: "Violent showers", icon: "rain" },
  85: { label: "Snow showers", icon: "snow" },
  86: { label: "Heavy snow showers", icon: "snow" },
  95: { label: "Thunderstorm", icon: "storm" },
  96: { label: "Thunderstorm with hail", icon: "storm" },
  99: { label: "Severe thunderstorm", icon: "storm" },
};

export function describeWeatherCode(code) {
  return WMO_MAP[code] ?? { label: "Variable conditions", icon: "partly-cloudy" };
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  return node;
}

/**
 * Generates an inline weather condition SVG using safe SVG DOM creation.
 * @param {string} iconType
 * @param {boolean} isDay
 * @returns {SVGSVGElement}
 */
export function createWeatherSvg(iconType, isDay = true) {
  const svg = svgEl("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.8",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  });

  if (iconType === "clear") {
    if (isDay) {
      svg.append(
        svgEl("circle", { cx: 12, cy: 12, r: 4, fill: "#fbbf24", stroke: "#fbbf24" }),
        svgEl("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41", stroke: "#fbbf24" }),
      );
    } else {
      svg.append(
        svgEl("path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", fill: "#38bdf8", stroke: "#38bdf8" }),
      );
    }
    return svg;
  }

  if (iconType === "partly-cloudy") {
    svg.append(
      svgEl("circle", { cx: 9, cy: 8.5, r: 3.2, fill: isDay ? "#fbbf24" : "#38bdf8", stroke: isDay ? "#fbbf24" : "#38bdf8" }),
      svgEl("path", { d: "M8 18h9a4 4 0 0 0 .4-7.98A5.5 5.5 0 0 0 6.8 11.2 3.4 3.4 0 0 0 8 18Z", fill: "currentColor", "fill-opacity": "0.18" }),
    );
    return svg;
  }

  if (iconType === "fog") {
    svg.append(
      svgEl("path", { d: "M4 10h16M3 14h18M5 18h14", stroke: "#94a3b8" }),
    );
    return svg;
  }

  if (iconType === "rain") {
    svg.append(
      svgEl("path", { d: "M7 15h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.7 8.1 3.5 3.5 0 0 0 7 15Z", fill: "currentColor", "fill-opacity": "0.16" }),
      svgEl("path", { d: "M8.5 18.5 7.5 21M12.5 18.5 11.5 21M16.5 18.5 15.5 21", stroke: "#38bdf8" }),
    );
    return svg;
  }

  if (iconType === "snow") {
    svg.append(
      svgEl("path", { d: "M7 15h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.7 8.1 3.5 3.5 0 0 0 7 15Z", fill: "currentColor", "fill-opacity": "0.16" }),
      svgEl("circle", { cx: 8.5, cy: 19, r: 0.9, fill: "#bae6fd", stroke: "none" }),
      svgEl("circle", { cx: 12, cy: 20, r: 0.9, fill: "#bae6fd", stroke: "none" }),
      svgEl("circle", { cx: 15.5, cy: 19, r: 0.9, fill: "#bae6fd", stroke: "none" }),
    );
    return svg;
  }

  if (iconType === "storm") {
    svg.append(
      svgEl("path", { d: "M7 14h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.7 7.1 3.5 3.5 0 0 0 7 14Z", fill: "currentColor", "fill-opacity": "0.18" }),
      svgEl("path", { d: "m13 14-2.5 4h3L11.5 22", stroke: "#fbbf24" }),
    );
    return svg;
  }

  // Default cloudy
  svg.append(
    svgEl("path", { d: "M7 18h10.5a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.3 10.2 3.8 3.8 0 0 0 7 18Z", fill: "currentColor", "fill-opacity": "0.2" }),
  );
  return svg;
}
