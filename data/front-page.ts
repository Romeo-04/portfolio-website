// ============================================================
// FRONT PAGE COPY
// ============================================================
// The short lines on the front page. Facts, names, dates and links stay in
// data/portfolio.ts and data/repo-notes.ts; this file only says them in
// fewer words. Tests check that nothing is missing here, and that every
// number here is also in the project's own entry.
// ============================================================

import type { SkillTier } from "@/data/portfolio";
import type { Cutout } from "@/lib/front/shapes";

/** Cut-out colours: the paper, and the text that stays readable on it. */
export const PAPERS = {
  red: ["#f5330f", "#220c04"],
  ube: ["#5b2bc2", "#fff1da"],
  pandan: ["#07753f", "#fff1da"],
  berry: ["#ff7fa8", "#220c04"],
  lemon: ["#ffe14d", "#220c04"],
  roast: ["#2a0f06", "#fff1da"],
  caramel: ["#ff8a1f", "#220c04"],
  honey: ["#ffb81c", "#220c04"],
  foam: ["#fff8ea", "#220c04"],
} as const;
export type Paper = keyof typeof PAPERS;

/** Every stop on the loyalty card, in page order: the id on the page and its name. */
export const stops = [
  ["top", "Jhez Café"],
  ["epilag", "EpiLag-PH"],
  ["kitako", "KitaKo"],
  ["kislap", "Kislap"],
  ["cs-expo-2026", "CS Expo 2026"],
  ["homestead", "Homestead"],
  ["wall", "Wall of fame"],
  ["loyalty", "Loyalty card"],
  ["roast", "Roast log"],
  ["tutor", "Peer tutor"],
  ["specials", "Specials"],
  ["barista", "Barista"],
  ["ingredients", "Ingredients"],
  ["checkout", "Checkout"],
] as const;
/** How many of the stops share the pinned stage at the top. */
export const STAGE_STOPS = 7;

/** One featured project on the stage. Keys are slugs from projectsData, in the order they are served. */
export interface StopCopy {
  headline: string;
  line: string;
  rows: readonly (readonly [label: string, value: string])[];
  /** what the project won, as paper splats on the side of its ticket */
  awards?: { event: string; wins: readonly { big: string; small: string; shape: Cutout; paper: Paper }[] };
  /** the link to the live project */
  open: string;
}

export const stopCopy = {
  epilag: {
    headline: "Forecasts dengue 2–8 weeks ahead across the Philippines, then tells health offices what to do.",
    line: "I led Team DiagNodes and built the forecasting model.",
    rows: [
      ["2019 outbreaks flagged", "30 of 32"],
      ["Head start", "4 weeks"],
      ["Error vs. baseline", "32–70% lower"],
      ["PJDSC 2026", "Champion"],
    ],
    open: "Open app",
  },
  kitako: {
    headline: "Photo search that speaks Taglish and runs entirely on the phone.",
    line: "My undergraduate thesis. I lead model performance and search indexing.",
    rows: [
      ["Right photo first", "0.27 to 0.41"],
      ["In Filipino", "0.10 to 0.34"],
      ["Search 11K photos", "353 ms"],
      ["Text encoder", "1.08 GB to 273 MB"],
    ],
    awards: {
      event: "CS Expo 2026",
      wins: [
        { big: "1st", small: "Most Innovative", shape: "splat", paper: "honey" },
        { big: "3rd", small: "Overall Best Thesis", shape: "scallop", paper: "foam" },
        { big: "Best Thesis", small: "Algorithms and Mobile Computing Optimization", shape: "burst", paper: "caramel" },
      ],
    },
    open: "See KitaKo",
  },
  kislap: {
    headline: "A free reading game for Filipino children. It listens, and their voice never leaves the device.",
    line: "Read Ningning a line. Press each word.",
    rows: [
      ["For", "Grades 1–3"],
      ["My role", "Lead developer, team of 4"],
    ],
    open: "Play Kislap",
  },
  "cs-expo-2026": {
    headline: "Tickets, doors and a website for FEU Tech’s capstone showcase.",
    line: "I led the backend team, and fixed a live ticket failure within 30 minutes, mid-event.",
    rows: [
      ["My role", "Head of Development, Backend"],
      ["Built", "QR registration, door scanners"],
    ],
    open: "Visit site",
  },
  homestead: {
    headline: "Up to four astronauts scavenge parts, build a spacecraft, fly it and land.",
    line: "A co-op game for the NASA Space Apps Challenge 2026.",
    rows: [
      ["One run", "Ten minutes"],
      ["Crew", "Up to four, online"],
      ["Team", "Six people"],
      ["My seat", "Pilot and Comms: two of the four flight stations"],
    ],
    open: "Play it",
  },
} satisfies Record<string, StopCopy>;
export type StopSlug = keyof typeof stopCopy;

