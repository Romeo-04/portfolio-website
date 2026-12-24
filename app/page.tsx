import CafeShell from "@/components/cafe/cafe-shell";
import QuickOrderMenu from "@/components/menu/quick-order";
import { loadSpecials } from "@/lib/cafe/load-specials";

export default async function Home() {
  const specials = await loadSpecials();
  return (
    <CafeShell specials={specials}>
      <QuickOrderMenu specials={specials.map((s) => s.project)} />
    </CafeShell>
  );
}
