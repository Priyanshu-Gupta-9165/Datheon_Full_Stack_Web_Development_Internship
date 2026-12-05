/**
 * Pure DOM rendering layer driven by TaskFlow state snapshots.
 */

const PRIORITY_LABELS = {
  high: "High Priority",
  medium: "Medium Priority",
  low: "Low Priority",
};

/**
 * Creates a single task list item element safely via DOM APIs.
 * @param {object} task
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = `task-item${task.completed ? " is-completed" : ""}`;
  li.dataset.taskId = task.id;

  const topRow = document.createElement("div");
  topRow.className = "task-item-top";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute(
    "aria-label",
    task.completed ? `Mark "${task.title}" as active` : `Mark "${task.title}" as completed`,
  );

  const mainCol = document.createElement("div");
  mainCol.className = "task-main";

  const titleEl = document.createElement("h3");
  titleEl.className = "task-title";
  titleEl.textContent = task.title;
  mainCol.appendChild(titleEl);

  if (task.notes) {
    const notesEl = document.createElement("p");
    notesEl.className = "task-notes";
    notesEl.textContent = task.notes;
    mainCol.appendChild(notesEl);
  }

  topRow.append(checkbox, mainCol);

  const bottomRow = document.createElement("div");
  bottomRow.className = "task-item-bottom";

  const meta = document.createElement("div");
  meta.className = "task-meta";

  const priorityBadge = document.createElement("span");
  priorityBadge.className = `meta-pill priority-${task.priority}`;
  priorityBadge.textContent = PRIORITY_LABELS[task.priority] || "Medium Priority";

  const categoryBadge = document.createElement("span");
  categoryBadge.className = "meta-pill category-pill";
  categoryBadge.textContent = task.category;

  meta.append(priorityBadge, categoryBadge);

  if (task.dueDate) {
    const dateBadge = document.createElement("span");
    dateBadge.className = "meta-pill date-pill";
    dateBadge.textContent = `Due: ${task.dueDate}`;
    meta.appendChild(dateBadge);
  }

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "task-action-btn task-action-edit";
  editBtn.dataset.action = "edit";
  editBtn.textContent = "Edit";
  editBtn.setAttribute("aria-label", `Edit "${task.title}"`);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "task-action-btn task-action-delete";
  deleteBtn.dataset.action = "delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.setAttribute("aria-label", `Delete "${task.title}"`);

  actions.append(editBtn, deleteBtn);
  bottomRow.append(meta, actions);
  li.append(topRow, bottomRow);

  return li;
}

/**
 * Projects a complete state snapshot onto the dashboard DOM.
 * @param {object} snapshot
 */
export function renderDashboard(snapshot) {
  const { visibleTasks, stats, filter, searchQuery } = snapshot;

  const statTotal = document.getElementById("stat-total");
  const statActive = document.getElementById("stat-active");
  const statCompleted = document.getElementById("stat-completed");
  const statRate = document.getElementById("stat-rate");
  const progressBar = document.getElementById("completion-progressbar");
  const progressFill = document.getElementById("progress-fill");

  if (statTotal) statTotal.textContent = String(stats.total);
  if (statActive) statActive.textContent = String(stats.active);
  if (statCompleted) statCompleted.textContent = String(stats.completed);
  if (statRate) statRate.textContent = `${stats.completionRate}%`;
  if (progressBar) progressBar.setAttribute("aria-valuenow", String(stats.completionRate));
  if (progressFill) progressFill.style.width = `${stats.completionRate}%`;

  // Update filter badges & active state
  const countAll = document.getElementById("count-all");
  const countActive = document.getElementById("count-active");
  const countCompleted = document.getElementById("count-completed");

  if (countAll) countAll.textContent = String(stats.total);
  if (countActive) countActive.textContent = String(stats.active);
  if (countCompleted) countCompleted.textContent = String(stats.completed);

  document.querySelectorAll(".filter-tab").forEach((tab) => {
    const isCurrent = tab.getAttribute("data-filter") === filter;
    tab.classList.toggle("is-active", isCurrent);
    tab.setAttribute("aria-pressed", String(isCurrent));
  });

  const clearBtn = document.getElementById("clear-completed-btn");
  if (clearBtn) {
    clearBtn.disabled = stats.completed === 0;
  }

  // Render task list or empty state
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const emptyTitle = document.getElementById("empty-title");
  const emptyDesc = document.getElementById("empty-desc");

  if (!taskList) return;

  taskList.replaceChildren(...visibleTasks.map(createTaskElement));

  if (emptyState) {
    const isEmpty = visibleTasks.length === 0;
    emptyState.hidden = !isEmpty;

    if (isEmpty && emptyTitle && emptyDesc) {
      if (stats.total === 0) {
        emptyTitle.textContent = "No tasks yet";
        emptyDesc.textContent =
          "Create your first task using the form or load sample tasks to test CRUD controls.";
      } else if (searchQuery.trim()) {
        emptyTitle.textContent = "No matching tasks";
        emptyDesc.textContent = `No tasks match "${searchQuery.trim()}" under the current filter.`;
      } else {
        emptyTitle.textContent =
          filter === "completed" ? "No completed tasks yet" : "All tasks are completed";
        emptyDesc.textContent =
          filter === "completed"
            ? "Check off an active task to see completed items here."
            : "Great work! Switch to All or Completed to review finished tasks.";
      }
    }
  }
}