/** The EpiLag map: 86 provinces by alert level, in the forecast made for 2 June 2019. */
export const epilagKey = {
  note: "The mosquito is now a real forecast: 2 June 2019, four weeks ahead.",
  levels: [
    ["#f5330f", "20 on warning"],
    ["#ff8a1f", "27 on watch"],
    ["#ffc72e", "7 above usual"],
    ["#8a5a3a", "32 normal"],
  ],
} as const;

/** The searches a visitor can try on KitaKo. The key names the picture that the beans form. */
export const searches = [
  { key: "sunset", text: "sunset sa beach" },
  { key: "flowers", text: "mga bulaklak sa garden" },
  { key: "pool", text: "swimming sa pool" },
] as const;

/** The line a visitor reads to Ningning: each word, and how it is read. */
export const readLine = [
  ["Dahan-dahan", "da-han-da-han"],
  ["nilang", "ni-lang"],
  ["diniligan", "di-ni-li-gan"],
  ["ang", "ang"],
  ["sampaguita.", "sam-pa-gui-ta."],
] as const;

/** What the CS Expo door says. The beans form a real code that opens the CS Expo site. */
export const doorLines = {
  ready: "This code is real. Point your phone at it.",
  readyOnPhone: "This code is real. Try another phone.",
  scan: "Scan ticket",
  accepted: "Ticket accepted. Now try to sneak in twice.",
  scanAgain: "Scan it again",
  refused: "Already used. The door scanners catch duplicates, even offline.",
} as const;

/** One championship on the podium: what it was for, its block, and the people on top of it. */
export interface ChampionCopy {
  line: string;
  paper: Paper;
  /** the colour that drips down the block */
  icing: Paper;
  /** a cut-out photo in public/front/champions */
  photo: { file: string; size: readonly [width: number, height: number]; alt: string };
}

/** The championships, by event name in achievementsData. */
export const championCopy: Record<string, ChampionCopy> = {
  "Philippine Junior Data Science Challenge": {
    line: "Led Team DiagNodes to the title with EpiLag-PH.",
    paper: "honey",
    icing: "red",
    photo: { file: "pjdsc.webp", size: [1000, 703], alt: "Team DiagNodes with the champion trophy and their certificates" },
  },
  "National IT Skills Olympics": {
    line: "Won the Quiz Bee.",
    paper: "foam",
    icing: "pandan",
    photo: { file: "nitso.webp", size: [900, 489], alt: "Five people from FEU Tech with the school flag and certificates" },
  },
  CyberXploit: {
    line: "Won FEU Tech’s Capture-the-Flag competition.",
    paper: "ube",
    icing: "lemon",
    photo: { file: "cyberxploit.webp", size: [1000, 317], alt: "Six people at the CyberXploit awarding" },
  },
};

/** The order tickets on the roast log, by title in experienceData. The tutor has a room instead. */
export const roastLines: Record<string, readonly string[]> = {
  "Incoming IT Intern": ["Joining Global Business Services."],
  "Software Engineering Intern": [
    "Redesigned the onboarding prompt of onnit.ai, a personal AI agent, and moved 12 dissatisfied testers to full use of it.",
    "Shipped a FastAPI backend that connects agents to Telegram and WhatsApp, growing its tests from 23 to 40.",
    "Wrote the team’s six agent instruction sets, plus guardrails for credentials, version control and regulated language.",
    "Built income verification and blind lender bidding for a pre-launch lending marketplace.",
  ],
  "Head of Development, Backend": [
    "Split the system into modules, reviewed pull requests, set branching rules, and built QR registration and venue-locked door scanners.",
  ],
  "Lead Web Developer": [
    "Led beginner and junior developers and built the chapter’s merchandise shop, serving 400+ members.",
  ],
  "Director for Academics": ["Ran review sessions, peer tutorials and institute competitions."],
};

