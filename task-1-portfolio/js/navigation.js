/**
 * Responsive mobile hamburger drawer, smooth section scrolling, and active link tracking.
 */

const DESKTOP_BREAKPOINT_PX = 768;

/**
 * Initializes header navigation behavior and active section highlighting.
 */
export function initNavigation() {
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  const setMenuOpen = (isOpen, { restoreFocus = false } = {}) => {
    if (!navToggle || !primaryNav) return;

    primaryNav.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu",
    );

    if (!isOpen && restoreFocus) {
      navToggle.focus();
    }
  };

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const currentlyOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    document.addEventListener("click", (event) => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      if (!isOpen) return;

      const target = event.target;
      if (target instanceof Node && !primaryNav.contains(target) && !navToggle.contains(target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false, { restoreFocus: true });
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= DESKTOP_BREAKPOINT_PX) {
        setMenuOpen(false);
      }
    });
  }

  // Smooth scrolling for all same-page anchor links
  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const targetId = href.slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      event.preventDefault();
      setMenuOpen(false);

      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });

      if (window.history && typeof window.history.pushState === "function") {
        window.history.pushState(null, "", href);
      }
    });
  });

  // Active section tracking with IntersectionObserver
  const trackedSections = Array.from(document.querySelectorAll("main section[id]"));
  if (!("IntersectionObserver" in window) || trackedSections.length === 0 || navLinks.length === 0) {
    return;
  }

  const setActiveNav = (activeId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    },
    {
      rootMargin: "-30% 0px -55% 0px",
      threshold: 0,
    },
  );

  trackedSections.forEach((section) => observer.observe(section));
}
