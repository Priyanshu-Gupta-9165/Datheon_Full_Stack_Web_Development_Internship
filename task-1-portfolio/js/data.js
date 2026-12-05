/**
 * Structured project showcase data rendered into cards and the detail modal.
 * Includes external ML work alongside all four connected DATHEON internship deliverables.
 */

export const PROJECTS = [
  {
    id: "instagram-metadata-classification",
    title: "Instagram Metadata Text Classification",
    category: "Applied ML · DriveBuddyAI Challenge",
    metricBadge: "71.43% Accuracy",
    summary:
      "Classified Instagram posts from nested metadata without image pixels, achieving 71.43% test accuracy and 0.71 macro F1.",
    architecture:
      "Designed a text-only NLP classification pipeline that parses nested JSON post metadata, extracts descriptive textual signals and hashtags, constructs TF-IDF weighted feature vectors, and classifies posts using a regularized Logistic Regression model.",
    metrics: [
      { label: "Test Accuracy", value: "71.43%" },
      { label: "Macro F1 Score", value: "0.71" },
      { label: "Modality", value: "Nested Metadata Only" },
    ],
    highlights: [
      "Parsed and flattened nested Instagram metadata records into clean text features without visual pixel inputs.",
      "Built TF-IDF vectorization pipelines in Scikit-Learn to weight informative captions and metadata tokens.",
      "Trained and evaluated Logistic Regression models targeting balanced performance across classes (0.71 macro F1).",
    ],
    stack: ["Python", "Scikit-Learn", "TF-IDF", "Logistic Regression"],
    repoUrl: "https://github.com/Priyanshu-Gupta-9165",
    liveUrl: "",
  },
  {
    id: "realtime-character-word-counter",
    title: "Real-Time Character & Word Counter",
    category: "Frontend Utility · Interactive UI",
    metricBadge: "Live DOM Updates",
    summary:
      "Interactive text counter with smooth animations, live updates, and responsive UI built for internship work.",
    architecture:
      "Engineered a responsive, zero-dependency frontend text analysis utility using semantic HTML5, CSS3 transitions, and vanilla ES6+ input listeners to compute character and word counts instantaneously across desktop and mobile viewports.",
    metrics: [
      { label: "Core Stack", value: "HTML · CSS · JS" },
      { label: "Responsiveness", value: "Mobile-First UI" },
      { label: "Rendering", value: "Zero Dependencies" },
    ],
    highlights: [
      "Implemented instantaneous character and word counting synced to real-time input events.",
      "Added smooth CSS state transitions for responsive visual feedback as users type or paste text.",
      "Structured clean, accessible HTML5 and modular CSS3 styles for cross-device compatibility.",
    ],
    stack: ["HTML5", "CSS3", "JavaScript (ES6+)"],
    repoUrl: "https://github.com/Priyanshu-Gupta-9165",
    liveUrl: "",
  },
  {
    id: "datheon-task-1-portfolio",
    title: "Developer Portfolio & Suite (Task 1)",
    category: "DATHEON Task 1 · ID: DT-2026-DLU7N",
    metricBadge: "CI/CD Live",
    summary:
      "Responsive semantic HTML5/CSS3 portfolio featuring data-theme persistence, mobile drawer navigation, and accessible project modals.",
    architecture:
      "Structured under task-1-portfolio/ with modular CSS custom properties, IntersectionObserver navigation tracking, native <dialog> focus trapping, and automated GitHub Actions deployment.",
    metrics: [
      { label: "Internship ID", value: "DT-2026-DLU7N" },
      { label: "Module", value: "task-1-portfolio/" },
      { label: "Hosting", value: "GitHub Pages" },
    ],
    highlights: [
      "Persistent dark/light theme engine driven by [data-theme] custom properties and localStorage.",
      "Accessible mobile hamburger menu, smooth scrolling, and focus-trapped project detail modals.",
      "Unified GitHub Actions workflow deploying all four internship deliverables seamlessly.",
    ],
    stack: ["HTML5", "CSS3", "JavaScript (ES6+)", "GitHub Actions"],
    repoUrl:
      "https://github.com/Priyanshu-Gupta-9165/Datheon_Full_Stack_Web_Development_Internship/tree/main/task-1-portfolio",
    liveUrl:
      "https://priyanshu-gupta-9165.github.io/Datheon_Full_Stack_Web_Development_Internship/",
  },
  {
    id: "datheon-task-2-taskflow",
    title: "TaskFlow — Dynamic CRUD Tracker (Task 2)",
    category: "DATHEON Task 2 · Core Engineering",
    metricBadge: "CRUD + Storage",
    summary:
      "Interactive client-side task manager with single-source-of-truth state, validation, productivity metrics, and localStorage persistence.",
    architecture:
      "Built with modular store, storage, and deterministic DOM render layers projecting live stats, progress bar, search, sorting, status filtering, and an accessible <dialog> edit modal.",
    metrics: [
      { label: "State Pattern", value: "Single Store" },
      { label: "Persistence", value: "localStorage" },
      { label: "Operations", value: "Full CRUD" },
    ],
    highlights: [
      "Create, read, update, toggle completion, and delete tasks with instant localStorage sync.",
      "Real-time total, active, completed counts and completion percentage progress bar.",
      "Status tabs (All, Active, Completed), live keyword search, and priority/due-date sorting.",
    ],
    stack: ["HTML5", "CSS3", "ES6+ Store", "localStorage"],
    repoUrl:
      "https://github.com/Priyanshu-Gupta-9165/Datheon_Full_Stack_Web_Development_Internship/tree/main/task-2-task-manager",
    liveUrl:
      "https://priyanshu-gupta-9165.github.io/Datheon_Full_Stack_Web_Development_Internship/task-2-task-manager/",
  },
  {
    id: "datheon-task-3-weather",
    title: "Atmosphere — Weather Telemetry (Task 3)",
    category: "DATHEON Task 3 · Async REST APIs",
    metricBadge: "Open-Meteo API",
    summary:
      "Real-time weather forecast and climate telemetry app using async/await Fetch, AbortController timeouts, geolocation, and °C/°F switching.",
    architecture:
      "Consumes Open-Meteo Geocoding and Forecast endpoints asynchronously with typed WeatherApiError resilience across 404, 429, 5xx, timeout, and network failures.",
    metrics: [
      { label: "API Style", value: "Async Fetch" },
      { label: "Forecast", value: "12h + 7-Day" },
      { label: "Units", value: "°C / °F Live" },
    ],
    highlights: [
      "Live city search, browser geolocation, and recent-city quick chips persisted locally.",
      "Resilient error banners with retry support and zero exposed private API keys.",
      "Six climate telemetry tiles alongside hourly and 7-day forecast cards.",
    ],
    stack: ["HTML5", "CSS3", "Async Fetch", "Open-Meteo API"],
    repoUrl:
      "https://github.com/Priyanshu-Gupta-9165/Datheon_Full_Stack_Web_Development_Internship/tree/main/task-3-weather-app",
    liveUrl:
      "https://priyanshu-gupta-9165.github.io/Datheon_Full_Stack_Web_Development_Internship/task-3-weather-app/",
  },
  {
    id: "datheon-task-4-devgear",
    title: "DevGear Store — E-Commerce Cart (Task 4)",
    category: "DATHEON Task 4 · INR Cart & Checkout",
    metricBadge: "₹ INR Checkout",
    summary:
      "Developer hardware storefront featuring INR pricing, category/search filters, integer-paise cart math, promo codes, and a slide-out checkout drawer.",
    architecture:
      "Centralized cart store tracking product IDs, quantities, exact integer-paise INR calculations (18% GST, shipping thresholds, DEV10/SAVE500 promos), and localStorage hydration.",
    metrics: [
      { label: "Currency", value: "INR (₹)" },
      { label: "Precision", value: "Integer Paise" },
      { label: "UI Pattern", value: "Slide-Out Drawer" },
    ],
    highlights: [
      "Zero floating-point drift across line totals, promo discounts, 18% GST, and grand totals.",
      "Accessible slide-out drawer with focus trap, Escape/backdrop dismissal, and simulated checkout.",
      "Custom studio product photography across all 8 curated developer hardware items.",
    ],
    stack: ["HTML5", "CSS3", "ES6+ State", "localStorage"],
    repoUrl:
      "https://github.com/Priyanshu-Gupta-9165/Datheon_Full_Stack_Web_Development_Internship/tree/main/task-4-ecommerce-cart",
    liveUrl:
      "https://priyanshu-gupta-9165.github.io/Datheon_Full_Stack_Web_Development_Internship/task-4-ecommerce-cart/",
  },
];
