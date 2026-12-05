/**
 * Pure DOM rendering layer driven by DevGear store snapshots.
 */

import { formatCents } from "./products.js";

function createProductCard(product, qtyInCart) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.dataset.productId = product.id;

  const media = document.createElement("div");
  media.className = "product-media";

  const img = document.createElement("img");
  img.className = "product-img";
  img.src = product.image;
  img.alt = product.title;
  img.width = 320;
  img.height = 180;
  img.loading = "lazy";

  const catBadge = document.createElement("span");
  catBadge.className = "product-cat-badge";
  catBadge.textContent = product.category;

  media.append(img, catBadge);

  const body = document.createElement("div");
  body.className = "product-body";

  const metaTop = document.createElement("div");
  metaTop.className = "product-meta-top";

  const rating = document.createElement("span");
  rating.className = "product-rating";
  rating.textContent = `★ ${product.rating.toFixed(1)}`;
  metaTop.appendChild(rating);

  if (qtyInCart > 0) {
    const inCart = document.createElement("span");
    inCart.className = "in-cart-pill";
    inCart.textContent = `In cart: ${qtyInCart}`;
    metaTop.appendChild(inCart);
  }

  const title = document.createElement("h3");
  title.className = "product-title";
  title.textContent = product.title;

  const desc = document.createElement("p");
  desc.className = "product-desc";
  desc.textContent = product.description;

  const footer = document.createElement("div");
  footer.className = "product-footer";

  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatCents(product.priceCents);

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "btn btn-primary btn-sm";
  addBtn.dataset.action = "add";
  addBtn.dataset.productId = product.id;
  addBtn.textContent = qtyInCart > 0 ? "Add Another" : "Add to Cart";
  addBtn.setAttribute("aria-label", `Add ${product.title} to cart`);

  footer.append(price, addBtn);
  body.append(metaTop, title, desc, footer);
  card.append(media, body);

  return card;
}

function createCartItemElement(item) {
  const li = document.createElement("li");
  li.className = "cart-item";
  li.dataset.productId = item.id;

  const img = document.createElement("img");
  img.className = "cart-item-img";
  img.src = item.image;
  img.alt = item.title;

  const info = document.createElement("div");
  info.className = "cart-item-info";

  const top = document.createElement("div");
  top.className = "cart-item-top";

  const title = document.createElement("h3");
  title.className = "cart-item-title";
  title.textContent = item.title;

  const unit = document.createElement("span");
  unit.className = "cart-item-unit";
  unit.textContent = `${formatCents(item.priceCents)} ea`;

  top.append(title, unit);

  const bottom = document.createElement("div");
  bottom.className = "cart-item-bottom";

  const qtyWrap = document.createElement("div");
  qtyWrap.className = "qty-controls";

  const decBtn = document.createElement("button");
  decBtn.type = "button";
  decBtn.className = "qty-btn";
  decBtn.dataset.action = "decrement";
  decBtn.dataset.productId = item.id;
  decBtn.textContent = "−";
  decBtn.setAttribute("aria-label", `Decrease quantity of ${item.title}`);

  const qtyVal = document.createElement("span");
  qtyVal.className = "qty-value";
  qtyVal.textContent = String(item.quantity);

  const incBtn = document.createElement("button");
  incBtn.type = "button";
  incBtn.className = "qty-btn";
  incBtn.dataset.action = "increment";
  incBtn.dataset.productId = item.id;
  incBtn.textContent = "+";
  incBtn.setAttribute("aria-label", `Increase quantity of ${item.title}`);

  qtyWrap.append(decBtn, qtyVal, incBtn);

  const right = document.createElement("div");
  right.className = "cart-line-right";

  const lineTotal = document.createElement("span");
  lineTotal.className = "cart-line-total";
  lineTotal.textContent = formatCents(item.lineTotalCents);

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "remove-item-btn";
  removeBtn.dataset.action = "remove";
  removeBtn.dataset.productId = item.id;
  removeBtn.textContent = "Remove";
  removeBtn.setAttribute("aria-label", `Remove ${item.title} from cart`);

  right.append(lineTotal, removeBtn);
  bottom.append(qtyWrap, right);
  info.append(top, bottom);
  li.append(img, info);

  return li;
}

