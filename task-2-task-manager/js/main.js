/**
 * TaskFlow application entry point: wires CRUD interactions, edit modal,
 * filters, theme persistence, and store-driven DOM rendering.
 */

import { renderDashboard } from "./render.js";
import { loadTheme, saveTheme } from "./storage.js";
import { createTaskStore } from "./store.js";

const THEME_COLORS = {
  dark: "#0b0f17",
  light: "#f8fafc",
};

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

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", THEME_COLORS[safeTheme]);
    }

    if (toggleBtn) {
      const next = safeTheme === "dark" ? "light" : "dark";
      toggleBtn.setAttribute("aria-pressed", String(safeTheme === "dark"));
      toggleBtn.setAttribute("aria-label", `Switch to ${next} mode`);
      const label = toggleBtn.querySelector(".theme-label");
      if (label) {
        label.textContent = next === "light" ? "Light" : "Dark";
      }
    }
  };

  applyTheme(loadTheme() ?? getPreferred());

  toggleBtn?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    saveTheme(next);
  });
}

function setFieldError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;

  if (message) {
    inputEl.setAttribute("aria-invalid", "true");
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    inputEl.removeAttribute("aria-invalid");
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}

function createFeedbackController() {
  const feedbackEl = document.getElementById("status-feedback");
  let timerId = null;

  return (message) => {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;

    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
    timerId = window.setTimeout(() => {
      feedbackEl.textContent = "";
    }, 3200);
  };
}

