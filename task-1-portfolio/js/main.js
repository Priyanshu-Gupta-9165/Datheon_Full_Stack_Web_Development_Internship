/**
 * Application entry point: renders Featured Projects and initializes interactive modules.
 */

import { PROJECTS } from "./data.js";
import { createProjectModal } from "./modal.js";
import { initNavigation } from "./navigation.js";
import { initThemeToggle } from "./theme.js";

/**
 * Builds an accessible project card DOM element.
 * @param {object} project
 * @param {(project: object, triggerEl: HTMLElement) => void} onOpenModal
 * @returns {HTMLElement}
 */
function createProjectCard(project, onOpenModal) {
  const card = document.createElement("article");
  card.className = "project-card";

  // Top banner
  const banner = document.createElement("div");
  banner.className = "project-banner";

  const category = document.createElement("span");
  category.className = "project-category";
  category.textContent = project.category;

  const badge = document.createElement("span");
  badge.className = "project-metric-pill";
  badge.textContent = project.metricBadge;

  banner.append(category, badge);

  // Body content
  const body = document.createElement("div");
  body.className = "project-body";

  const title = document.createElement("h3");
  title.className = "project-title";
  title.textContent = project.title;

  const summary = document.createElement("p");
  summary.className = "project-summary";
  summary.textContent = project.summary;

  const stackList = document.createElement("ul");
  stackList.className = "project-stack";
  stackList.setAttribute("aria-label", `${project.title} technology stack`);

  project.stack.forEach((tech) => {
    const item = document.createElement("li");
    item.className = "stack-pill";
    item.textContent = tech;
    stackList.appendChild(item);
  });

  // Actions
  const actions = document.createElement("div");
  actions.className = "project-actions";

  const detailsBtn = document.createElement("button");
  detailsBtn.type = "button";
  detailsBtn.className = "btn btn-primary project-detail-btn";
  detailsBtn.textContent = "View Details";
  detailsBtn.setAttribute("aria-label", `View details for ${project.title}`);
  detailsBtn.addEventListener("click", () => onOpenModal(project, detailsBtn));

  const repoLink = document.createElement("a");
  repoLink.className = "project-ext-link";
  repoLink.href = project.repoUrl;
  repoLink.target = "_blank";
  repoLink.rel = "noopener noreferrer";
  repoLink.textContent = "GitHub";
  repoLink.setAttribute("aria-label", `Open ${project.title} on GitHub`);

  actions.append(detailsBtn);

  if (project.liveUrl) {
    const liveLink = document.createElement("a");
    liveLink.className = "project-ext-link";
    liveLink.href = project.liveUrl;
    liveLink.textContent = "Live";
    liveLink.setAttribute("aria-label", `Open live demo for ${project.title}`);
    actions.append(liveLink);
  }

  actions.append(repoLink);
  body.append(title, summary, stackList, actions);
  card.append(banner, body);

  return card;
}

/**
 * Renders all featured project cards into #projects-grid.
 * @param {{ open: (project: object, triggerEl?: HTMLElement | null) => void }} modalController
 */
function renderProjects(modalController) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  grid.replaceChildren();
  PROJECTS.forEach((project) => {
    const card = createProjectCard(project, (selectedProject, triggerEl) => {
      modalController.open(selectedProject, triggerEl);
    });
    grid.appendChild(card);
  });
}

/**
 * Initializes interactive category filtering for the Skills Grid.
 */
function initSkillFilters() {
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const skillCards = Array.from(document.querySelectorAll(".skill-card"));
  if (filterButtons.length === 0 || skillCards.length === 0) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter") || "all";

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      skillCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });
}

/**
 * Wires up one-click email copying with accessible live region status updates.
 */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const statusEl = document.getElementById("copy-status");
  if (!copyBtn || !statusEl) return;

  let resetTimerId = null;

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.getAttribute("data-email") || "anshugupta6320@gmail.com";

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(email);
      } else {
        const helper = document.createElement("textarea");
        helper.value = email;
        helper.setAttribute("readonly", "");
        helper.style.position = "absolute";
        helper.style.left = "-9999px";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }

      statusEl.textContent = `Copied ${email} to clipboard.`;
    } catch {
      statusEl.textContent = `Copy unavailable — reach me at ${email}.`;
    }

    if (resetTimerId !== null) {
      window.clearTimeout(resetTimerId);
    }
    resetTimerId = window.setTimeout(() => {
      statusEl.textContent = "";
    }, 3500);
  });
}

/**
 * Bootstraps all UI modules once DOM content is ready.
 */
function bootstrapPortfolio() {
  const themeToggle = document.getElementById("theme-toggle");
  const modalController = createProjectModal();

  initThemeToggle(themeToggle);
  initNavigation();
  initSkillFilters();
  renderProjects(modalController);
  initCopyEmail();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapPortfolio);
} else {
  bootstrapPortfolio();
}
