// ============================================================
// PORTFOLIO DATA & CONFIGURATION
// ============================================================
// Replace placeholder values with your actual information.
// Search for "ADD_" prefixed strings to find all placeholders.
// ============================================================

import type { StampLogoName } from "@/data/stamp-logos";

// --- Site Configuration ---
export const siteConfig = {
  name: "Jhezra A. Tolentino",
  title: "AI Engineer",
  description:
    "Jhezra A. Tolentino — AI engineer working on on-device retrieval, forecasting models and LLM agents, and the software that ships them.",
  url: "https://jhez-cafe.vercel.app",
};

// --- Personal Information ---
export const personalInfo = {
  name: "Jhezra A. Tolentino",
  firstName: "Jhezra",
  role: "AI Engineer",
  /** The chalkboard's subtitle: the résumé's headline and skill groups. */
  headline: "AI Engineering · ML, Retrieval & Agents",
  tagline:
    "Building on-device retrieval, forecasting models and LLM agents, and the software that ships them.",
  subtitle:
    "Championing systems that blend logic, creativity, and impact.",
  school: "FEU Tech",
  program: "Computer Science",
  heroImage: "/Tolentino_Jhezra_1x1Photo.png",
  resumeUrl: "/resume.pdf", // Place your resume PDF in /public/resume.pdf
  email: "jhezraang@gmail.com", // e.g., "jhezra@example.com"
  github: "https://github.com/Romeo-04", // e.g., "https://github.com/jhezra"
  linkedin: "https://www.linkedin.com/in/jhezra-tolentino/", // e.g., "https://linkedin.com/in/jhezra"
};

// --- GitHub exclusions ---
// Repos hidden from the GitHub grid and the café's specials case: the
// profile config repo, this site, practice and coursework repos. Lower-case.
export const githubExclude: string[] = [
  "romeo-04",
  "portfolio-website",
  "learn-git",
  "my-first-repo",
  "webdev_practice",
  "github-copilot-practice",
  "neetcode-submissions",
  "leetcodesolutions",
  "star-sight", // duplicate push of STARSight; "datara" is the featured copy
];

// --- About Section ---
export const aboutData = {
  bio: [
    "I'm an AI engineer and Computer Science student at FEU Institute of Technology, specializing in Software Engineering and graduating in 2027. I'm a DOST-SEI and University Elite Scholar with a 3.8 GPA. I led Team DiagNodes to win the Philippine Junior Data Science Challenge 2026 with EpiLag-PH, and built the machine learning model that forecasts dengue outbreaks weeks before the wards fill up.",
    "My thesis, KitaKo, is an image search that runs entirely on an Android phone and understands Taglish. I lead its model performance and search indexing: the fine-tuned model finds the right photo first 53% more often than the original, and a search takes about a third of a second.",
    "I'm a Software Engineering Intern at ED3N Ventures, where I work on an AI agent's system prompt, a backend that connects agents to Telegram and WhatsApp, and the instructions and guardrails that keep coding agents accountable. In January 2027 I join Procter & Gamble's Global Business Services as an IT intern. I also led the backend for CS Expo 2026, and the web team of the FEU Tech ACM Student Chapter before that.",
  ],
  currently: {
    studying: "Computer Science at FEU Tech",
    building: "AI agents and a lending marketplace at ED3N Ventures",
    exploring: "On-device multimodal retrieval & agent guardrails",
    aimingFor: "AI engineering internships & research opportunities",
  },
};

// --- Skill Categories ---
export type CategoryColor =
  | "amber"
  | "blue"
  | "rose"
  | "orange"
  | "violet"
  | "slate";

// Semantic icon label kept in the data; no component maps it to an icon now.
export type CategoryIcon =
  | "code"
  | "layout"
  | "server"
  | "database"
  | "brain"
  | "wrench";

export type SkillTier = "house" | "seasonal" | "experimental";

export interface Skill {
  name: string;
  tier: SkillTier;
}

export const tierLabels: Record<SkillTier, string> = {
  house: "House Blend",
  seasonal: "Seasonal",
  experimental: "Experimental",
};

export interface SkillCategory {
  title: string;
  color: CategoryColor;
  icon: CategoryIcon;
  skills: Skill[];
}

