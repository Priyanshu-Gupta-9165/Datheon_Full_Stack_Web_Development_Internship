# Personal Developer Portfolio & Project Showcase (Task 1)

Week 1 baseline deliverable for the **DATHEON Full-Stack Web Development Internship** (**ID:** `DT-2026-DLU7N`), engineered by **Priyanshu (Anshu) Gupta**.

## Live Links

- **Live Production URL:** <https://priyanshu-gupta-9165.github.io/Datheon_Full_Stack_Web_Development_Internship/>
- **Source Repository:** <https://github.com/Priyanshu-Gupta-9165/Datheon_Full_Stack_Web_Development_Internship>

## Tech Stack

- **Markup:** Semantic HTML5 (`header`, `nav`, `main`, `section`, `article`, `footer`, native `<dialog>`)
- **Styling:** Modular CSS3 with Custom Properties (`data-theme`), Flexbox, CSS Grid, and mobile-first media queries (`48rem` tablet, `64rem` desktop)
- **Scripting:** Vanilla JavaScript (ES6+ Modules) with zero runtime dependencies
- **CI/CD:** GitHub Actions deploying `task-1-portfolio/` to GitHub Pages

## Key Features

- **Dark / Light Theme Persistence:** Controlled via `[data-theme]` custom properties and persisted in `localStorage` with an inline pre-paint script to prevent theme flicker.
- **Responsive Mobile Navigation:** Accessible hamburger menu toggle (`aria-expanded`, `Escape` close, outside-click dismissal, automatic desktop reset).
- **Smooth Scrolling & Active Section Tracking:** Smooth anchor navigation paired with an `IntersectionObserver` highlighting the visible section.
- **Dynamic Project Detail Modals:** Project cards rendered from structured ES6+ data (`js/data.js`) with an accessible `<dialog>` modal supporting keyboard focus trapping, `Escape` dismissal, backdrop click closing, and focus restoration.
- **Interactive Skills Filter & Email Copy:** Filterable skill categories and one-click email clipboard copy with live status feedback.

## Directory Structure

```text
task-1-portfolio/
├── assets/
│   └── favicon.svg        # Custom SVG monogram icon
├── css/
│   ├── tokens.css         # Design tokens & [data-theme="dark" | "light"] variables
│   ├── base.css           # Reset, typography, accessibility & reduced-motion rules
│   ├── layout.css         # Mobile-first Flexbox/Grid layouts & breakpoint queries
│   └── components.css     # Header, hero snapshot, cards, filters, modal & footer
├── js/
│   ├── data.js            # Profile & featured project metadata
│   ├── theme.js           # data-theme & localStorage state manager
│   ├── navigation.js      # Hamburger menu, smooth scroll & active section observer
│   ├── modal.js           # Accessible <dialog> modal controller with focus trap
│   └── main.js            # DOM rendering, skill filters & clipboard interaction
├── index.html
└── README.md
```

## Local Setup

Because the application uses native ES6+ modules (`<script type="module">`), serve `task-1-portfolio/` over a local HTTP server:

```bash
# Option 1: Using Node.js
npx --yes serve task-1-portfolio

# Option 2: Using Python
python -m http.server 5500 --directory task-1-portfolio
```

Then open `http://localhost:3000` (for `serve`) or `http://localhost:5500` (for Python) in your browser.
