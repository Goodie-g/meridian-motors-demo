import type {
  AdminEnquiryFilters,
  AdminVehicleFilters,
  DashboardData,
  Enquiry,
  EnquiryStatus,
  InventoryResult,
  MediaAsset,
  Vehicle,
} from "@/lib/types";

import type { SandboxState } from "./types";

const BODY_TYPES = ["SUV", "Sedan", "Hatchback", "Pickup", "Van", "Coupe"];

function sortVehicles(vehicles: Vehicle[], sort: string | undefined) {
  const items = [...vehicles];
  switch (sort) {
    case "price-asc":
      return items.sort((a, b) => a.price - b.price);
    case "price-desc":
      return items.sort((a, b) => b.price - a.price);
    case "year-desc":
      return items.sort(
        (a, b) => b.year - a.year || b.createdAt.localeCompare(a.createdAt),
      );
    case "oldest":
      return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    case "mileage-asc":
      return items.sort((a, b) => a.mileage - b.mileage);
    default:
      return items.sort((a, b) =>
        (b.publishedAt ?? b.createdAt).localeCompare(
          a.publishedAt ?? a.createdAt,
        ),
      );
  }
}

export function selectAdminVehicles(
  vehicles: Vehicle[],
  filters: AdminVehicleFilters = {},
): InventoryResult {
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? 10;
  const q = filters.q?.trim().toLowerCase();

  let items = [...vehicles];

  if (q) {
    items = items.filter((vehicle) =>
      [
        vehicle.make,
        vehicle.model,
        `${vehicle.make} ${vehicle.model}`,
        vehicle.stockReference,
        String(vehicle.year),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }
  if (filters.status) {
    items = items.filter((vehicle) => vehicle.status === filters.status);
  }
  if (filters.availability) {
    items = items.filter(
      (vehicle) => vehicle.availability === filters.availability,
    );
  }

  items = sortVehicles(items, filters.sort);

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;

  return {
    vehicles: items.slice(start, start + perPage),
    total,
    page: safePage,
    perPage,
    totalPages,
  };
}

export function selectEnquiries(
  enquiries: Enquiry[],
  filters: AdminEnquiryFilters = {},
) {
  const q = filters.q?.trim().toLowerCase();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? 10;

  let items = [...enquiries];
  if (q) {
    items = items.filter((enquiry) =>
      [
        enquiry.customerName,
        enquiry.phone,
        enquiry.email ?? "",
        enquiry.message,
        enquiry.vehicle
          ? `${enquiry.vehicle.make} ${enquiry.vehicle.model}`
          : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }
  if (filters.status) {
    items = items.filter((enquiry) => enquiry.status === filters.status);
  }
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;

  return {
    enquiries: items.slice(start, start + perPage),
    total,
    page: safePage,
    perPage,
    totalPages,
  };
}

export interface SandboxEnquiryStats {
  new: number;
  contacted: number;
  "follow-up": number;
  closed: number;
  total: number;
}

export function selectEnquiryStats(
  enquiries: Enquiry[],
): SandboxEnquiryStats {
  const counts: SandboxEnquiryStats = {
    new: 0,
    contacted: 0,
    "follow-up": 0,
    closed: 0,
    total: enquiries.length,
  };
  for (const enquiry of enquiries) {
    counts[enquiry.status] += 1;
  }
  return counts;
}

export function selectDashboard(state: SandboxState): DashboardData {
  const all = state.vehicles;
  return {
    totalVehicles: all.length,
    availableVehicles: all.filter((v) => v.availability === "available").length,
    reservedVehicles: all.filter((v) => v.availability === "reserved").length,
    soldVehicles: all.filter((v) => v.availability === "sold").length,
    draftVehicles: all.filter((v) => v.status === "draft").length,
    totalEnquiries: state.enquiries.length,
    newEnquiries: state.enquiries.filter((e) => e.status === "new").length,
    recentVehicles: [...all]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
    recentEnquiries: [...state.enquiries]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
    inventoryByBodyType: BODY_TYPES.map((label) => ({
      label,
      count: all.filter((vehicle) => vehicle.bodyType === label).length,
    })).filter((entry) => entry.count > 0),
    inventoryByAvailability: [
      {
        label: "Available",
        key: "available" as const,
        count: all.filter((v) => v.availability === "available").length,
      },
      {
        label: "Reserved",
        key: "reserved" as const,
        count: all.filter((v) => v.availability === "reserved").length,
      },
      {
        label: "Sold",
        key: "sold" as const,
        count: all.filter((v) => v.availability === "sold").length,
      },
    ],
  };
}

/**
 * Mirrors the local demo library: images attached to a listing are grouped by
 * storage path, and standalone uploads appear as "available to reuse".
 */
export function selectMediaAssets(state: SandboxState): MediaAsset[] {
  const map = new Map<string, MediaAsset>();

  for (const vehicle of state.vehicles) {
    for (const image of vehicle.images) {
      const existing = map.get(image.storagePath);
      const vehicleRef = {
        id: vehicle.id,
        make: vehicle.make,
        model: vehicle.model,
        slug: vehicle.slug,
      };
      if (existing) {
        if (!existing.vehicles.some((item) => item.id === vehicle.id)) {
          existing.vehicles.push(vehicleRef);
        }
      } else {
        map.set(image.storagePath, {
          id: `asset-${image.id}`,
          url: image.url,
          storagePath: image.storagePath,
          altText: image.altText,
          createdAt: image.createdAt,
          vehicles: [vehicleRef],
        });
      }
    }
  }

  for (const media of state.media) {
    if (!map.has(media.storagePath)) {
      map.set(media.storagePath, {
        id: `media-${media.id}`,
        url: media.url,
        storagePath: media.storagePath,
        altText: media.altText,
        createdAt: media.createdAt,
        vehicles: [],
      });
    }
  }

  return [...map.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export function countByStatus(
  enquiries: Enquiry[],
  status: EnquiryStatus,
) {
  return enquiries.filter((enquiry) => enquiry.status === status).length;
}
