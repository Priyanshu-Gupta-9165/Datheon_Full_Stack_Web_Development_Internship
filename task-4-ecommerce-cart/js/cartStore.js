/**
 * Centralized state store for product discovery, cart operations, promo discounts,
 * exact integer-paise INR totals, and localStorage persistence.
 */

import { PRODUCT_MAP, PRODUCTS, formatInr } from "./products.js";

export const CART_STORAGE_KEY = "datheon-devgear-cart-v1";
export const TAX_RATE = 0.18;
export const FREE_SHIPPING_THRESHOLD_PAISE = 500000; // ₹5,000.00
export const STANDARD_SHIPPING_PAISE = 19900; // ₹199.00

const PROMO_RULES = {
  DEV10: {
    code: "DEV10",
    label: "DEV10 (10% off)",
    computeDiscount: (subtotalPaise) => Math.round(subtotalPaise * 0.1),
    validate: () => ({ ok: true }),
  },
  SAVE500: {
    code: "SAVE500",
    label: "SAVE500 (\u20B9500 off \u20B94,000+)",
    computeDiscount: (subtotalPaise) => Math.min(subtotalPaise, 50000),
    validate: (subtotalPaise) =>
      subtotalPaise >= 400000
        ? { ok: true }
        : { ok: false, error: "SAVE500 requires a subtotal of at least \u20B94,000.00." },
  },
};

function loadPersistedCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return { items: [], promoCode: "" };

    const parsed = JSON.parse(raw);
    const rawItems = Array.isArray(parsed?.items) ? parsed.items : [];
    const items = [];

    rawItems.forEach((entry) => {
      if (!entry || typeof entry !== "object") return;
      const product = PRODUCT_MAP.get(entry.productId);
      const qty = Number.parseInt(entry.quantity, 10);
      if (!product || !Number.isInteger(qty) || qty <= 0) return;
      items.push({ productId: product.id, quantity: Math.min(qty, 99) });
    });

    const promoCode =
      typeof parsed?.promoCode === "string" && PROMO_RULES[parsed.promoCode]
        ? parsed.promoCode
        : "";

    return { items, promoCode };
  } catch {
    return { items: [], promoCode: "" };
  }
}

function savePersistedCart(items, promoCode) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ items, promoCode }));
  } catch {
    // Ignore storage restrictions gracefully.
  }
}

/**
 * Computes exact integer-paise INR cart breakdown from cart entries and promo code.
 */
export function calculateCartSummary(items, promoCode = "") {
  const detailedItems = items
    .map((entry) => {
      const product = PRODUCT_MAP.get(entry.productId);
      if (!product) return null;
      return {
        ...product,
        quantity: entry.quantity,
        lineTotalPaise: product.pricePaise * entry.quantity,
      };
    })
    .filter(Boolean);

  const totalItems = detailedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalPaise = detailedItems.reduce((sum, item) => sum + item.lineTotalPaise, 0);

  let activePromo = "";
  let promoLabel = "";
  let discountPaise = 0;

  if (promoCode && PROMO_RULES[promoCode] && subtotalPaise > 0) {
    const rule = PROMO_RULES[promoCode];
    if (rule.validate(subtotalPaise).ok) {
      activePromo = rule.code;
      promoLabel = rule.label;
      discountPaise = rule.computeDiscount(subtotalPaise);
    }
  }

  const discountedSubtotalPaise = Math.max(0, subtotalPaise - discountPaise);
  const shippingPaise =
    subtotalPaise === 0 || discountedSubtotalPaise >= FREE_SHIPPING_THRESHOLD_PAISE
      ? 0
      : STANDARD_SHIPPING_PAISE;
  const taxPaise = Math.round(discountedSubtotalPaise * TAX_RATE);
  const grandTotalPaise = discountedSubtotalPaise + shippingPaise + taxPaise;

  const amountToFreeShippingPaise = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_PAISE - discountedSubtotalPaise,
  );
  const shippingProgressPct =
    subtotalPaise === 0
      ? 0
      : Math.min(100, Math.round((discountedSubtotalPaise / FREE_SHIPPING_THRESHOLD_PAISE) * 100));

  return {
    items: detailedItems,
    totalItems,
    subtotalPaise,
    discountPaise,
    shippingPaise,
    taxPaise,
    grandTotalPaise,
    activePromo,
    promoLabel,
    amountToFreeShippingPaise,
    shippingProgressPct,
  };
}

