/**
 * Accessible dynamic Project Detail Modal controller using native <dialog>.
 * Supports Escape closing, backdrop click closing, focus trapping, and focus restoration.
 */

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

/**
 * Creates and wires up the project modal controller.
 * @returns {{ open: (project: object, triggerEl?: HTMLElement | null) => void, close: () => void }}
 */
export function createProjectModal() {
  const dialog = document.getElementById("project-modal");
  const closePrimaryBtn = document.getElementById("modal-close");
  const closeSecondaryBtn = document.getElementById("modal-close-secondary");
  const categoryEl = document.getElementById("modal-category");
  const titleEl = document.getElementById("modal-title");
  const metricsEl = document.getElementById("modal-metrics");
  const summaryEl = document.getElementById("modal-summary");
  const architectureEl = document.getElementById("modal-architecture");
  const highlightsEl = document.getElementById("modal-highlights");
  const stackEl = document.getElementById("modal-stack");
  const repoLinkEl = document.getElementById("modal-repo-link");
  const liveLinkEl = document.getElementById("modal-live-link");

  let lastTriggerElement = null;

  const isOpen = () => Boolean(dialog && dialog.hasAttribute("open"));

  const populateModal = (project) => {
    if (!dialog) return;

    if (categoryEl) categoryEl.textContent = project.category;
    if (titleEl) titleEl.textContent = project.title;
    if (summaryEl) summaryEl.textContent = project.summary;
    if (architectureEl) architectureEl.textContent = project.architecture;

    if (metricsEl) {
      metricsEl.replaceChildren();
      (project.metrics ?? []).forEach((metric) => {
        const box = document.createElement("div");
        box.className = "modal-metric-box";

        const label = document.createElement("span");
        label.className = "modal-metric-label";
        label.textContent = metric.label;

        const value = document.createElement("span");
        value.className = "modal-metric-value";
        value.textContent = metric.value;

        box.append(label, value);
        metricsEl.appendChild(box);
      });
    }

    if (highlightsEl) {
      highlightsEl.replaceChildren();
      (project.highlights ?? []).forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        highlightsEl.appendChild(li);
      });
    }

    if (stackEl) {
      stackEl.replaceChildren();
      (project.stack ?? []).forEach((tech) => {
        const li = document.createElement("li");
        li.className = "stack-pill";
        li.textContent = tech;
        stackEl.appendChild(li);
      });
    }

    if (repoLinkEl) {
      repoLinkEl.href = project.repoUrl || "https://github.com/Priyanshu-Gupta-9165";
    }

    if (liveLinkEl) {
      if (project.liveUrl) {
        liveLinkEl.href = project.liveUrl;
        liveLinkEl.hidden = false;
      } else {
        liveLinkEl.removeAttribute("href");
        liveLinkEl.hidden = true;
      }
    }
  };

  const close = () => {
    if (!dialog || !isOpen()) return;

    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }

    document.body.classList.remove("modal-open");

    if (lastTriggerElement && typeof lastTriggerElement.focus === "function") {
      lastTriggerElement.focus();
    }
    lastTriggerElement = null;
  };

  const open = (project, triggerEl = null) => {
    if (!dialog || !project) return;

    lastTriggerElement =
      triggerEl ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    populateModal(project);

    if (typeof dialog.showModal === "function") {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      dialog.setAttribute("open", "");
    }

    document.body.classList.add("modal-open");
    closePrimaryBtn?.focus();
  };

  if (dialog) {
    closePrimaryBtn?.addEventListener("click", close);
    closeSecondaryBtn?.addEventListener("click", close);

    // Close when clicking outside the inner modal surface (on the <dialog> backdrop)
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        close();
      }
    });

    // Native Escape handling for <dialog>
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      close();
    });

    // Focus trap inside modal while open
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== "Tab") return;

      const focusables = Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el instanceof HTMLElement && !el.hidden && el.offsetParent !== null,
      );

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  return { open, close };
}
