/**
 * Structured project showcase data rendered into cards and the detail modal.
 * Keep entries factual and aligned with verified repositories and deliverables.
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
    id: "datheon-fullstack-projects",
    title: "DATHEON Full-Stack Web Development Projects",
    category: "Full-Stack Track · ID: DT-2026-DLU7N",
    metricBadge: "CI/CD Workflow",
    summary:
      "Remote project-based full-stack web development solutions emphasizing clean code, modular docs, and integrations.",
    architecture:
      "Organized under the Datheon_Full_Stack_Web_Development_Internship repository with modular task directories (starting with task-1-portfolio/), semantic HTML5 landmarks, CSS custom-property theming, ES6+ UI controllers, and automated GitHub Pages deployment.",
    metrics: [
      { label: "Internship ID", value: "DT-2026-DLU7N" },
      { label: "Task 1 Module", value: "task-1-portfolio/" },
      { label: "Hosting", value: "GitHub Pages CI/CD" },
    ],
    highlights: [
      "Modular directory layout separating design tokens, responsive layouts, UI components, and ES6+ logic.",
      "Persistent dark/light theme toggle driven by data-theme CSS custom properties and localStorage.",
      "Automated GitHub Actions pipeline deploying clean static builds directly from the repository.",
    ],
    stack: ["HTML5", "CSS3", "JavaScript (ES6+)", "Git / GitHub", "GitHub Actions"],
    repoUrl:
      "https://github.com/Priyanshu-Gupta-9165/Datheon_Full_Stack_Web_Development_Internship",
    liveUrl:
      "https://priyanshu-gupta-9165.github.io/Datheon_Full_Stack_Web_Development_Internship/",
  },
];
