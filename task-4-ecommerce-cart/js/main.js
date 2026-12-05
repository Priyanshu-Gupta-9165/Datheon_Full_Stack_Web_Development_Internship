/**
 * DevGear Store entry point: wires catalog filters, cart store, slide-out drawer,
 * promo codes, simulated checkout, and theme persistence.
 */

import { createStore } from "./cartStore.js";
import { createCartDrawer } from "./drawer.js";
import { renderStorefront } from "./render.js";

const THEME_STORAGE_KEY = "devgear-theme";
const THEME_COLORS = { dark: "#0b0f17", light: "#f8fafc" };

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

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLORS[safeTheme]);

    if (toggleBtn) {
      const next = safeTheme === "dark" ? "light" : "dark";
      toggleBtn.setAttribute("aria-pressed", String(safeTheme === "dark"));
      toggleBtn.setAttribute("aria-label", `Switch to ${next} mode`);
      const label = toggleBtn.querySelector(".theme-label");
      if (label) label.textContent = next === "light" ? "Light" : "Dark";
    }
  };

  let saved = "";
  try {
    saved = window.localStorage.getItem(THEME_STORAGE_KEY) || "";
  } catch {
    saved = "";
  }

  applyTheme(saved === "light" || saved === "dark" ? saved : getPreferred());

  toggleBtn?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors.
    }
  });
}

function createToastAnnouncer() {
  const toastEl = document.getElementById("store-toast");
  let timerId = null;

  return (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    if (timerId !== null) window.clearTimeout(timerId);
    timerId = window.setTimeout(() => {
      toastEl.textContent = "";
    }, 2800);
  };
}

function bootstrapStorefront() {
  initTheme();

  const store = createStore();
  const drawer = createCartDrawer();
  const notifyToast = createToastAnnouncer();

  store.subscribe(renderStorefront);
  renderStorefront(store.getSnapshot());

  // Catalog Filters, Search & Sort
  const categoryTabs = document.getElementById("category-tabs");
  const searchInput = document.getElementById("product-search");
  const sortSelect = document.getElementById("product-sort");
  const resetFiltersBtn = document.getElementById("reset-filters-btn");

  categoryTabs?.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const pill = target.closest(".filter-pill");
    if (!pill) return;
    store.setCategory(pill.getAttribute("data-category") || "All");
  });

  searchInput?.addEventListener("input", () => {
    store.setSearchQuery(searchInput.value);
  });

  sortSelect?.addEventListener("change", () => {
    store.setSortBy(sortSelect.value);
  });

  resetFiltersBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "featured";
    store.resetCatalogFilters();
  });

  // Add to Cart delegation
  const productGrid = document.getElementById("product-grid");
  productGrid?.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const addBtn = target.closest('button[data-action="add"]');
    if (!addBtn) return;

    const productId = addBtn.getAttribute("data-product-id");
    if (!productId) return;

    const added = store.addItem(productId);
    if (added) {
      notifyToast(`Added "${added.title}" to cart.`);
      const badge = document.getElementById("cart-badge");
      if (badge) {
        badge.classList.remove("is-bumping");
        void badge.offsetWidth;
        badge.classList.add("is-bumping");
      }
    }
  });

  // Cart Drawer Triggers & Item Actions
  const cartTrigger = document.getElementById("cart-trigger");
  const browseBtn = document.getElementById("browse-catalog-btn");
  const cartItemsList = document.getElementById("cart-items-list");
  const clearCartBtn = document.getElementById("clear-cart-btn");

  cartTrigger?.addEventListener("click", () => {
    drawer.open();
  });

  browseBtn?.addEventListener("click", () => {
    drawer.close();
  });

  cartItemsList?.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const btn = target.closest("button[data-action]");
    if (!btn) return;

    const productId = btn.getAttribute("data-product-id");
    if (!productId) return;

    const action = btn.getAttribute("data-action");
    if (action === "increment") store.incrementItem(productId);
    else if (action === "decrement") store.decrementItem(productId);
    else if (action === "remove") store.removeItem(productId);
  });

  clearCartBtn?.addEventListener("click", () => {
    store.clearCart();
  });

  // Promo Code Handling
  const promoForm = document.getElementById("promo-form");
  const promoInput = document.getElementById("promo-input");
  const promoFeedback = document.getElementById("promo-feedback");
  const removePromoBtn = document.getElementById("remove-promo-btn");

  const showPromoMessage = (msg, isError = false) => {
    if (!promoFeedback) return;
    promoFeedback.textContent = msg;
    promoFeedback.classList.toggle("is-error", isError);
    promoFeedback.hidden = !msg;
  };

  promoForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const res = store.applyPromoCode(promoInput?.value ?? "");
    if (!res.ok) {
      showPromoMessage(res.error, true);
      return;
    }
    showPromoMessage(res.message, false);
  });

  removePromoBtn?.addEventListener("click", () => {
    store.removePromoCode();
    if (promoInput) promoInput.value = "";
    showPromoMessage("Promo code removed.", false);
  });

  // Simulated Checkout Flow
  const proceedBtn = document.getElementById("proceed-checkout-btn");
  const backToCartBtn = document.getElementById("back-to-cart-btn");
  const checkoutForm = document.getElementById("checkout-form");
  const customerName = document.getElementById("customer-name");
  const customerEmail = document.getElementById("customer-email");
  const customerAddress = document.getElementById("customer-address");
  const checkoutError = document.getElementById("checkout-error");
  const continueBtn = document.getElementById("continue-shopping-btn");

  proceedBtn?.addEventListener("click", () => {
    showPromoMessage("");
    store.setDrawerView("checkout");
    customerName?.focus();
  });

  backToCartBtn?.addEventListener("click", () => {
    if (checkoutError) checkoutError.hidden = true;
    store.setDrawerView("cart");
  });

  checkoutForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const res = store.submitOrder({
      name: customerName?.value ?? "",
      email: customerEmail?.value ?? "",
      address: customerAddress?.value ?? "",
    });

    if (!res.ok) {
      if (checkoutError) {
        checkoutError.textContent = res.error;
        checkoutError.hidden = false;
      }
      return;
    }

    if (checkoutError) checkoutError.hidden = true;
    checkoutForm.reset();
    if (promoInput) promoInput.value = "";
  });

  continueBtn?.addEventListener("click", () => {
    store.setDrawerView("cart");
    drawer.close();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapStorefront);
} else {
  bootstrapStorefront();
}

