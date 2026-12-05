# DevGear Store — E-Commerce Catalog & Shopping Cart (Task 4)

Task 4 deliverable for the **DATHEON Full-Stack Web Development Internship** (**ID:** `DT-2026-DLU7N`), built by **Priyanshu (Anshu) Gupta**.

## Live Links

- **Live Production URL:** <https://priyanshu-gupta-9165.github.io/Datheon_Full_Stack_Web_Development_Internship/task-4-ecommerce-cart/>
- **Source Repository:** <https://github.com/Priyanshu-Gupta-9165/Datheon_Full_Stack_Web_Development_Internship/tree/main/task-4-ecommerce-cart>

## Tech Stack

- **Markup:** Semantic HTML5 (`header`, `main`, `section`, `article`, `aside`, `footer`)
- **Styling:** Modular CSS3 (`tokens.css`, `base.css`, `layout.css`, `components.css`) with mobile-first Grid/Flexbox layouts, dark/light `[data-theme]` variables, and animated slide-out drawer transitions
- **Scripting:** Vanilla JavaScript (ES6+ Modules) with centralized cart state and exact integer-cent currency calculations
- **Persistence:** Browser `localStorage` (`datheon-devgear-cart-v1` and `devgear-theme`)

## Key Features

- **Product Discovery:** Responsive grid of 8 curated developer products with studio product photography, category filter tabs (`All`, `Peripherals`, `Audio`, `Workspace`, `Accessories`), live search, and sorting (`Featured`, `Price`, `Top Rated`).
- **Exact Integer-Cent Cart Math:** Stores all unit prices and line totals in integer cents (`priceCents`) to avoid JavaScript floating-point display errors across subtotals, discounts (`DEV10` / `SAVE20`), shipping thresholds (free shipping over `$150.00`), 8% estimated tax, and grand totals.
- **Interactive Cart & Persistence:** Increment/decrement quantities, remove items, clear cart, and reflect live item counts in the header cart badge while persisting state in `localStorage`.
- **Accessible Slide-Out Checkout Drawer:** Smooth slide-over drawer with backdrop overlay, `Escape`/backdrop dismissal, `Tab` focus trapping, empty-cart state, and a simulated checkout confirmation receipt.

## Directory Structure

```text
task-4-ecommerce-cart/
├── assets/
│   ├── favicon.svg
│   └── products/        # Studio product photos (JPG)
├── css/
│   ├── tokens.css       # Design tokens & dark/light theme variables
│   ├── base.css         # Reset, typography & accessibility helpers
│   ├── layout.css       # Responsive product grid & toolbar layout
│   └── components.css   # Cards, badges, promo controls & slide-out drawer
├── js/
│   ├── products.js      # Product catalog data & formatCents helper
│   ├── cartStore.js     # Centralized cart state, exact math & localStorage sync
│   ├── drawer.js        # Accessible slide-out drawer & focus trap
│   ├── render.js        # Store-driven DOM projection for catalog & drawer
│   └── main.js          # Event handling, promo codes & simulated checkout
├── index.html
└── README.md
```

## Local Setup

Serve `task-4-ecommerce-cart/` over a local HTTP server:

```bash
# Option 1: Using Node.js
npx --yes serve task-4-ecommerce-cart

# Option 2: Using Python
python -m http.server 5500 --directory task-4-ecommerce-cart
```

Then open the printed `localhost` URL in your browser.