// Categories and names follow the résumé's Technical Skills section.
export const skillsData: SkillCategory[] = [
  {
    title: "ML & Retrieval",
    color: "violet",
    icon: "brain",
    skills: [
      { name: "PyTorch", tier: "house" },
      { name: "SigLIP-2", tier: "house" },
      { name: "LoRA fine-tuning", tier: "house" },
      { name: "Model evaluation", tier: "house" },
      { name: "Hugging Face Transformers", tier: "seasonal" },
      { name: "LightGBM", tier: "seasonal" },
      { name: "SHAP", tier: "seasonal" },
      { name: "ONNX Runtime", tier: "seasonal" },
      { name: "INT8 quantization", tier: "seasonal" },
      { name: "HNSW vector search", tier: "seasonal" },
      { name: "Conformal prediction", tier: "experimental" },
      { name: "On-device inference", tier: "experimental" },
    ],
  },
  {
    title: "LLM & Agents",
    color: "rose",
    icon: "wrench",
    skills: [
      { name: "System-prompt design", tier: "house" },
      { name: "Agent guardrails", tier: "seasonal" },
      { name: "Claude workflows", tier: "seasonal" },
      { name: "MCP", tier: "experimental" },
      { name: "Cognee", tier: "experimental" },
    ],
  },
  {
    title: "Software",
    color: "blue",
    icon: "code",
    skills: [
      { name: "Python", tier: "house" },
      { name: "TypeScript", tier: "house" },
      { name: "SQL", tier: "house" },
      { name: "React", tier: "house" },
      { name: "Next.js", tier: "house" },
      { name: "PostgreSQL", tier: "house" },
      { name: "FastAPI", tier: "seasonal" },
      { name: "C++", tier: "seasonal" },
      { name: "Dart", tier: "seasonal" },
      { name: "Flutter", tier: "seasonal" },
      { name: "Supabase", tier: "seasonal" },
      { name: "NestJS", tier: "experimental" },
      { name: "Docker", tier: "experimental" },
      { name: "Playwright", tier: "experimental" },
    ],
  },
];

// --- Experience / Leadership ---
/** Organisation logos in public/logos; aspect is width / height. */
export const ORG_LOGOS = {
  pg: { src: "/logos/pg.webp", alt: "P&G", aspect: 1, dark: false },
  eden: { src: "/logos/eden.webp", alt: "EDEN", aspect: 200 / 66, dark: true },
  feu: { src: "/logos/feu.webp", alt: "FEU Institute of Technology", aspect: 262 / 320, dark: false },
  acm: { src: "/logos/acm.webp", alt: "ACM Student Chapter", aspect: 1, dark: false },
} as const;
export type OrgLogo = keyof typeof ORG_LOGOS;

export interface Experience {
  title: string;
  organization: string;
  period: string;
  description: string[];
  /** Logos shown on the roastery plaque and in the panel, left to right. */
  logos?: OrgLogo[];
}

export const experienceData: Experience[] = [
  {
    title: "Incoming IT Intern",
    organization: "Procter & Gamble",
    logos: ["pg"],
    period: "Starting January 2027",
    description: ["Joining Global Business Services (GBS)"],
  },
  {
    title: "Software Engineering Intern",
    organization: "ED3N Ventures",
    logos: ["eden"],
    period: "July 2026 – December 2026",
    description: [
      "Redesigned the onboarding system prompt of onnit.ai, a personal AI agent, from beta-tester feedback, and moved 12 previously dissatisfied testers to full use of the agent",
      "Reverse-engineered an undocumented third-party agent API to ship a FastAPI backend for Telegram and WhatsApp agent onboarding, growing backend tests from 23 to 40",
      "Engineered the team's AI-assisted development environment: six domain-specific agent instruction sets mapped to the code they govern, plus guardrails for credentials, version control and regulated language",
      "Built income verification and blind lender bidding, capped at central-bank rate ceilings, for a pre-launch lending marketplace for TikTok creators",
    ],
  },
  {
    title: "Head of Development, Backend",
    organization: "CS Expo 2026, FEU Tech",
    logos: ["feu"],
    period: "September 2026 – November 2026",
    description: [
      "Led the backend team for the Computer Science Department's first exhibition website: split the system into modules, reviewed pull requests, set branching rules, and took over core implementation when the deadline was at risk",
      "Built QR registration and venue-locked door scanners with offline duplicate detection, and fixed a live ticket-access failure within 30 minutes during the event",
    ],
  },
  {
    title: "Lead Web Developer",
    organization: "FEU Tech ACM Student Chapter",
    logos: ["feu", "acm"],
    period: "August 2025 – August 2026",
    description: [
      "Led a web development team of beginner and junior developers, guiding system architecture design and skill-building for the chapter website",
      "Developed a full-featured Next.js 14 (App Router) and TypeScript e-commerce platform for official ACM merchandise, serving 400+ members",
      "Optimized the shop for mobile and desktop with a Tailwind CSS interface",
    ],
  },
  {
    title: "Director for Academics",
    organization: "FEU Tech ACM Student Chapter",
    logos: ["feu", "acm"],
    period: "August 2024 – August 2025",
    description: [
      "Led the academics committee, organizing review sessions and peer tutorials that addressed course-related challenges across cohorts",
      "Designed and implemented institute competitions while coordinating across multiple committees",
    ],
  },
  {
    title: "Peer Tutor",
    organization: "iCARE, FEU Tech",
    logos: ["feu"],
    period: "2023 – 2026",
    description: [
      "Tutored fellow students for three years, since first year, at the iTamaraw Center for Academic Resources and Enrichment (iCARE)",
      "Helps students find the answer on their own, by asking questions and listening",
    ],
  },
];