export function createStore({
  loadFn = loadPersistedCart,
  saveFn = savePersistedCart,
} = {}) {
  const initial = loadFn();

  const state = {
    items: initial.items,
    promoCode: initial.promoCode,
    category: "All",
    searchQuery: "",
    sortBy: "featured",
    drawerView: "cart",
    lastOrder: null,
  };

  const listeners = new Set();

  const getVisibleProducts = () => {
    const query = state.searchQuery.trim().toLowerCase();
    const filtered = PRODUCTS.filter((product) => {
      if (state.category !== "All" && product.category !== state.category) return false;
      if (!query) return true;
      const hay = `${product.title} ${product.description} ${product.category}`.toLowerCase();
      return hay.includes(query);
    });

    if (state.sortBy === "price-asc") {
      return [...filtered].sort((a, b) => a.pricePaise - b.pricePaise);
    }
    if (state.sortBy === "price-desc") {
      return [...filtered].sort((a, b) => b.pricePaise - a.pricePaise);
    }
    if (state.sortBy === "rating") {
      return [...filtered].sort((a, b) => b.rating - a.rating);
    }
    return filtered;
  };

  const getQuantityMap = () => new Map(state.items.map((item) => [item.productId, item.quantity]));

  const getSnapshot = () => ({
    visibleProducts: getVisibleProducts(),
    quantityMap: getQuantityMap(),
    summary: calculateCartSummary(state.items, state.promoCode),
    category: state.category,
    searchQuery: state.searchQuery,
    sortBy: state.sortBy,
    drawerView: state.drawerView,
    lastOrder: state.lastOrder,
  });

  const notify = () => {
    const snapshot = getSnapshot();
    listeners.forEach((listener) => listener(snapshot));
  };

  const commitCart = (nextItems, nextPromo = state.promoCode) => {
    state.items = nextItems;
    state.promoCode = nextPromo;
    if (state.items.length === 0 && state.drawerView === "checkout") {
      state.drawerView = "cart";
    }
    saveFn(state.items, state.promoCode);
    notify();
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    getSnapshot,

    addItem(productId) {
      const product = PRODUCT_MAP.get(productId);
      if (!product) return null;

      if (state.drawerView === "confirmation") {
        state.drawerView = "cart";
      }

      const existing = state.items.find((i) => i.productId === productId);
      const nextItems = existing
        ? state.items.map((i) =>
            i.productId === productId ? { ...i, quantity: Math.min(99, i.quantity + 1) } : i,
          )
        : [...state.items, { productId, quantity: 1 }];

      commitCart(nextItems);
      return product;
    },

    incrementItem(productId) {
      const nextItems = state.items.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.min(99, i.quantity + 1) } : i,
      );
      commitCart(nextItems);
    },

    decrementItem(productId) {
      const nextItems = state.items
        .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      commitCart(nextItems);
    },

    removeItem(productId) {
      const nextItems = state.items.filter((i) => i.productId !== productId);
      commitCart(nextItems);
    },

    clearCart() {
      state.drawerView = "cart";
      commitCart([], "");
    },

    applyPromoCode(rawCode) {
      const code = String(rawCode || "").trim().toUpperCase();
      if (!code) {
        return { ok: false, error: "Enter a promo code (e.g. DEV10)." };
      }

      const rule = PROMO_RULES[code];
      if (!rule) {
        return { ok: false, error: `Unknown promo code "${code}". Try DEV10 or SAVE500.` };
      }

      const { subtotalPaise } = calculateCartSummary(state.items, "");
      const check = rule.validate(subtotalPaise);
      if (!check.ok) {
        return check;
      }

      commitCart(state.items, rule.code);
      return { ok: true, message: `Applied ${rule.label}!` };
    },

    removePromoCode() {
      commitCart(state.items, "");
    },

    setCategory(category) {
      state.category = category || "All";
      notify();
    },

    setSearchQuery(query) {
      state.searchQuery = String(query || "");
      notify();
    },

    setSortBy(sortBy) {
      state.sortBy = sortBy || "featured";
      notify();
    },

    resetCatalogFilters() {
      state.category = "All";
      state.searchQuery = "";
      state.sortBy = "featured";
      notify();
    },

    setDrawerView(view) {
      state.drawerView = view;
      notify();
    },

    submitOrder({ name, email, address }) {
      const cleanName = String(name || "").trim();
      const cleanEmail = String(email || "").trim();
      const cleanAddress = String(address || "").trim();

      if (!cleanName || !cleanEmail || !cleanAddress) {
        return { ok: false, error: "Please complete all shipping fields to place your order." };
      }
      if (!cleanEmail.includes("@")) {
        return { ok: false, error: "Please enter a valid email address." };
      }

      const summary = calculateCartSummary(state.items, state.promoCode);
      if (summary.totalItems === 0) {
        return { ok: false, error: "Your cart is empty." };
      }

      const orderRef = `DG-${Date.now().toString(36).toUpperCase()}`;
      state.lastOrder = {
        ref: orderRef,
        customerName: cleanName,
        totalItems: summary.totalItems,
        grandTotalFormatted: formatInr(summary.grandTotalPaise),
      };
      state.drawerView = "confirmation";
      commitCart([], "");
      return { ok: true, order: state.lastOrder };
    },
  };
}
