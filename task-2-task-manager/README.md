# TaskFlow — Dynamic Task Manager & Productivity Tracker (Task 2)

Task 2 (Core Engineering) deliverable for the **DATHEON Full-Stack Web Development Internship** (**ID:** `DT-2026-DLU7N`), built by **Priyanshu (Anshu) Gupta**.

## Live Links

- **Live Production URL:** <https://priyanshu-gupta-9165.github.io/Datheon_Full_Stack_Web_Development_Internship/task-2-task-manager/>
- **Source Repository:** <https://github.com/Priyanshu-Gupta-9165/Datheon_Full_Stack_Web_Development_Internship/tree/main/task-2-task-manager>

## Tech Stack

- **Markup:** Semantic HTML5 (`header`, `main`, `section`, `form`, `footer`, native `<dialog>`)
- **Styling:** Modular CSS3 (`tokens.css`, `base.css`, `layout.css`, `components.css`) with `[data-theme]` light/dark variables and responsive mobile-first Grid & Flexbox layouts
- **Scripting:** Vanilla JavaScript (ES6+ Modules) following a single-source-of-truth store architecture
- **Persistence:** Browser `localStorage` (`datheon-taskflow-tasks-v1` and `taskflow-theme`)

## Key Features

- **Full CRUD Operations:**
  - **Create:** Add tasks with title validation (preventing blank submissions), optional notes, priority (`high`, `medium`, `low`), category, and due date.
  - **Read:** Hydrates tasks automatically from `localStorage` on page load with defensive JSON normalization.
  - **Update:** Toggle active/completed checkboxes inline or edit all task details via an accessible `<dialog>` edit modal with title validation.
  - **Delete:** Remove individual tasks or bulk-clear completed items with immediate `localStorage` synchronization.
- **Productivity & State Controls:**
  - Real-time stats for **Total**, **Active**, **Completed**, and **Completion Rate (%)** with a live progress bar.
  - Filter by status (`All`, `Active`, `Completed`), search across title/notes/category, and sort by newest, priority, or due date.
  - Single-source-of-truth reactive store (`js/store.js`) projecting deterministic DOM updates via `js/render.js`.

## Directory Structure

```text
task-2-task-manager/
├── assets/
│   └── favicon.svg      # TaskFlow SVG icon
├── css/
│   ├── tokens.css       # Theme variables & design tokens
│   ├── base.css         # Reset, typography & accessibility helpers
│   ├── layout.css       # Mobile-first Grid/Flexbox layouts & breakpoints
│   └── components.css   # Stat cards, forms, filter tabs, task items & edit modal
├── js/
│   ├── storage.js       # Safe localStorage serialization & validation
│   ├── store.js         # Single-source-of-truth state & CRUD actions
│   ├── render.js        # Deterministic DOM rendering from state snapshots
│   └── main.js          # Event handling, modal lifecycle & theme toggle
├── index.html
└── README.md
```

## Local Setup

Serve `task-2-task-manager/` over a local HTTP server (required for ES6+ `<script type="module">`):

```bash
# Option 1: Using Node.js
npx --yes serve task-2-task-manager

# Option 2: Using Python
python -m http.server 5500 --directory task-2-task-manager
```

Then open the printed `localhost` URL in your browser.