// --- Projects ---
export interface Screenshot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Screenshots stored as public/projects/<slug>/1.webp, 2.webp, ... in order. Featured projects also have a 640px-wide thumb.webp of the first, for the menu. */
function shots(slug: string, size: [number, number], alts: string[]): Screenshot[] {
  return alts.map((alt, i) => ({ src: `/projects/${slug}/${i + 1}.webp`, alt, width: size[0], height: size[1] }));
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  pitch: string;
  description: string[];
  techStack: string[];
  category: string;
  role: string;
  featured: boolean;
  demoUrl: string; // Replace ADD_DEMO_URL_HERE
  repoUrl: string; // Replace ADD_REPO_URL_HERE
  /** Screenshots of the running site or game, shown in the project's pop-up. */
  screenshots?: Screenshot[];
  /** Optional hand-picked drink. Otherwise derived from techStack. */
  drink?: {
    cup?: "glass" | "mug" | "cup";
    layers?: { name: string; color: string }[];
  };
}

export const projectsData: Project[] = [
  {
    id: 16,
    title: "EpiLag-PH",
    slug: "epilag",
    pitch:
      "Champion of the Philippine Junior Data Science Challenge 2026: forecasts dengue cases 2–8 weeks ahead for Philippine regions, provinces and Quezon City, and tells health offices what to do and where a limited budget prevents the most cases.",
    description: [
      "Led Team DiagNodes to the championship, and built the forecasting model that runs in the website",
      "Trained LightGBM quantile models for 86 provinces, 17 regions and Quezon City on weekly cases, rain, heat and humidity, with conformal calibration for the likely range and SHAP to explain each forecast",
      "Cut out-of-sample error 4 weeks ahead by 32–70% against a seasonal baseline and 18–32% against persistence; the 80% intervals covered 77–79% of outcomes across provinces",
      "Tested out of sample: in a replay of 2019 it flagged 30 of the 32 provinces that later crossed the epidemic line, 4 weeks ahead, and it flagged Quezon City's 2024–25 outbreak 5 weeks before it crossed the line",
      "Each forecast is compared with the area's usual level for the season to give an alert, a week-by-week checklist and a budget plan, in a site that runs in the browser, works offline and includes Dengue Drill, a 3D game scored on real outbreaks",
    ],
    techStack: ["Python", "LightGBM", "SHAP", "JavaScript", "Three.js", "Vite"],
    category: "Public Health",
    role: "Team Lead & ML Engineer · Team DiagNodes",
    featured: true,
    demoUrl: "https://epilag.vercel.app",
    repoUrl: "https://github.com/Romeo-04/epilag",
    screenshots: shots("epilag", [1280, 800], [
      "EpiLag-PH landing page: forecast dengue early",
      "Overview in the June 2019 replay: 25 areas on watch or warning, 30 of 32 outbreaks flagged",
      "Dengue Drill: choose a mission, starting with Quezon City's 2024–25 season",
    ]),
  },
  {
    id: 12,
    title: "Homestead",
    slug: "homestead",
    pitch:
      "Co-op space-mission game for the NASA Space Apps Challenge 2026: four astronauts scavenge parts, build a spacecraft, fly it and land on the Moon or Mars.",
    description: [
      "A ten-minute run in three phases: explore and build a spacecraft from scavenged parts, fly it with each player on their own station, then work Mission Control's list on the surface",
      "Owned the Pilot and Comms seat on a six-person team, covering two of the four flight stations and the flight events",
      "Plays solo or with up to four people online over WebRTC, host-authoritative, with seeded runs and no server of its own",
      "Part stats, hazards and the closing mission report are drawn from NASA sources, and each run ends by naming the real mission that made the same trade-off",
    ],
    techStack: ["TypeScript", "HTML5 Canvas", "Vite", "PeerJS", "Web Audio API"],
    category: "Game",
    role: "Pilot & Comms seat · team of 6",
    featured: true,
    demoUrl: "https://seedlign.itch.io/homestead",
    repoUrl: "https://github.com/TadeyRuk/Homestead",
    screenshots: shots("homestead", [1280, 720], [
      "Title screen on Mars, with the mission setup panel",
      "Mission Control brief for a Mars survey",
      "Build phase: scavenging parts for the rocket's four slots",
    ]),
  },
  {
    id: 13,
    title: "CS Expo 2026 Website",
    slug: "cs-expo-2026",
    pitch:
      "Website and event platform for CS Expo 2026, the annual capstone showcase of the FEU Tech Computer Science Department.",
    description: [
      "Led the backend team: split the system into modules, reviewed pull requests, set branching rules, and took over core implementation when the event deadline was at risk",
      "Built QR registration and venue-locked door scanners with offline duplicate detection, and fixed a live ticket-access failure within 30 minutes during the event",
      "Supabase is the system of record, with Postgres row level security; every CMS change is a validated Server Action that database triggers append to an insert-only audit log",
      "One of two maintainers who cut the staging-to-main release; a release gate keeps unreleased sections out of production",
    ],
    techStack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS", "Zod"],
    category: "Event Platform",
    role: "Head of Development, Backend",
    featured: true,
    demoUrl: "https://fit-cs-expo.vercel.app",
    repoUrl: "",
    screenshots: shots("cs-expo-2026", [1280, 800], [
      "CS Expo 2026 landing page",
      "The expo at a glance: projects, days, sessions and panelists",
      "Thesis showcase section",
    ]),
  },
  {
    id: 1,
    title: "CitySense Live Geo",
    slug: "citysense-live-geo",
    pitch:
      "Geospatial intelligence cockpit for urban planning with real-time Earth observation data and AI-powered planning guidance.",
    description: [
      "Built a geospatial intelligence web cockpit designed for urban planners and environmental analysts",
      "Streams Earth observation layers (heat, greenspace, flood, air quality, mobility, equity) into an interactive Leaflet map via WMTS/WMS protocols",
      "Integrated AI weather assistant with live Open-Meteo data and DeepSeek R1-backed planning guidance",
      "Implemented theme-based layer toggling and planning-focused environmental indicators",
    ],
    techStack: [
      "TypeScript",
      "Vite",
      "Leaflet",
      "WMTS/WMS",
      "Tailwind CSS",
      "Node.js",
    ],
    category: "Web App",
    role: "Full-Stack Developer",
    featured: false,
    demoUrl: "",
    repoUrl: "https://github.com/Romeo-04/citysense-live-geo",
  },
  {
    id: 2,
    title: "ACMX Merchandise Shop",
    slug: "acmx-merch-shop",
    pitch:
      "Modern e-commerce platform for a 400+ member student organization with cart management, payment verification, and admin workflows.",
    description: [
      "Developed a full-featured e-commerce web application for the ACM student chapter",
      "Built responsive product catalog with size-aware cart system and pickup scheduling",
      "Implemented manual payment verification flow for GCash/Maya with admin review dashboard",
      "Created admin panel with audit trail, payment review queue, and reservation expiry handling",
    ],
    techStack: [
      "Next.js 14",
      "TypeScript",
      "Tailwind CSS",
      "Prisma",
      "Supabase",
      "Zustand",
      "Zod",
      "GSAP",
    ],
    category: "E-Commerce",
    role: "Lead Web Developer",
    featured: false,
    demoUrl: "",
    repoUrl: "",
  },
  {
    id: 3,
    title: "TrackHab",
    slug: "trackhab",
    pitch:
      "Smart habit tracking application with intelligent streaks, analytics dashboard, and GitHub-style heatmaps for personal productivity.",
    description: [
      "Built a full-stack habit tracking web application with daily and weekly habit management",
      "Implemented intelligent streak calculation engine and comprehensive analytics dashboard",
      "Created GitHub-style contribution heatmap for visual habit tracking progress",
      "Integrated secure authentication, server actions, and optimistic UI updates with dark/light theme support",
    ],
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "PostgreSQL",
      "Prisma",
      "NextAuth",
      "Zod",
    ],
    category: "Productivity",
    role: "Full-Stack Developer",
    featured: false,
    demoUrl: "https://smart-habit-tracker-fawn.vercel.app",
    repoUrl: "https://github.com/Romeo-04/smart-habit-tracker",
    screenshots: shots("trackhab", [1280, 800], [
      "TrackHab landing page",
      "Feature overview",
      "How it works in three steps",
    ]),
  },
  {
    id: 4,
    title: "Archeon",
    slug: "archeon",
    pitch:
      "AI-powered architectural memory that reconstructs the reasoning behind engineering decisions — answering not just what changed, but why.",
    description: [
      "Built an ingestion pipeline that extracts decision context from git commits, PRs, issues, READMEs, and architectural decision records",
      "Engineered a two-pass query engine combining graph completion with semantic search to answer questions with source attribution",
      "Implemented confidence scoring that tags results as cited, inferred, or unknown to surface evidence gaps",
      "Added lifecycle management with orphan detection, ADR recovery, forget-on-delete, and a keyless extraction mode",
    ],
    techStack: [
      "Python",
      "Cognee",
      "Knowledge Graphs",
      "GitHub API",
      "LLM",
    ],
    category: "Developer Tool",
    role: "Lead Developer · Cognee hackathon team of 4",
    featured: false,
    demoUrl: "https://kishiagaytano.github.io/archeon/",
    repoUrl: "https://github.com/kishiagaytano/archeon",
    screenshots: shots("archeon", [1280, 800], [
      "Archeon landing page",
      "What Archeon captures from a codebase",
      "Confidence-scored answers",
    ]),
  },
  {
    id: 5,
    title: "FinHealth Platform",
    slug: "finhealth-platform",
    pitch:
      "Explainable financial-health and micro-insurance recommendation engine for rural banks and microfinance institutions in the Philippines.",
    description: [
      "Built a 3-layer decision-support system: data ingestion & standardization, an explainable financial health scoring engine, and a risk-informed micro-insurance recommendation layer",
      "Designed four transparent scoring dimensions (income stability, savings/liquidity, debt burden, resilience & protection) with an optional labelled ML sub-component — never a black-box top-level model",
      "Implemented affordability and anti-mis-selling guardrails so recommendations never exceed what a client can sustainably afford",
      "Built a documented REST API with a longitudinal shock-simulation endpoint modeling a 4-quarter typhoon scenario across protected vs. unprotected clients",
    ],
    techStack: ["Python", "FastAPI", "React", "scikit-learn", "SQLite", "Pydantic"],
    category: "FinTech",
    role: "Full-Stack Developer",
    featured: false,
    demoUrl: "",
    repoUrl: "https://github.com/Romeo-04/finhealth-saas",
  },
  {
    id: 6,
    title: "ArkiRev",
    slug: "arkirev",
    pitch:
      "Construction-tech tool that turns a marked-up floor plan revision into a field brief, per-trade budget exposure, and a critical-path construction sequence.",
    description: [
      "Built a Streamlit application that compares an approved floor plan against a revised version and auto-generates an annotated change register",
      "Computed budget and schedule impact analysis per construction trade from detected plan changes",
      "Produced a critical-path construction sequence reflecting the revised scope",
      "Prepared sample pitch data and a demo script for a hackathon presentation",
    ],
    techStack: ["Python", "Streamlit"],
    category: "Construction Tech",
    role: "Developer",
    featured: false,
    demoUrl: "",
    repoUrl: "https://github.com/Romeo-04/arki-rev",
  },
  {
    id: 7,
    title: "Cha-Tsing",
    slug: "cha-tsing",
    pitch:
      "Personal finance PWA for Filipinos, guided by an animated monkey mascot who reacts to your spending and savings in real time.",
    description: [
      "Built a fully offline-capable PWA with zero backend — all state lives in localStorage on-device",
      "Designed a parametric SVG mascot with 5 emotional states and gaze-tracking eyes that react live to budgeting behavior",
      "Implemented drag-and-drop expense budgeting, dream/goal tracking with timelines, and category-based burn-down tracking",
      "Set up auto-deploy to GitHub Pages via GitHub Actions on every push to main",
    ],
    techStack: ["React", "Vite", "vite-plugin-pwa"],
    category: "FinTech",
    role: "Developer",
    featured: false,
    demoUrl: "https://romeo-04.github.io/Cha-Tsing/",
    repoUrl: "https://github.com/Romeo-04/Cha-Tsing",
    screenshots: shots("cha-tsing", [1280, 800], [
      "Chico, the money-saving monkey, says hello",
      "Insights: savings rate and suggested next steps",
    ]),
  },
  {
    id: 8,
    title: "KitaKo",
    slug: "kitako",
    pitch:
      "Undergraduate thesis: an image search that runs entirely on an Android phone and answers Taglish queries as fairly as English ones.",
    description: [
      "Won three awards at CS Expo 2026 as Team Stochastic4: Most Innovative (1st place), Overall Best Thesis (3rd place), and Best Thesis in Algorithms and Mobile Computing Optimization",
      "Led model evaluation on a 300-query human-annotated benchmark: LoRA fine-tuning on 109K Taglish images raised SigLIP-2 Recall@1 from 0.27 to 0.41 (+53%, Tukey p < .001) and mAP from 0.63 to 0.78; Filipino Recall@1 rose from 0.10 to 0.34 while English held steady",
      "Runs fully on the device: 353 ms average search over about 11K photos on a mid-range Android phone, with an HNSW index that is 4.2× faster than exhaustive search and returns the same top result",
      "Shrank the text encoder by 75%, from 1.08 GB to 273 MB, with INT8 quantization at 0.9996+ cosine similarity; chose HNSW over IVF-PQ, which was 91% smaller but lost about 55% of recall",
      "Exported the encoders to ONNX and wrote a Dart tokenizer compatible with Hugging Face's tokenizer.json for the model's 256K-token vocabulary",
    ],
    techStack: ["PyTorch", "Flutter", "ONNX", "C++", "SigLIP-2", "LoRA"],
    category: "Research",
    role: "Thesis lead, model performance & ANN indexing",
    featured: true,
    demoUrl: "https://kitako-stochastic4.vercel.app",
    repoUrl: "https://github.com/Emyol/Stochastic4-Website",
    screenshots: shots("kitako", [1280, 800], [
      "KitaKo landing page: search your photos the way you talk",
      "A Taglish search returning photos on the phone",
      "How KitaKo maps photos by meaning",
    ]),
  },
  {
    id: 9,
    title: "STARSight",
    slug: "starsight",
    pitch:
      "Regional intelligence platform that turns fragmented teacher and school records into a transparent, ranked national capacity-building plan for DOST-SEI's STAR program.",
    description: [
      "Built the Python data pipeline: ingestion, per-teacher profiling, regional aggregation, and a transparent weighted Underserved Area Index scoring engine",
      "Implemented the FastAPI backend exposing REST endpoints, including a CSV upload flow that re-runs the full pipeline with no server restart",
      "Designed a privacy-by-design boundary so no per-teacher data ever leaves the pipeline — only division-level aggregates reach the API",
      "Built for the START a Ton Challenge, a national datathon hosted by the DOST Science Education Institute's STAR Program",
    ],
    techStack: ["Python", "FastAPI", "pandas", "Nuxt 3", "Vue 3", "Leaflet", "Chart.js"],
    category: "Civic Tech",
    role: "Backend Developer",
    featured: false,
    demoUrl: "",
    repoUrl: "https://github.com/Romeo-04/datara",
  },
  {
    id: 10,
    title: "Codex Fuel",
    slug: "codex-fuel",
    pitch:
      "VS Code sidebar extension that visualizes Codex CLI usage limits, built with a privacy-conscious, read-only design.",
    description: [
      "Built a VS Code sidebar extension that reads Codex's local session rollout files and renders usage-window bars (5-hour, weekly/monthly) with reset timing on hover",
      "Designed the default mode to avoid touching credentials, account, or billing data — usage is inferred entirely from local session files",
      "Added an opt-in experimental mode that reads a local auth token to call the ChatGPT usage endpoint, clearly gated behind a settings flag",
      "Shipped as an installable VS Code extension with a configurable refresh interval and lookback window",
    ],
    techStack: ["TypeScript", "VS Code Extension API"],
    category: "Developer Tool",
    role: "Developer",
    featured: false,
    demoUrl: "",
    repoUrl: "https://github.com/Romeo-04/codex-fuel",
  },
  {
    id: 11,
    title: "Kislap",
    slug: "kislap",
    pitch:
      "Free reading game for Filipino children in Grades 1–3. A speech model runs on the child's own device and checks each word they read aloud.",
    description: [
      "Built a read-aloud game where children read a short story sentence by sentence while Ningning the firefly reacts and awards stars and stickers",
      "Runs speech recognition in the browser with Transformers.js, so no audio leaves the device and it works on a family phone",
      "Saves missed words for practice and shows them in syllables, aimed at the 91% of Filipino ten-year-olds who cannot read a simple text (World Bank, 2026)",
      "Ships as an installable PWA for Chrome on laptops and Android phones",
    ],
    techStack: ["React", "TypeScript", "Vite", "Transformers.js", "PWA"],
    category: "EdTech",
    role: "Lead Developer · team of 4",
    featured: true,
    demoUrl: "https://romeo-04.github.io/kislap/",
    repoUrl: "https://github.com/Romeo-04/kislap",
    screenshots: shots("kislap", [1280, 800], [
      "Kislap title screen",
      "Story map with easy, medium and hard stories",
    ]),
  },
  {
    id: 14,
    title: "Creator Revenue-Financing Platform",
    slug: "creator-revenue-financing",
    pitch:
      "Pre-launch lending marketplace for TikTok creators at ED3N Ventures, with income verification and blind lender bidding.",
    description: [
      "Built income verification: shop sales, bank-statement linking, identity checks, and withdrawal-to-bank matching with human review",
      "Built blind lender bidding, capped at central-bank rate ceilings",
      "Engineered the agent operating environment by mapping six domain-specific instruction sets to the code they govern, so conventions applied automatically instead of being restated each session",
      "Hardened project non-negotiables into durable guardrails for credential handling, version-control policy and regulated-language rules, keeping output consistent across long-running work",
    ],
    techStack: ["Next.js", "TypeScript", "PostgreSQL"],
    category: "FinTech",
    role: "Full-Stack Developer · ED3N Ventures",
    featured: false,
    demoUrl: "",
    repoUrl: "",
  },
  {
    id: 15,
    title: "Agent Provisioning Platform",
    slug: "agent-provisioning",
    pitch:
      "Channel-agnostic backend at ED3N Ventures that pairs Telegram and WhatsApp bots through real QR onboarding.",
    description: [
      "Reverse-engineered an undocumented third-party agent API, including its session-token auth scheme and multi-stage pairing lifecycle, enabling real Telegram and WhatsApp QR onboarding with zero frontend changes",
      "Designed and shipped a channel-agnostic FastAPI backend integrating Telegram and WhatsApp bot pairing, replacing a mocked onboarding flow with a production API",
      "Grew backend test coverage from 23 to 40 tests",
    ],
    techStack: ["Python", "FastAPI"],
    category: "Developer Platform",
    role: "Backend Engineer · ED3N Ventures",
    featured: false,
    demoUrl: "",
    repoUrl: "",
  },
];

