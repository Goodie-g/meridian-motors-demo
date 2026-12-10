import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/page-header";
import { VehicleForm } from "@/components/admin/vehicle-form";
import { Button } from "@/components/ui/button";
import {
  getAdminVehicleById,
  getDealershipSettings,
} from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Edit vehicle" };

export default async function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (isSupabaseConfigured()) return null;
  const { id } = await params;
  const [vehicle, settings] = await Promise.all([
    getAdminVehicleById(id),
    getDealershipSettings(),
  ]);

  if (!vehicle) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow={`Inventory · ${vehicle.stockReference}`}
        title={`${vehicle.make} ${vehicle.model}`}
        description={`Model year ${vehicle.year} · ${vehicle.bodyType} · ${vehicle.status === "draft" ? "currently a draft" : "published"}.`}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/vehicles">
                <ArrowLeft className="size-3.5" />
                All vehicles
              </Link>
            </Button>
            {vehicle.status === "published" && (
              <Button asChild size="sm">
                <Link href={`/inventory/${vehicle.slug}`} target="_blank">
                  View live
                  <ExternalLink className="size-3.5" />
                </Link>
              </Button>
            )}
          </>
        }
      />
      <VehicleForm vehicle={vehicle} currency={settings.currency} />
    </>
  );
}