/** The tutor's room. The quote is the owner's own, from the iCARE poster. */
export const tutorCopy = {
  /** the title in experienceData */
  role: "Peer Tutor",
  years: "3 years",
  title: ["“Ohh, ganun", "pala yun”"],
  quote: {
    before: "I believe a good tutor asks questions, listens, and helps other students find the answer independently. Hearing a student say ‘",
    filipino: "Ohh, ganun pala yun",
    after: "’ is the best part of it.",
  },
  photos: [
    { file: "table-960.webp", size: [960, 800], alt: "A tutoring session: three people around a table with open books" },
    { file: "study-960.webp", size: [960, 689], alt: "Three people reading together at a round table" },
  ],
} as const;

export interface StickerCopy {
  /** a shorter name, where the full title does not fit */
  name?: string;
  line: string;
  shape: Cutout;
  paper: Paper;
}

/** The peel-off stickers, by slug. GitHub repos have a "repo-" slug. */
export const stickerCopy: Record<string, StickerCopy> = {
  "cha-tsing": { line: "Budgeting with a monkey who reacts to your spending", shape: "splat", paper: "red" },
  "repo-sakto": { line: "Tells students if this week’s baon will last", shape: "cup", paper: "pandan" },
  "repo-kapyba": { line: "Two-tap ratings help karinderya owners pick what to cook", shape: "blob", paper: "ube" },
  "repo-pom-pom": { line: "An ink creature that grows only on focused minutes", shape: "burst", paper: "roast" },
  "repo-floating-clawd": { line: "A pixel desktop companion that keeps your to-do list", shape: "scallop", paper: "caramel" },
  "codex-fuel": { line: "VS Code sidebar that shows Codex CLI usage limits", shape: "scallop", paper: "lemon" },
  "agent-provisioning": {
    name: "Agent Provisioning",
    line: "Real QR onboarding for Telegram and WhatsApp bots, at ED3N",
    shape: "splat",
    paper: "berry",
  },
  "creator-revenue-financing": {
    name: "Creator Financing",
    line: "Pre-launch lending marketplace for TikTok creators, at ED3N",
    shape: "blob",
    paper: "red",
  },
  archeon: { line: "Finds why an engineering decision was made, with sources", shape: "cup", paper: "ube" },
  "repo-tessera": { line: "A photo of medicine bottles becomes ranked interaction risks", shape: "burst", paper: "foam" },
  starsight: { line: "School records become a ranked national training plan", shape: "splat", paper: "roast" },
  "finhealth-platform": { name: "FinHealth", line: "Explainable health scores for rural banks", shape: "scallop", paper: "pandan" },
  "citysense-live-geo": { name: "CitySense", line: "A live map cockpit for urban planners", shape: "blob", paper: "caramel" },
  "repo-project-agos": { line: "Flood early-warning concept for Zambales", shape: "splat", paper: "ube" },
  "repo-remote-manager": { line: "Runs a Windows PC from a phone, Claude Code included", shape: "burst", paper: "berry" },
  arkirev: { line: "A floor plan revision becomes a field brief and budget exposure", shape: "cup", paper: "red" },
  "acmx-merch-shop": {
    name: "ACMX Merch Shop",
    line: "Online shop for a 400+ member student organization",
    shape: "cup",
    paper: "lemon",
  },
  trackhab: { line: "Habits with streaks, analytics and heatmaps", shape: "scallop", paper: "roast" },
};

/** What each skill tier means, in tiers from lightest to darkest roast. */
export const tierNotes = {
  experimental: "trying out",
  seasonal: "in rotation",
  house: "what I reach for first",
} satisfies Record<SkillTier, string>;

/** The badges beside the portrait. */
export const baristaFacts = [
  { big: "3.8", small: "GPA", shape: "splat", paper: "red" },
  { big: "DOST-SEI", small: "Scholar", shape: "scallop", paper: "lemon" },
  { big: "University Elite", small: "Scholar", shape: "burst", paper: "berry" },
] as const satisfies readonly { big: string; small: string; shape: Cutout; paper: Paper }[];