// --- Achievements ---
export interface Achievement {
  /** The headline on the certificate: a placement or an honour. */
  title: string;
  /** The competition or body behind a placement. */
  event?: string;
  year: string;
  description: string;
  tier: "gold" | "silver" | "bronze" | "special";
  /** The logo on its stamp on the front page. The first three awards have a wall of their own. */
  logo?: StampLogoName;
}

/** An achievement on one line, for lists: "Champion — CyberXploit". */
export function achievementName(a: Achievement): string {
  return a.event ? `${a.title} — ${a.event}` : a.title;
}

/** How many achievements hang on the café wall: the first ones listed. */
export const WALL_FRAMES = 12;

// Awards and honours from the résumé, strongest first. The wall has room for
// the first WALL_FRAMES; the panel and the Quick Order menu list them all.
export const achievementsData: Achievement[] = [
  {
    title: "Champion",
    event: "Philippine Junior Data Science Challenge",
    year: "2026",
    description:
      "Led Team DiagNodes to win the Philippine Junior Data Science Challenge (PJDSC) 2026 with EpiLag-PH, a dengue outbreak forecaster",
    tier: "gold",
  },
  {
    title: "Champion",
    event: "National IT Skills Olympics",
    year: "2026",
    description: "Won the Quiz Bee at the National IT Skills Olympics",
    tier: "gold",
  },
  {
    title: "Champion",
    event: "CyberXploit",
    year: "2026",
    description: "Won FEU Tech's CyberXploit Capture-the-Flag competition",
    tier: "gold",
  },
  {
    title: "1st Runner-Up",
    event: "GDG PUP SEEN",
    year: "2026",
    description: "Placed second in the GDG PUP SEEN Capture-the-Flag",
    tier: "silver",
    logo: "gdg-pup",
  },
  {
    title: "3rd Place",
    event: "P&G Next AIdeathon",
    year: "2026",
    description: "Placed third in the P&G Next AIdeathon Business Case Challenge, in the AI Engineer role",
    tier: "bronze",
    logo: "pg",
  },
  {
    title: "3rd Place",
    event: "OpenAI Campus Hackathon",
    year: "2026",
    description: "Placed third in the FEU Tech OpenAI Campus Hackathon",
    tier: "bronze",
    logo: "openai",
  },
  {
    title: "Rank 2 Top Performing Student",
    year: "A.Y. 2023–2024",
    description: "Ranked 2nd among top performing students for the academic year",
    tier: "gold",
    logo: "feu-tech",
  },
  {
    title: "DOST-SEI Scholar",
    year: "Ongoing",
    description: "Scholar of the Department of Science and Technology's Science Education Institute",
    tier: "special",
    logo: "dost",
  },
  {
    title: "University Elite Scholar",
    year: "Ongoing",
    description: "University Elite Scholar at FEU Institute of Technology",
    tier: "special",
    logo: "feu-tech",
  },
  {
    title: "Top 10 Finalist",
    event: "CSSprint Hackathon",
    year: "2026",
    description: "Top 10 finalist in the CSSprint Hackathon at the University of Santo Tomas",
    tier: "silver",
    logo: "ust-css",
  },
  {
    title: "Finalist",
    event: "Start-A-Ton Datathon",
    year: "2026",
    description: "Finalist in Start-A-Ton, the START-DOST Datathon",
    tier: "silver",
    logo: "start-dost",
  },
  {
    title: "Finalist",
    event: "Algolympics",
    year: "2025",
    description: "Finalist in Algolympics, the national competitive programming contest",
    tier: "silver",
    logo: "up-acm",
  },
  {
    title: "Consistent Gold Dean's Lister",
    year: "Ongoing",
    description: "Gold Dean's List standing every term, with a 3.8 / 4.00 GPA",
    tier: "gold",
    logo: "feu-tech",
  },
  {
    title: "Rank 3 Top Performing Student",
    year: "A.Y. 2025–2026",
    description: "Ranked 3rd among top performing students for the academic year",
    tier: "gold",
    logo: "feu-tech",
  },
  {
    title: "Rank 8 Top Performing Student",
    year: "A.Y. 2024–2025",
    description: "Ranked 8th among top performing students for the academic year",
    tier: "gold",
    logo: "feu-tech",
  },
  {
    title: "TOPCIT Level 3 (Competent)",
    year: "2025",
    description: "Level 3 in the 13th national Test of Practical Competency in IT",
    tier: "silver",
    logo: "topcit",
  },
  {
    title: "3rd Runner-Up",
    event: "First Gen Code Green",
    year: "2024",
    description: "Third runner-up in First Gen Code Green, a national pitching competition",
    tier: "bronze",
    logo: "first-gen",
  },
  // Not on the current résumé; kept from the earlier list.
  {
    title: "DataCamp Scholar",
    year: "2024",
    description: "Selected as a DataCamp Scholar for demonstrating data science aptitude",
    tier: "special",
    logo: "datacamp",
  },
  {
    title: "3rd Placer",
    event: "Kode Kombat Subservience",
    year: "2023",
    description: "Placed third in the Kode Kombat Subservience programming competition",
    tier: "bronze",
    logo: "feu-tech-acm",
  },
];