function bootstrapTaskManager() {
  initTheme();

  const store = createTaskStore();
  const announce = createFeedbackController();

  // Keep DOM synchronized with single source of truth
  store.subscribe(renderDashboard);
  renderDashboard(store.getSnapshot());

  // Create Task Form
  const createForm = document.getElementById("create-task-form");
  const titleInput = document.getElementById("task-title");
  const titleError = document.getElementById("title-error");
  const notesInput = document.getElementById("task-notes");
  const prioritySelect = document.getElementById("task-priority");
  const categorySelect = document.getElementById("task-category");
  const dueDateInput = document.getElementById("task-due-date");

  titleInput?.addEventListener("input", () => {
    if (titleInput.value.trim()) {
      setFieldError(titleInput, titleError, "");
    }
  });

  createForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const result = store.addTask({
      title: titleInput?.value ?? "",
      notes: notesInput?.value ?? "",
      priority: prioritySelect?.value ?? "medium",
      category: categorySelect?.value ?? "Engineering",
      dueDate: dueDateInput?.value ?? "",
    });

    if (!result.ok) {
      setFieldError(titleInput, titleError, result.error);
      titleInput?.focus();
      return;
    }

    setFieldError(titleInput, titleError, "");
    createForm.reset();
    if (prioritySelect) prioritySelect.value = "medium";
    if (categorySelect) categorySelect.value = "Engineering";
    titleInput?.focus();
    announce(`Added "${result.task.title}".`);
  });

  // Edit Task Modal (<dialog>)
  const editDialog = document.getElementById("edit-modal");
  const editForm = document.getElementById("edit-task-form");
  const editIdInput = document.getElementById("edit-task-id");
  const editTitleInput = document.getElementById("edit-title");
  const editTitleError = document.getElementById("edit-title-error");
  const editNotesInput = document.getElementById("edit-notes");
  const editPrioritySelect = document.getElementById("edit-priority");
  const editCategorySelect = document.getElementById("edit-category");
  const editDueDateInput = document.getElementById("edit-due-date");
  const editCloseBtn = document.getElementById("edit-close-btn");
  const editCancelBtn = document.getElementById("edit-cancel-btn");

  let lastEditTrigger = null;

  const closeEditModal = () => {
    if (!editDialog || !editDialog.hasAttribute("open")) return;

    if (typeof editDialog.close === "function") {
      editDialog.close();
    } else {
      editDialog.removeAttribute("open");
    }

    document.body.classList.remove("modal-open");
    setFieldError(editTitleInput, editTitleError, "");

    if (lastEditTrigger && typeof lastEditTrigger.focus === "function") {
      lastEditTrigger.focus();
    }
    lastEditTrigger = null;
  };

  const openEditModal = (task, triggerEl) => {
    if (!editDialog || !task) return;

    lastEditTrigger = triggerEl || null;
    if (editIdInput) editIdInput.value = task.id;
    if (editTitleInput) editTitleInput.value = task.title;
    if (editNotesInput) editNotesInput.value = task.notes;
    if (editPrioritySelect) editPrioritySelect.value = task.priority;
    if (editCategorySelect) editCategorySelect.value = task.category;
    if (editDueDateInput) editDueDateInput.value = task.dueDate;
    setFieldError(editTitleInput, editTitleError, "");

    if (typeof editDialog.showModal === "function") {
      if (!editDialog.open) editDialog.showModal();
    } else {
      editDialog.setAttribute("open", "");
    }

    document.body.classList.add("modal-open");
    editTitleInput?.focus();
  };

  editTitleInput?.addEventListener("input", () => {
    if (editTitleInput.value.trim()) {
      setFieldError(editTitleInput, editTitleError, "");
    }
  });

  editCloseBtn?.addEventListener("click", closeEditModal);
  editCancelBtn?.addEventListener("click", closeEditModal);

  editDialog?.addEventListener("click", (event) => {
    if (event.target === editDialog) {
      closeEditModal();
    }
  });

  editDialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeEditModal();
  });

  editForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = editIdInput?.value || "";

    const result = store.updateTask(id, {
      title: editTitleInput?.value ?? "",
      notes: editNotesInput?.value ?? "",
      priority: editPrioritySelect?.value ?? "medium",
      category: editCategorySelect?.value ?? "Engineering",
      dueDate: editDueDateInput?.value ?? "",
    });

    if (!result.ok) {
      setFieldError(editTitleInput, editTitleError, result.error);
      editTitleInput?.focus();
      return;
    }

    closeEditModal();
    announce(`Updated "${result.task.title}".`);
  });

  // Event delegation on Task List for Toggle, Edit & Delete
  const taskList = document.getElementById("task-list");

  taskList?.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.classList.contains("task-checkbox")) return;

    const item = target.closest(".task-item");
    const taskId = item?.getAttribute("data-task-id");
    if (!taskId) return;

    const updated = store.toggleTask(taskId);
    if (updated) {
      announce(
        updated.completed
          ? `Marked "${updated.title}" completed.`
          : `Marked "${updated.title}" active.`,
      );
    }
  });

  taskList?.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const actionBtn = target.closest("button[data-action]");
    if (!actionBtn) return;

    const item = actionBtn.closest(".task-item");
    const taskId = item?.getAttribute("data-task-id");
    if (!taskId) return;

    const action = actionBtn.getAttribute("data-action");
    if (action === "edit") {
      const task = store.getTaskById(taskId);
      openEditModal(task, actionBtn);
    } else if (action === "delete") {
      const removed = store.deleteTask(taskId);
      if (removed) {
        announce(`Deleted "${removed.title}".`);
      }
    }
  });

  // Filters, Search, Sort & Bulk Actions
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.getAttribute("data-filter") || "all";
      store.setFilter(filter);
    });
  });

  const searchInput = document.getElementById("task-search");
  searchInput?.addEventListener("input", () => {
    store.setSearchQuery(searchInput.value);
  });

  const sortSelect = document.getElementById("task-sort");
  sortSelect?.addEventListener("change", () => {
    store.setSortBy(sortSelect.value);
  });

  const loadSamplesBtn = document.getElementById("load-samples-btn");
  loadSamplesBtn?.addEventListener("click", () => {
    const added = store.loadSampleTasks();
    announce(
      added > 0 ? `Loaded ${added} sample tasks.` : "Sample tasks are already in your list.",
    );
  });

  const clearCompletedBtn = document.getElementById("clear-completed-btn");
  clearCompletedBtn?.addEventListener("click", () => {
    const removed = store.clearCompleted();
    if (removed > 0) {
      announce(`Cleared ${removed} completed task${removed === 1 ? "" : "s"}.`);
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapTaskManager);
} else {
  bootstrapTaskManager();
}
