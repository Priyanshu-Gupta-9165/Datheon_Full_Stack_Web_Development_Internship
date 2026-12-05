/**
 * Theme state management using CSS custom properties ([data-theme]) and localStorage.
 */

export const THEME_STORAGE_KEY = "portfolio-theme";

const THEME_COLORS = {
  dark: "#0b0f17",
  light: "#f8fafc",
};

/**
 * Reads a valid theme string from localStorage, or null if unavailable.
 * @returns {"dark" | "light" | null}
 */
export function getStoredTheme() {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

/**
 * Resolves the operating system color-scheme preference.
 * @returns {"dark" | "light"}
 */
export function getSystemTheme() {
  if (typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return "dark";
}

/**
 * Applies the selected theme to <html>, <meta name="theme-color">, and the toggle button.
 * @param {"dark" | "light"} theme
 * @param {HTMLButtonElement | null} toggleButton
 */
export function applyTheme(theme, toggleButton = null) {
  const safeTheme = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", safeTheme);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", THEME_COLORS[safeTheme]);
  }

  if (toggleButton) {
    const nextTheme = safeTheme === "dark" ? "light" : "dark";
    toggleButton.setAttribute("aria-pressed", String(safeTheme === "dark"));
    toggleButton.setAttribute("aria-label", `Switch to ${nextTheme} mode`);

    const labelEl = toggleButton.querySelector(".theme-label");
    if (labelEl) {
      labelEl.textContent = nextTheme === "light" ? "Light" : "Dark";
    }
  }
}

/**
 * Persists user theme preference in localStorage.
 * @param {"dark" | "light"} theme
 */
function persistTheme(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully.
  }
}

/**
 * Initializes the theme toggle button and optional OS preference listener.
 * @param {HTMLButtonElement | null} toggleButton
 */
export function initThemeToggle(toggleButton) {
  const initialTheme = getStoredTheme() ?? getSystemTheme();
  applyTheme(initialTheme, toggleButton);

  if (toggleButton) {
    toggleButton.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next, toggleButton);
      persistTheme(next);
    });
  }

  if (typeof window.matchMedia === "function") {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
    const handleMediaChange = (event) => {
      if (getStoredTheme() === null) {
        applyTheme(event.matches ? "light" : "dark", toggleButton);
      }
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMediaChange);
    }
  }
}