// --- Programs & certifications ---
// From the résumé. `issued` is the month and year when known, or a status
// such as "In progress"; credentialUrl is the "Show credential" link.
export interface Certification {
  title: string;
  issuer: string;
  issued?: string; // e.g. "Mar 2025"
  credentialId?: string;
  credentialUrl?: string;
  skills?: string[];
}

export const certificationsData: Certification[] = [
  { title: "GCI World 2026 (data science and AI program)", issuer: "University of Tokyo, Matsuo-Iwasawa Lab" },
  { title: "AI Engineer for Data Scientists", issuer: "DataCamp" },
  { title: "Associate Data Analyst", issuer: "DataCamp" },
  { title: "IT Specialist – Python", issuer: "Certiport" },
  { title: "Project Management Ready", issuer: "PMI" },
  { title: "Certified Cybersecurity Practitioner", issuer: "Palo Alto Networks", issued: "In progress" },
];

// --- Off the Clock (the café's secret drink) ---
// Unlocked when a visitor fills the loyalty card. Fill this in with your
// real coffee order, a few hobbies and a fun fact; while it is null the
// card says the barista is still writing it.
export interface OffTheClock {
  coffeeOrder: string;
  hobbies: string[];
  funFact: string;
}

export const offTheClock: OffTheClock | null = null;

