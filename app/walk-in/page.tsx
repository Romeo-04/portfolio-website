import type { Metadata } from "next";
import CafeShell from "@/components/cafe/cafe-shell";
import QuickOrderMenu from "@/components/menu/quick-order";
import { personalInfo, siteConfig } from "@/data/portfolio";
import { loadSpecials } from "@/lib/cafe/load-specials";

export const metadata: Metadata = {
  title: `Walk in to Jhez Café — ${siteConfig.name}`,
  description: `The portfolio of ${personalInfo.name} as a 3D café you walk through, with the whole menu as plain text.`,
  alternates: { canonical: "/walk-in" },
};

/** The 3D café, with the plain HTML menu for phones, search engines and browsers without WebGL. */
export default async function WalkIn() {
  const specials = await loadSpecials();
  return (
    <CafeShell specials={specials}>
      <QuickOrderMenu specials={specials.map((s) => s.project)} />
    </CafeShell>
  );
}
