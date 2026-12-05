/**
 * Accessible slide-out Cart Drawer controller with focus trapping & Escape/backdrop dismissal.
 */

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export function createCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const triggerBtn = document.getElementById("cart-trigger");
  const closeBtn = document.getElementById("drawer-close-btn");

  const isOpen = () => Boolean(drawer && drawer.classList.contains("is-open"));

  const open = () => {
    if (!drawer || isOpen()) return;

    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    if (backdrop) backdrop.hidden = false;
    triggerBtn?.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");

    closeBtn?.focus();
  };

  const close = () => {
    if (!drawer || !isOpen()) return;

    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (backdrop) backdrop.hidden = true;
    triggerBtn?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");

    triggerBtn?.focus();
  };

  closeBtn?.addEventListener("click", close);
  backdrop?.addEventListener("click", close);

  document.addEventListener("keydown", (event) => {
    if (!isOpen()) return;

    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key !== "Tab" || !drawer) return;

    const focusables = Array.from(drawer.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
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

  return { open, close, isOpen };
}