// --- Testimonials ---
// People who've worked with Jhezra. Each one stands outside the café with a
// coffee; clicking them opens their card. Replace the placeholders with real
// testimonials (and set placeholder: false): name, role, organisation, how
// you worked together, their words, a photo in public/testimonials, and
// links to their portfolio or LinkedIn. `look` dresses their 3D figure.
export interface Testimonial {
  name: string;
  role: string;
  organization: string;
  /** How they know Jhezra, e.g. "Worked together on the ACMX web team". */
  relationship: string;
  quote: string;
  /** Square photo in public/testimonials, e.g. "/testimonials/jane.webp". */
  photo?: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  /** Their usual order, shown on the cup they're holding. */
  order: string;
  look: {
    skin: string;
    hair: string;
    shirt: string;
    pants: string;
    style: "short" | "bun" | "long" | "cap";
  };
  /** True until a real testimonial replaces this entry. */
  placeholder?: boolean;
}

export const testimonialsData: Testimonial[] = [
  {
    name: "Testimonial coming soon",
    role: "Teammate",
    organization: "FEU Tech ACM Student Chapter",
    relationship: "Reserved for someone from the ACMX web team",
    quote: "This spot is saved for a teammate's words. The barista is collecting testimonials and this one is still brewing.",
    order: "Caramel latte",
    look: { skin: "#c68863", hair: "#2a1d17", shirt: "#669bbc", pants: "#2b2b2e", style: "bun" },
    placeholder: true,
  },
  {
    name: "Testimonial coming soon",
    role: "Mentor",
    organization: "ED3N Ventures",
    relationship: "Reserved for a mentor from the internship",
    quote: "This spot is saved for a mentor's words. The barista is collecting testimonials and this one is still brewing.",
    order: "Flat white",
    look: { skin: "#f1c7a5", hair: "#5a3a22", shirt: "#8cb369", pants: "#3d405b", style: "short" },
    placeholder: true,
  },
  {
    name: "Testimonial coming soon",
    role: "Collaborator",
    organization: "Hackathon team",
    relationship: "Reserved for a hackathon teammate",
    quote: "This spot is saved for a collaborator's words. The barista is collecting testimonials and this one is still brewing.",
    order: "Iced matcha",
    look: { skin: "#8d5a3b", hair: "#111111", shirt: "#e4572e", pants: "#29335c", style: "cap" },
    placeholder: true,
  },
];
