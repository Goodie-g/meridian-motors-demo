import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/page-header";
import { VehicleForm } from "@/components/admin/vehicle-form";
import { Button } from "@/components/ui/button";
import { getDealershipSettings } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "New vehicle" };

export default async function NewVehiclePage() {
  if (isSupabaseConfigured()) return null;
  const settings = await getDealershipSettings();

  return (
    <>
      <AdminPageHeader
        eyebrow="Inventory"
        title="Add a vehicle"
        description="Build the listing in stages. You can save as a draft at any point and publish when the photography and details are ready."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/vehicles">
              <ArrowLeft className="size-3.5" />
              Back to vehicles
            </Link>
          </Button>
        }
      />
      <VehicleForm currency={settings.currency} />
    </>
  );
}
