import { z } from "zod";

import type {
  Availability,
  DealershipSettings,
  EnquiryStatus,
  Sale,
  SaleInput,
  Vehicle,
  VehicleImage,
  VehicleInput,
  VehicleStatus,
} from "@/lib/types";
import {
  passwordChangeSchema,
  saleSchema,
  settingsSchema,
  vehicleSchema,
} from "@/lib/validation";
import { slugify } from "@/lib/utils";

import type { SandboxMedia, SandboxState } from "./types";

function newId(prefix: string) {
  const uuid =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${uuid}`;
}

function uniqueSlug(base: string, vehicles: Vehicle[], excludeId?: string) {
  let candidate = slugify(base) || `vehicle-${Date.now()}`;
  let count = 2;
  while (
    vehicles.some(
      (vehicle) => vehicle.slug === candidate && vehicle.id !== excludeId,
    )
  ) {
    candidate = `${slugify(base)}-${count}`;
    count += 1;
  }
  return candidate;
}

function buildImages(
  vehicleId: string,
  input: VehicleInput,
  timestamp: string,
): VehicleImage[] {
  return input.images.map((image, index) => ({
    id: `${vehicleId}-img-${newId("i")}`,
    vehicleId,
    storagePath: image.storagePath,
    url: image.url,
    altText:
      image.altText ||
      `${input.year} ${input.make} ${input.model} — photograph ${index + 1}`,
    displayOrder: index,
    isPrimary: index === 0,
    createdAt: timestamp,
  }));
}

export function saveVehicleToState(
  state: SandboxState,
  id: string,
  input: VehicleInput,
): SandboxState {
  const now = new Date().toISOString();

  if (id) {
    const index = state.vehicles.findIndex((vehicle) => vehicle.id === id);
    if (index === -1) throw new Error("Vehicle not found");

    const existing = state.vehicles[index];
    const updated: Vehicle = {
      ...existing,
      make: input.make,
      model: input.model,
      year: input.year,
      price: input.price,
      currency: input.currency,
      mileage: input.mileage,
      transmission: input.transmission,
      fuelType: input.fuelType,
      engineCapacity: input.engineCapacity,
      bodyType: input.bodyType,
      condition: input.condition,
      exteriorColour: input.exteriorColour,
      interiorColour: input.interiorColour,
      driveType: input.driveType,
      seatingCapacity: input.seatingCapacity,
      registrationYear: input.registrationYear,
      shortDescription: input.shortDescription,
      description: input.description,
      vehicleHistory: input.vehicleHistory,
      additionalNotes: input.additionalNotes,
      status: input.status,
      availability: input.availability,
      isFeatured: input.isFeatured,
      stockReference: input.stockReference,
      features: input.features.map((feature, featureIndex) => ({
        id: `${id}-feat-${featureIndex}-${newId("f")}`,
        name: feature.name,
        category: feature.category,
      })),
      images: buildImages(id, input, now),
      updatedAt: now,
      publishedAt:
        input.status === "published" ? existing.publishedAt ?? now : null,
    };

    return {
      ...state,
      vehicles: state.vehicles.map((vehicle, itemIndex) =>
        itemIndex === index ? updated : vehicle,
      ),
      updatedAt: now,
    };
  }

  const vehicleId = newId("veh");
  const vehicle: Vehicle = {
    id: vehicleId,
    slug: uniqueSlug(`${input.year} ${input.make} ${input.model}`, state.vehicles),
    make: input.make,
    model: input.model,
    year: input.year,
    price: input.price,
    currency: input.currency,
    mileage: input.mileage,
    transmission: input.transmission,
    fuelType: input.fuelType,
    engineCapacity: input.engineCapacity,
    bodyType: input.bodyType,
    condition: input.condition,
    exteriorColour: input.exteriorColour,
    interiorColour: input.interiorColour,
    driveType: input.driveType,
    seatingCapacity: input.seatingCapacity,
    registrationYear: input.registrationYear,
    shortDescription: input.shortDescription,
    description: input.description,
    vehicleHistory: input.vehicleHistory,
    additionalNotes: input.additionalNotes,
    status: input.status,
    availability: input.availability,
    isFeatured: input.isFeatured,
    stockReference: input.stockReference,
    features: input.features.map((feature, featureIndex) => ({
      id: `${vehicleId}-feat-${featureIndex}-${newId("f")}`,
      name: feature.name,
      category: feature.category,
    })),
    images: buildImages(vehicleId, input, now),
    createdAt: now,
    updatedAt: now,
    publishedAt: input.status === "published" ? now : null,
  };

  return {
    ...state,
    vehicles: [vehicle, ...state.vehicles],
    updatedAt: now,
  };
}

export function deleteVehicleFromState(
  state: SandboxState,
  id: string,
): SandboxState {
  return {
    ...state,
    vehicles: state.vehicles.filter((vehicle) => vehicle.id !== id),
    enquiries: state.enquiries.map((enquiry) =>
      enquiry.vehicleId === id
        ? { ...enquiry, vehicleId: null, vehicle: null }
        : enquiry,
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function setVehicleStatusInState(
  state: SandboxState,
  id: string,
  status: VehicleStatus,
): SandboxState {
  const now = new Date().toISOString();
  return {
    ...state,
    vehicles: state.vehicles.map((vehicle) =>
      vehicle.id === id
        ? {
            ...vehicle,
            status,
            updatedAt: now,
            publishedAt:
              status === "published" ? vehicle.publishedAt ?? now : null,
          }
        : vehicle,
    ),
    updatedAt: now,
  };
}

export function setVehicleFeaturedInState(
  state: SandboxState,
  id: string,
  isFeatured: boolean,
): SandboxState {
  const now = new Date().toISOString();
  return {
    ...state,
    vehicles: state.vehicles.map((vehicle) =>
      vehicle.id === id ? { ...vehicle, isFeatured, updatedAt: now } : vehicle,
    ),
    updatedAt: now,
  };
}

export function setVehicleAvailabilityInState(
  state: SandboxState,
  id: string,
  availability: Availability,
): SandboxState {
  const now = new Date().toISOString();
  return {
    ...state,
    vehicles: state.vehicles.map((vehicle) =>
      vehicle.id === id
        ? { ...vehicle, availability, updatedAt: now }
        : vehicle,
    ),
    updatedAt: now,
  };
}

export function setEnquiryStatusInState(
  state: SandboxState,
  id: string,
  status: EnquiryStatus,
): SandboxState {
  const now = new Date().toISOString();
  return {
    ...state,
    enquiries: state.enquiries.map((enquiry) =>
      enquiry.id === id ? { ...enquiry, status, updatedAt: now } : enquiry,
    ),
    updatedAt: now,
  };
}

export function deleteEnquiryFromState(
  state: SandboxState,
  id: string,
): SandboxState {
  return {
    ...state,
    enquiries: state.enquiries.filter((enquiry) => enquiry.id !== id),
    updatedAt: new Date().toISOString(),
  };
}

export function saveSaleToState(
  state: SandboxState,
  input: SaleInput,
): SandboxState {
  const vehicle = state.vehicles.find((item) => item.id === input.vehicleId);
  if (!vehicle) throw new Error("Choose a vehicle that is still in stock.");

  const now = new Date().toISOString();
  const sale: Sale = {
    id: newId("sale"),
    vehicleId: vehicle.id,
    vehicle: {
      id: vehicle.id,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      stockReference: vehicle.stockReference,
    },
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    customerEmail: input.customerEmail ?? null,
    salePrice: input.salePrice,
    amountPaid: input.amountPaid,
    currency: vehicle.currency,
    paymentMethod: input.paymentMethod,
    soldAt: new Date(input.soldAt).toISOString(),
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  };

  return {
    ...state,
    sales: [sale, ...state.sales],
    vehicles: state.vehicles.map((item) =>
      item.id === vehicle.id
        ? { ...item, availability: "sold", updatedAt: now }
        : item,
    ),
    updatedAt: now,
  };
}

export function deleteSaleFromState(
  state: SandboxState,
  id: string,
): SandboxState {
  const sale = state.sales.find((item) => item.id === id);
  if (!sale) throw new Error("Sale not found");

  const now = new Date().toISOString();
  return {
    ...state,
    sales: state.sales.filter((item) => item.id !== id),
    vehicles:
      sale.vehicleId === null
        ? state.vehicles
        : state.vehicles.map((vehicle) =>
            vehicle.id === sale.vehicleId && vehicle.availability === "sold"
              ? { ...vehicle, availability: "available", updatedAt: now }
              : vehicle,
          ),
    updatedAt: now,
  };
}

export function saveSettingsToState(
  state: SandboxState,
  input: Partial<DealershipSettings>,
): SandboxState {
  return {
    ...state,
    settings: {
      ...state.settings,
      ...input,
      id: state.settings.id,
      updatedAt: new Date().toISOString(),
    },
    updatedAt: new Date().toISOString(),
  };
}

export function addMediaToState(
  state: SandboxState,
  media: SandboxMedia,
): SandboxState {
  return {
    ...state,
    media: [media, ...state.media],
    updatedAt: new Date().toISOString(),
  };
}

export function removeMediaFromState(
  state: SandboxState,
  assetId: string,
): SandboxState {
  if (!assetId.startsWith("media-")) {
    throw new Error("Only uploaded, unused images can be deleted here.");
  }
  return {
    ...state,
    media: state.media.filter((media) => `media-${media.id}` !== assetId),
    updatedAt: new Date().toISOString(),
  };
}

// Data URLs for downscaled photographs can be several hundred kilobytes, so
// the sandbox uses a wider URL limit than the server-side upload schema.
const sandboxImageSchema = z.object({
  url: z.string().trim().min(1).max(4_000_000),
  storagePath: z.string().trim().min(1).max(300),
  altText: z.string().trim().max(200).default(""),
  isPrimary: z.boolean().default(false),
});

const sandboxVehicleSchema = vehicleSchema.extend({
  images: z
    .array(sandboxImageSchema)
    .min(1, "Add at least one photograph.")
    .max(12, "Keep galleries to 12 photographs."),
});

export type SandboxFormResult =
  | {
      ok: true;
      id: string;
      input: VehicleInput;
    }
  | {
      ok: false;
      message: string;
      errors?: Record<string, string[]>;
    };

function parseJsonField(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value) throw new Error("Missing field");
  return JSON.parse(value) as unknown;
}

export function parseVehicleForm(formData: FormData): SandboxFormResult {
  const id = String(formData.get("id") ?? "");

  let features: unknown;
  let images: unknown;
  try {
    features = parseJsonField(formData.get("features"));
    images = parseJsonField(formData.get("images"));
  } catch {
    return {
      ok: false,
      message:
        "The vehicle data could not be read. Refresh the page and try again.",
    };
  }

  const parsed = sandboxVehicleSchema.safeParse({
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
      ok: false,
      message: "Please check the highlighted fields before saving.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  return { ok: true, id, input: parsed.data as VehicleInput };
}

function jsonField<T>(formData: FormData, key: string, fallback: T): T {
  const value = formData.get(key);
  if (typeof value !== "string" || !value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export type SettingsParseResult =
  | { ok: true; input: Partial<DealershipSettings> }
  | { ok: false; message: string; errors?: Record<string, string[]> };

export function parseSettingsForm(formData: FormData): SettingsParseResult {
  const parsed = settingsSchema.safeParse({
    dealershipName: formData.get("dealershipName"),
    tagline: formData.get("tagline"),
    description: formData.get("description"),
    phone: formData.get("phone"),
    phoneAlt: formData.get("phoneAlt") ?? "",
    whatsapp: formData.get("whatsapp"),
    email: formData.get("email"),
    address: formData.get("address"),
    city: formData.get("city"),
    country: formData.get("country"),
    currency: formData.get("currency"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    mapEmbedUrl: formData.get("mapEmbedUrl") ?? "",
    foundedYear: formData.get("foundedYear"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields before saving.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const businessHours = jsonField(formData, "businessHours", []).filter(
    (entry: { days?: string; hours?: string }) =>
      entry.days?.trim() && entry.hours?.trim(),
  );

  return {
    ok: true,
    input: {
      ...parsed.data,
      phoneAlt: parsed.data.phoneAlt ?? "",
      mapEmbedUrl: parsed.data.mapEmbedUrl ?? "",
      businessHours,
      socialLinks: jsonField(formData, "socialLinks", {}),
      services: jsonField(formData, "services", []),
    },
  };
}

export type SaleParseResult =
  | { ok: true; input: SaleInput }
  | { ok: false; message: string; errors?: Record<string, string[]> };

export function parseSaleForm(formData: FormData): SaleParseResult {
  const parsed = saleSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    customerEmail: formData.get("customerEmail") ?? "",
    salePrice: formData.get("salePrice"),
    amountPaid: formData.get("amountPaid"),
    paymentMethod: formData.get("paymentMethod"),
    soldAt: formData.get("soldAt"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields before recording the sale.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  return { ok: true, input: parsed.data };
}

/**
 * Password changes are intentionally not persisted in the device-local
 * preview: the demo credentials are public and the sandbox login is not real
 * authentication. Validate the form so the UI can explain the limitation.
 */
export function validatePasswordChange(formData: FormData):
  | { ok: true }
  | { ok: false; message: string; errors?: Record<string, string[]> } {
  const parsed = passwordChangeSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the password requirements.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  return { ok: true };
}
