/**
 * Browser localStorage persistence layer for tasks and color theme state.
 */

export const TASKS_STORAGE_KEY = "datheon-taskflow-tasks-v1";
export const THEME_STORAGE_KEY = "taskflow-theme";

const VALID_PRIORITIES = new Set(["high", "medium", "low"]);
const VALID_CATEGORIES = new Set(["Engineering", "Study", "Planning", "Personal"]);

/**
 * Validates and normalizes a raw persisted task record.
 * Returns null if the entry lacks required fields.
 * @param {unknown} raw
 * @returns {object | null}
 */
export function normalizeTask(raw) {
  if (!raw || typeof raw !== "object") return null;

  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (!title) return null;

  const id =
    typeof raw.id === "string" && raw.id.trim()
      ? raw.id.trim()
      : `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    title: title.slice(0, 140),
    notes: typeof raw.notes === "string" ? raw.notes.trim().slice(0, 400) : "",
    priority: VALID_PRIORITIES.has(raw.priority) ? raw.priority : "medium",
    category: VALID_CATEGORIES.has(raw.category) ? raw.category : "Engineering",
    dueDate: typeof raw.dueDate === "string" ? raw.dueDate : "",
    completed: Boolean(raw.completed),
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : Date.now(),
  };
}

/**
 * Loads and validates saved tasks from localStorage.
 * @returns {Array<object>}
 */
export function loadTasks() {
  try {
    const rawJson = window.localStorage.getItem(TASKS_STORAGE_KEY);
    if (!rawJson) return [];

    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return [];

    return parsed.map(normalizeTask).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Serializes and saves tasks to localStorage.
 * @param {Array<object>} tasks
 */
export function saveTasks(tasks) {
  try {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private browsing write restrictions gracefully.
  }
}

/**
 * Reads stored theme preference if set.
 * @returns {"dark" | "light" | null}
 */
export function loadTheme() {
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    return val === "dark" || val === "light" ? val : null;
  } catch {
    return null;
  }
}

/**
 * Persists selected color theme to localStorage.
 * @param {"dark" | "light"} theme
 */
export function saveTheme(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write restrictions gracefully.
  }
}
