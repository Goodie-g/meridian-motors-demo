"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth/session";
import {
  createVehicle,
  deleteVehicle,
  setVehicleAvailability,
  setVehicleFeatured,
  setVehicleStatus,
  updateVehicle,
} from "@/lib/data/repository";
import type { Availability, VehicleInput, VehicleStatus } from "@/lib/types";
import { vehicleSchema } from "@/lib/validation";

export interface VehicleActionState {
  status: "idle" | "error";
  message: string;
  errors?: Record<string, string[]>;
}

function parseJsonField(value: FormDataEntryValue | null, field: string) {
  if (typeof value !== "string" || !value) {
    throw new Error(`Missing ${field}`);
  }
  return JSON.parse(value) as unknown;
}

function revalidateVehicle(slug?: string) {
  revalidatePath("/inventory");
  revalidatePath("/admin/vehicles");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/media");
  if (slug) revalidatePath(`/inventory/${slug}`);
}

export async function saveVehicleAction(
  _previous: VehicleActionState,
  formData: FormData,
): Promise<VehicleActionState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");

  let features: unknown;
  let images: unknown;
  try {
    features = parseJsonField(formData.get("features"), "features");
    images = parseJsonField(formData.get("images"), "images");
  } catch {
    return {
      status: "error",
      message:
        "The vehicle data could not be read. Refresh the page and try again.",
    };
  }

  const parsed = vehicleSchema.safeParse({
    make: formData.get("make"),
    model: formData.get("model"),
    year: formData.get("year"),
    price: formData.get("price"),
    currency: formData.get("currency") || "TZS",
    condition: formData.get("condition"),
    bodyType: formData.get("bodyType"),
    stockReference: formData.get("stockReference"),
    mileage: formData.get("mileage"),
    transmission: formData.get("transmission"),
    fuelType: formData.get("fuelType"),
    engineCapacity: formData.get("engineCapacity"),
    driveType: formData.get("driveType"),
    exteriorColour: formData.get("exteriorColour"),
    interiorColour: formData.get("interiorColour"),
    seatingCapacity: formData.get("seatingCapacity"),
    registrationYear: formData.get("registrationYear") || "",
    shortDescription: formData.get("shortDescription"),
    description: formData.get("description"),
    vehicleHistory: formData.get("vehicleHistory") || "",
    additionalNotes: formData.get("additionalNotes") || "",
    features,
    images,
    status: formData.get("status"),
    availability: formData.get("availability"),
    isFeatured: formData.get("isFeatured") === "on",
    slug: formData.get("slug") || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields before saving.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const input = parsed.data as VehicleInput;

  try {
    const vehicle = id
      ? await updateVehicle(id, input)
      : await createVehicle(input);
    revalidateVehicle(vehicle.slug);
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "The vehicle could not be saved.",
    };
  }

  redirect(`/admin/vehicles?saved=${id ? "updated" : "created"}`);
}

export async function adminTogglePublishedAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status") as VehicleStatus;
  if (!id || (status !== "draft" && status !== "published")) return;
  const vehicle = await setVehicleStatus(id, status);
  revalidateVehicle(vehicle.slug);
}

export async function adminToggleFeaturedAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const featured = formData.get("featured") === "true";
  if (!id) return;
  const vehicle = await setVehicleFeatured(id, featured);
  revalidateVehicle(vehicle.slug);
}

export async function adminSetAvailabilityAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const availability = formData.get("availability") as Availability;
  if (!id || !["available", "reserved", "sold"].includes(availability)) return;
  const vehicle = await setVehicleAvailability(id, availability);
  revalidateVehicle(vehicle.slug);
}

export async function adminDeleteVehicleAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const vehicle = await deleteVehicle(id);
  revalidateVehicle(vehicle.slug);
  redirect("/admin/vehicles?deleted=1");
}
