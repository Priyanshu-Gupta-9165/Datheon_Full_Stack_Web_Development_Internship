/**
 * Single source of truth state store for TaskFlow CRUD & productivity metrics.
 */

import { loadTasks, normalizeTask, saveTasks } from "./storage.js";

const PRIORITY_RANK = {
  high: 0,
  medium: 1,
  low: 2,
};

const SAMPLE_TASKS = [
  {
    id: "sample-portfolio-review",
    title: "Verify Task 1 portfolio responsive breakpoints on mobile & desktop",
    notes: "Check dark/light theme persistence, hamburger menu, and project modal keyboard focus.",
    priority: "high",
    category: "Engineering",
    dueDate: "",
    completed: true,
  },
  {
    id: "sample-crud-state",
    title: "Implement client-side CRUD state store with localStorage sync",
    notes: "Ensure Create, Read, Update, Delete, and status filters drive DOM updates deterministically.",
    priority: "high",
    category: "Engineering",
    dueDate: "",
    completed: false,
  },
  {
    id: "sample-sql-practice",
    title: "Review SQL joins and REST API error status codes",
    notes: "Prepare notes for upcoming backend integration modules.",
    priority: "medium",
    category: "Study",
    dueDate: "",
    completed: false,
  },
];

function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Computes productivity counts and completion percentage from the task list.
 * @param {Array<object>} tasks
 * @returns {{ total: number, active: number, completed: number, completionRate: number }}
 */
export function computeStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, active, completed, completionRate };
}

/**
 * Derives filtered and sorted tasks from current state without mutating source tasks.
 * @param {{ tasks: Array<object>, filter: string, searchQuery: string, sortBy: string }} state
 * @returns {Array<object>}
 */
export function getVisibleTasks(state) {
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = state.tasks.filter((task) => {
    if (state.filter === "active" && task.completed) return false;
    if (state.filter === "completed" && !task.completed) return false;

    if (!query) return true;

    const haystack = `${task.title} ${task.notes} ${task.category}`.toLowerCase();
    return haystack.includes(query);
  });

  return [...filtered].sort((a, b) => {
    if (state.sortBy === "priority") {
      const diff = (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
      if (diff !== 0) return diff;
    }

    if (state.sortBy === "dueDate") {
      if (a.dueDate && b.dueDate) {
        const cmp = a.dueDate.localeCompare(b.dueDate);
        if (cmp !== 0) return cmp;
      } else if (a.dueDate) {
        return -1;
      } else if (b.dueDate) {
        return 1;
      }
    }

    return b.createdAt - a.createdAt;
  });
}

/**
 * Creates the TaskFlow reactive store backed by localStorage persistence.
 * @param {{ loadTasksFn?: () => Array<object>, saveTasksFn?: (tasks: Array<object>) => void }} options
 */
export function createTaskStore({ loadTasksFn = loadTasks, saveTasksFn = saveTasks } = {}) {
  const state = {
    tasks: loadTasksFn(),
    filter: "all",
    searchQuery: "",
    sortBy: "newest",
  };

  const listeners = new Set();

  const getSnapshot = () => ({
    tasks: [...state.tasks],
    visibleTasks: getVisibleTasks(state),
    stats: computeStats(state.tasks),
    filter: state.filter,
    searchQuery: state.searchQuery,
    sortBy: state.sortBy,
  });

  const notify = () => {
    const snapshot = getSnapshot();
    listeners.forEach((listener) => listener(snapshot));
  };

  const commitTasks = (nextTasks) => {
    state.tasks = nextTasks;
    saveTasksFn(state.tasks);
    notify();
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    getSnapshot,

    getTaskById(id) {
      return state.tasks.find((task) => task.id === id) || null;
    },

    addTask({ title, notes = "", priority = "medium", category = "Engineering", dueDate = "" }) {
      const trimmedTitle = typeof title === "string" ? title.trim() : "";
      if (!trimmedTitle) {
        return { ok: false, error: "Please enter a task title before adding." };
      }

      const now = Date.now();
      const newTask = normalizeTask({
        id: createTaskId(),
        title: trimmedTitle,
        notes,
        priority,
        category,
        dueDate,
        completed: false,
        createdAt: now,
        updatedAt: now,
      });

      commitTasks([newTask, ...state.tasks]);
      return { ok: true, task: newTask };
    },

    updateTask(id, updates) {
      const existing = state.tasks.find((task) => task.id === id);
      if (!existing) {
        return { ok: false, error: "Task could not be found." };
      }

      const nextTitle =
        updates.title !== undefined ? String(updates.title).trim() : existing.title;
      if (!nextTitle) {
        return { ok: false, error: "Task title cannot be empty." };
      }

      const updated = normalizeTask({
        ...existing,
        ...updates,
        id: existing.id,
        title: nextTitle,
        createdAt: existing.createdAt,
        updatedAt: Date.now(),
      });

      const nextTasks = state.tasks.map((task) => (task.id === id ? updated : task));
      commitTasks(nextTasks);
      return { ok: true, task: updated };
    },

    toggleTask(id) {
      let toggledTask = null;
      const nextTasks = state.tasks.map((task) => {
        if (task.id !== id) return task;
        toggledTask = {
          ...task,
          completed: !task.completed,
          updatedAt: Date.now(),
        };
        return toggledTask;
      });

      if (!toggledTask) return null;
      commitTasks(nextTasks);
      return toggledTask;
    },

    deleteTask(id) {
      const target = state.tasks.find((task) => task.id === id);
      if (!target) return null;

      commitTasks(state.tasks.filter((task) => task.id !== id));
      return target;
    },

    clearCompleted() {
      const remaining = state.tasks.filter((task) => !task.completed);
      const removedCount = state.tasks.length - remaining.length;
      if (removedCount === 0) return 0;

      commitTasks(remaining);
      return removedCount;
    },

    loadSampleTasks() {
      const existingIds = new Set(state.tasks.map((task) => task.id));
      const baseTime = Date.now();
      const additions = SAMPLE_TASKS.filter((sample) => !existingIds.has(sample.id)).map(
        (sample, index) =>
          normalizeTask({
            ...sample,
            createdAt: baseTime - index * 1000,
            updatedAt: baseTime - index * 1000,
          }),
      );

      if (additions.length === 0) return 0;
      commitTasks([...additions, ...state.tasks]);
      return additions.length;
    },

    setFilter(nextFilter) {
      if (nextFilter !== "all" && nextFilter !== "active" && nextFilter !== "completed") {
        return;
      }
      state.filter = nextFilter;
      notify();
    },

    setSearchQuery(query) {
      state.searchQuery = String(query || "");
      notify();
    },

    setSortBy(sortBy) {
      if (sortBy !== "newest" && sortBy !== "priority" && sortBy !== "dueDate") {
        return;
      }
      state.sortBy = sortBy;
      notify();
    },
  };
}
