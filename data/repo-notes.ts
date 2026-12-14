import type { Project } from "@/data/portfolio";

// ============================================================
// REPO NOTES
// ============================================================
// What the pop-up says about a GitHub repo on the specials shelf. The shelf
// fills itself with the most recently pushed repos, so a repo without a note
// still opens: it falls back to its GitHub description and language (see
// specialProject in lib/cafe/specials.ts). Keys are lower-case repo names.
// Everything here comes from each repo's own README and product notes.
// ============================================================

export type RepoNote = Pick<Project, "pitch" | "description" | "techStack" | "category" | "role"> & {
  demoUrl?: string;
};

export const repoNotes: Record<string, RepoNote> = {
  "floating-clawd": {
    pitch: "A pixel-art desktop companion for Windows that keeps today's to-do list one tap away.",
    description: [
      "Built an Electron app where a small pixel Clawd floats on the desktop, opens today's list when tapped, and changes mood with what is left on it",
      "Made the list work offline: changes queue on the device, sync through Supabase Realtime, and the latest edit wins",
      "Protected each account's tasks with Postgres row-level security and email sign-in",
      "Added alerts for when an Orca coding agent finishes its work",
    ],
    techStack: ["JavaScript", "Electron", "Supabase", "PostgreSQL", "Vitest"],
    category: "Desktop App",
    role: "Developer · personal project",
  },
  "remote-manager": {
    pitch: "A private web app that controls a Windows PC from a phone: Claude Code, live screen, terminal and files.",
    description: [
      "Built a phone interface for running Claude Code on the PC, with live tool calls and model settings",
      "Added live screen control with touch gestures, real PowerShell tabs, a file browser and a system monitor",
      "Kept it off the public internet: the server listens only on the PC itself, is reached through Tailscale, and sits behind a password with lockout",
      "Wrote it in Node.js and plain HTML, CSS and JavaScript, with no build step, and made it installable on the home screen",
    ],
    techStack: ["Node.js", "JavaScript", "WebSockets", "xterm.js", "Tailscale"],
    category: "Developer Tool",
    role: "Developer",
  },
  kapyba: {
    pitch: "Two-tap dish ratings that help karinderya owners decide what to cook, and buy, tomorrow.",
    description: [
      "Built QR ratings that need no account: a customer scans the stall's code, picks a dish and taps a face",
      "Gave owners a dish-by-dish view of what customers liked and why, with suggested servings and a shopping list for the next day",
      "Designed for fairness: critical feedback reaches the owner privately first, and a public score appears only after enough ratings from different people",
      "Saved taps on the phone when the signal drops and sent them once it returns",
    ],
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle ORM", "Playwright"],
    category: "Food & Community",
    role: "Developer · Team Kapybytes, CSSPRINT 2026",
    demoUrl: "https://kapyba.vercel.app",
  },
  sakto: {
    pitch: "A budgeting app that tells Filipino students, in plain language, whether this week's baon will last.",
    description: [
      "Built a Flutter app that splits an allowance into envelopes and forecasts each one, instead of showing a single pooled balance",
      "Wrote the forecasting engine in pure Dart with unit tests, using Monte Carlo simulation to show a range of likely outcomes",
      "Kept the numbers trustworthy: the engine computes every figure, and a guard checks the wording around it",
      "Stored everything on the phone in an encrypted database, so it works offline",
    ],
    techStack: ["Flutter", "Dart", "Riverpod", "Drift", "SQLCipher"],
    category: "FinTech",
    role: "Developer",
  },
  tessera: {
    pitch: "Turns a photo of medicine bottles into a ranked list of documented interaction risks, each linked to its FDA label.",
    description: [
      "Built a pipeline that reads every label in a photo with a vision model, then matches each drug to its RxNorm code",
      "Made it refuse to guess: when two drug names are too close to call, it hands the choice back to the user",
      "Ranked interactions from a table built from FDA labels, and checked every AI-written explanation against the passage it cites",
      "Limited what the reasoning service receives to numeric drug codes, with no names, dates or photos",
    ],
    techStack: ["Python", "FastAPI", "React Native", "Expo", "NVIDIA Nemotron"],
    category: "Health AI",
    role: "Developer",
    demoUrl: "https://tessera-jade-gamma.vercel.app",
  },
  "project-agos": {
    pitch: "A flood early-warning concept for Zambales, told as a data story with every figure traced to its source.",
    description: [
      "Built the data story for a system that would turn river sensors and rainfall into hours of warning for households",
      "Wrote reproducible Python scripts that prepare regional risk and rainfall data for SAP Analytics Cloud",
      "Kept a citation register, so each number records its source, date and geographic scope",
      "Designed alert screens for residents, barangay officers and local engineers",
    ],
    techStack: ["Python", "SAP Analytics Cloud", "HTML"],
    category: "Data Storytelling",
    role: "Team entry · ASEAN Data Science Explorers 2026",
  },
  "pom-pom": {
    pitch: "A Pomodoro timer for students where a small ink creature grows only on focused minutes.",
    description: [
      "Built a timer that pauses when you leave the tab and keeps only the minutes you really focused",
      "Credited those minutes to the active task and to the Inklet, a creature that evolves through six stages",
      "Shipped it as an installable web app that works offline and needs no account",
    ],
    techStack: ["JavaScript", "HTML", "CSS", "PWA"],
    category: "Productivity",
    role: "Developer",
    demoUrl: "https://romeo-04.github.io/pom-pom/",
  },
};
