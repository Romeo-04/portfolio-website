import type { Viewport } from "next";
import { Courier_Prime } from "next/font/google";
import FrontPage from "@/components/front/front-page";
import { loadSpecials } from "@/lib/cafe/load-specials";

const ticket = Courier_Prime({ variable: "--font-ticket", subsets: ["latin"], weight: "700", display: "swap" });

export const viewport: Viewport = { themeColor: "#f5330f" };

export default async function Home() {
  const specials = await loadSpecials();
  return <FrontPage repos={specials.map((s) => s.project)} ticketFont={ticket.variable} />;
}
