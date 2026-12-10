import type { Metadata } from "next";

import { ReportsBoard } from "@/components/admin/reports-board";
import { getSaleVehicles, getSales } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Reports" };
export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  if (isSupabaseConfigured()) return null;
  const [sales, vehicles] = await Promise.all([
    getSales(),
    getSaleVehicles(),
  ]);

  return <ReportsBoard sales={sales} vehicles={vehicles} />;
}
