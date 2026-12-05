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
  initKineticAndParallax();
}

/**
 * Progressive parallax scroll depth, reading progress bar, kinetic role ticker,
 * scroll-triggered chapter reveals, and interactive card pointer effects.
 */
function initKineticAndParallax() {
  const prefersReduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll-linked CSS custom properties (--scroll-y, --scroll-progress)
  if (!prefersReduced && typeof window.requestAnimationFrame === "function") {
    let ticking = false;
    const updateScrollVars = () => {
      const y = window.scrollY || 0;
      const docHeight =
        (document.documentElement?.scrollHeight || 1) - (window.innerHeight || 1);
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      document.documentElement.style.setProperty("--scroll-y", y.toFixed(1));
      document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateScrollVars);
          ticking = true;
        }
      },
      { passive: true },
    );
    updateScrollVars();
  }

  // Kinetic Role Phrase Cycling
  const roleEl = document.getElementById("kinetic-role");
  const roles = [
    "Full-Stack Development",
    "Responsive UI Architecture",
    "Applied Machine Learning",
    "Interactive Web Systems",
  ];
  if (roleEl && !prefersReduced && typeof window.setInterval === "function") {
    let idx = 0;
    window.setInterval(() => {
      idx = (idx + 1) % roles.length;
      roleEl.classList.add("is-switching");
      window.setTimeout(() => {
        roleEl.textContent = roles[idx];
        roleEl.classList.remove("is-switching");
      }, 220);
    }, 3200);
  }

  // Scroll-Reveal Choreography via IntersectionObserver
  const revealTargets = Array.from(
    document.querySelectorAll(
      ".section-header, .highlight-card, .skill-card, .project-card, .contact-card",
    ),
  );
  if (
    !prefersReduced &&
    "IntersectionObserver" in window &&
    revealTargets.length > 0
  ) {
    revealTargets.forEach((el, index) => {
      el.classList.add("reveal-item");
      el.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // Interactive Pointer Spotlight & Subtle 3D Tilt on Desktop
  if (!prefersReduced) {
    document.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
      });
    });

    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        if (window.innerWidth < 1024) return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapPortfolio);
} else {
  bootstrapPortfolio();
}
