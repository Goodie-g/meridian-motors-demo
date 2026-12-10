"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CarFront } from "lucide-react";
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/page-header";
import { VehicleForm } from "@/components/admin/vehicle-form";
import { Button } from "@/components/ui/button";
import type { VehicleActionState } from "@/app/actions/vehicles";
import { useSandbox } from "@/lib/sandbox/context";

export function VehicleEditSection({ vehicleId }: { vehicleId?: string }) {
  const { data, saveVehicle, uploadVehicleImages } = useSandbox();
  const router = useRouter();

  const vehicle = vehicleId
    ? data.vehicles.find((item) => item.id === vehicleId)
    : undefined;

  const action = useCallback(
    async (
      previous: VehicleActionState,
      formData: FormData,
    ): Promise<VehicleActionState> => {
      const result = await saveVehicle(previous, formData);
      if (result.status !== "error") {
        toast.success(
          vehicleId
            ? "Vehicle changes saved in this browser."
            : "Vehicle created in this browser.",
        );
        router.push("/admin/vehicles");
      }
      return result;
    },
    [router, saveVehicle, vehicleId],
  );

  if (vehicleId && !vehicle) {
    return (
      <>
        <AdminPageHeader
          eyebrow="Inventory"
          title="Vehicle not found"
          description="This listing is not part of the device-local collection. It may have been deleted or reset."
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/vehicles">
                <ArrowLeft className="size-3.5" />
                Back to vehicles
              </Link>
            </Button>
          }
        />
        <div className="admin-panel flex flex-col items-center justify-center px-4 py-20 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-sand">
            <CarFront className="size-5 text-ink-muted" />
          </span>
          <p className="mt-4 text-sm font-medium text-ink">
            That vehicle is no longer here.
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
            The device-local preview may have been reset, or the listing was
            deleted in another tab.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link href="/admin/vehicles">Return to inventory</Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        eyebrow={
          vehicle ? `Inventory · ${vehicle.stockReference}` : "Inventory"
        }
        title={vehicle ? `${vehicle.make} ${vehicle.model}` : "Add a vehicle"}
        description={
          vehicle
            ? `Model year ${vehicle.year} · ${vehicle.bodyType} · ${vehicle.condition}. Editing the browser's copy only.`
            : "Build the listing in stages. You can save it as a draft at any point and publish when the details are ready."
        }
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/vehicles">
              <ArrowLeft className="size-3.5" />
              Back to vehicles
            </Link>
          </Button>
        }
      />

      <VehicleForm
        vehicle={vehicle}
        currency={data.settings.currency}
        action={action}
        upload={uploadVehicleImages}
      />
    </>
  );
}