export function renderStorefront(snapshot) {
  const { visibleProducts, quantityMap, summary, category, drawerView, lastOrder } = snapshot;

  // Update category tabs
  document.querySelectorAll(".filter-pill").forEach((pill) => {
    const active = pill.getAttribute("data-category") === category;
    pill.classList.toggle("is-active", active);
    pill.setAttribute("aria-pressed", String(active));
  });

  // Render product grid
  const grid = document.getElementById("product-grid");
  const countEl = document.getElementById("catalog-count");
  const emptyEl = document.getElementById("catalog-empty");

  if (countEl) {
    countEl.textContent = `Showing ${visibleProducts.length} product${visibleProducts.length === 1 ? "" : "s"}`;
  }

  if (grid) {
    grid.replaceChildren(
      ...visibleProducts.map((p) => createProductCard(p, quantityMap.get(p.id) || 0)),
    );
  }

  if (emptyEl) {
    emptyEl.hidden = visibleProducts.length > 0;
  }

  // Update header badge
  const cartBadge = document.getElementById("cart-badge");
  const cartTrigger = document.getElementById("cart-trigger");
  if (cartBadge) cartBadge.textContent = String(summary.totalItems);
  if (cartTrigger) {
    cartTrigger.setAttribute(
      "aria-label",
      `Open shopping cart, ${summary.totalItems} item${summary.totalItems === 1 ? "" : "s"}`,
    );
  }

  // Update drawer subtitle & shipping meter
  const drawerSub = document.getElementById("drawer-subtitle");
  if (drawerSub) {
    drawerSub.textContent = `${summary.totalItems} item${summary.totalItems === 1 ? "" : "s"} selected`;
  }

  const shippingMeter = document.getElementById("shipping-meter");
  const shippingText = document.getElementById("shipping-meter-text");
  const shippingFill = document.getElementById("shipping-fill");

  if (shippingMeter) {
    const showMeter = summary.totalItems > 0 && drawerView === "cart";
    shippingMeter.hidden = !showMeter;
    if (showMeter && shippingText && shippingFill) {
      shippingText.textContent =
        summary.amountToFreeShippingCents === 0
          ? "Free express shipping unlocked!"
          : `Add ${formatCents(summary.amountToFreeShippingCents)} more for free express shipping`;
      shippingFill.style.width = `${summary.shippingProgressPct}%`;
    }
  }

  // Drawer views: empty vs cart vs checkout vs confirmation
  const emptyCartEl = document.getElementById("cart-empty");
  const itemsListEl = document.getElementById("cart-items-list");
  const promoForm = document.getElementById("promo-form");
  const removePromoBtn = document.getElementById("remove-promo-btn");
  const checkoutForm = document.getElementById("checkout-form");
  const confirmBox = document.getElementById("order-confirmation");
  const confirmRef = document.getElementById("confirm-ref");
  const confirmSummary = document.getElementById("confirm-summary");
  const drawerFooter = document.getElementById("drawer-footer");

  const isConfirmation = drawerView === "confirmation" && lastOrder;
  const isCheckout = drawerView === "checkout" && summary.totalItems > 0;
  const isEmpty = summary.totalItems === 0 && !isConfirmation;

  if (emptyCartEl) emptyCartEl.hidden = !isEmpty;
  if (confirmBox) {
    confirmBox.hidden = !isConfirmation;
    if (isConfirmation && confirmRef && confirmSummary) {
      confirmRef.textContent = `Order Reference: ${lastOrder.ref}`;
      confirmSummary.textContent = `${lastOrder.customerName}, your simulated order of ${lastOrder.totalItems} item${lastOrder.totalItems === 1 ? "" : "s"} (${lastOrder.grandTotalFormatted}) has been recorded.`;
    }
  }

  if (itemsListEl) {
    itemsListEl.hidden = isEmpty || isCheckout || isConfirmation;
    itemsListEl.replaceChildren(...summary.items.map(createCartItemElement));
  }

  if (promoForm) promoForm.hidden = isEmpty || isCheckout || isConfirmation;
  if (removePromoBtn) removePromoBtn.hidden = !summary.activePromo;
  if (checkoutForm) checkoutForm.hidden = !isCheckout;
  if (drawerFooter) drawerFooter.hidden = isEmpty || isCheckout || isConfirmation;

  // Update summary totals
  const subtotalEl = document.getElementById("summary-subtotal");
  const discountRow = document.getElementById("summary-discount-row");
  const discountLabel = document.getElementById("summary-discount-label");
  const discountEl = document.getElementById("summary-discount");
  const shippingEl = document.getElementById("summary-shipping");
  const taxEl = document.getElementById("summary-tax");
  const totalEl = document.getElementById("summary-total");

  if (subtotalEl) subtotalEl.textContent = formatCents(summary.subtotalCents);
  if (discountRow) {
    discountRow.hidden = summary.discountCents === 0;
    if (discountLabel) discountLabel.textContent = `Discount (${summary.activePromo})`;
    if (discountEl) discountEl.textContent = `-${formatCents(summary.discountCents)}`;
  }
  if (shippingEl) {
    shippingEl.textContent =
      summary.shippingCents === 0 ? "Free" : formatCents(summary.shippingCents);
  }
  if (taxEl) taxEl.textContent = formatCents(summary.taxCents);
  if (totalEl) totalEl.textContent = formatCents(summary.grandTotalCents);
}

