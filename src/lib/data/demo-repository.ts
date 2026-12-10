import "server-only";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import {
  addMediaRecord,
  getDb,
  mutateDb,
} from "@/lib/data/demo-store";
import type {
  AdminEnquiryFilters,
  AdminVehicleFilters,
  Availability,
  DashboardData,
  DealershipSettings,
  Enquiry,
  EnquiryStatus,
  InventoryFilters,
  InventoryResult,
  MediaAsset,
  Profile,
  Sale,
  SaleInput,
  Vehicle,
  VehicleInput,
  VehicleStatus,
} from "@/lib/types";
import { buildSaleVehicleOptions } from "@/lib/sales-report";
import { slugify } from "@/lib/utils";

const DEFAULT_PER_PAGE = 9;
const DEFAULT_ADMIN_PER_PAGE = 10;

function publishedOnly(vehicles: Vehicle[]) {
  return vehicles.filter((vehicle) => vehicle.status === "published");
}

function matchesCategory(vehicle: Vehicle, category?: string) {
  if (!category) return true;
  const normalized = category.toLowerCase();
  if (normalized === "suv") return vehicle.bodyType === "SUV";
  if (normalized === "sedan") return vehicle.bodyType === "Sedan";
  if (normalized === "hatchback") return vehicle.bodyType === "Hatchback";
  if (normalized === "pickup") return vehicle.bodyType === "Pickup";
  if (normalized === "commercial") return vehicle.bodyType === "Van";
  if (normalized === "luxury") {
    return (
      vehicle.price >= 150_000_000 ||
      ["Mercedes-Benz", "BMW", "Land Rover", "Audi", "Range Rover"].includes(
        vehicle.make,
      )
    );
  }
  return true;
}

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

export async function getDealershipSettings(): Promise<DealershipSettings> {
  const db = await getDb();
  return db.settings;
}

export async function getPublishedVehicles(
  filters: InventoryFilters = {},
): Promise<InventoryResult> {
  const db = await getDb();
  const q = filters.q?.trim().toLowerCase();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? DEFAULT_PER_PAGE;

  let items = publishedOnly(db.vehicles);

  if (q) {
    items = items.filter((vehicle) =>
      [
        vehicle.make,
        vehicle.model,
        `${vehicle.make} ${vehicle.model}`,
        String(vehicle.year),
        vehicle.stockReference,
        vehicle.bodyType,
        vehicle.exteriorColour,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }

  if (filters.make) {
    items = items.filter(
      (vehicle) => vehicle.make.toLowerCase() === filters.make!.toLowerCase(),
    );
  }
  if (filters.model) {
    items = items.filter(
      (vehicle) => vehicle.model.toLowerCase() === filters.model!.toLowerCase(),
    );
  }
  if (filters.minPrice !== undefined) {
    items = items.filter((vehicle) => vehicle.price >= filters.minPrice!);
  }
  if (filters.maxPrice !== undefined) {
    items = items.filter((vehicle) => vehicle.price <= filters.maxPrice!);
  }
  if (filters.minYear !== undefined) {
    items = items.filter((vehicle) => vehicle.year >= filters.minYear!);
  }
  if (filters.maxYear !== undefined) {
    items = items.filter((vehicle) => vehicle.year <= filters.maxYear!);
  }
  if (filters.maxMileage !== undefined) {
    items = items.filter((vehicle) => vehicle.mileage <= filters.maxMileage!);
  }
  if (filters.transmission) {
    items = items.filter(
      (vehicle) =>
        vehicle.transmission.toLowerCase() ===
        filters.transmission!.toLowerCase(),
    );
  }
  if (filters.fuelType) {
    items = items.filter(
      (vehicle) =>
        vehicle.fuelType.toLowerCase() === filters.fuelType!.toLowerCase(),
    );
  }
  if (filters.bodyType) {
    items = items.filter(
      (vehicle) =>
        vehicle.bodyType.toLowerCase() === filters.bodyType!.toLowerCase(),
    );
  }
  if (filters.condition) {
    items = items.filter(
      (vehicle) =>
        vehicle.condition.toLowerCase() === filters.condition!.toLowerCase(),
    );
  }
  items = items.filter((vehicle) =>
    matchesCategory(vehicle, filters.category),
  );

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

export async function getVehicleBySlug(
  slug: string,
): Promise<Vehicle | null> {
  const db = await getDb();
  return (
    db.vehicles.find(
      (vehicle) => vehicle.slug === slug && vehicle.status === "published",
    ) ?? null
  );
}

export async function getFeaturedVehicles(limit = 4): Promise<Vehicle[]> {
  const db = await getDb();
  return publishedOnly(db.vehicles)
    .filter((vehicle) => vehicle.isFeatured)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function getRecentVehicles(limit = 4): Promise<Vehicle[]> {
  const db = await getDb();
  return sortVehicles(publishedOnly(db.vehicles), "newest").slice(0, limit);
}

export async function getSimilarVehicles(
  vehicle: Vehicle,
  limit = 3,
): Promise<Vehicle[]> {
  const db = await getDb();
  return publishedOnly(db.vehicles)
    .filter((item) => item.id !== vehicle.id)
    .map((item) => {
      let score = 0;
      if (item.bodyType === vehicle.bodyType) score += 4;
      if (item.make === vehicle.make) score += 3;
      if (Math.abs(item.price - vehicle.price) < vehicle.price * 0.3) score += 2;
      if (Math.abs(item.year - vehicle.year) <= 2) score += 1;
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) => b.score - a.score || b.item.createdAt.localeCompare(a.item.createdAt),
    )
    .slice(0, limit)
    .map(({ item }) => item);
}

export interface InventoryFacets {
  makes: string[];
  models: { make: string; models: string[] }[];
  minPrice: number;
  maxPrice: number;
  minYear: number;
  maxYear: number;
  maxMileage: number;
  total: number;
}

export async function getInventoryFacets(): Promise<InventoryFacets> {
  const db = await getDb();
  const vehicles = publishedOnly(db.vehicles);
  const makes = [...new Set(vehicles.map((vehicle) => vehicle.make))].sort();
  const models = makes.map((make) => ({
    make,
    models: [
      ...new Set(
        vehicles
          .filter((vehicle) => vehicle.make === make)
          .map((vehicle) => vehicle.model),
      ),
    ].sort(),
  }));

  const prices = vehicles.map((vehicle) => vehicle.price);
  const years = vehicles.map((vehicle) => vehicle.year);
  const mileages = vehicles.map((vehicle) => vehicle.mileage);

  return {
    makes,
    models,
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
    minYear: years.length ? Math.min(...years) : 2000,
    maxYear: years.length ? Math.max(...years) : new Date().getFullYear(),
    maxMileage: mileages.length ? Math.max(...mileages) : 100_000,
    total: vehicles.length,
  };
}

export async function getHomeStats() {
  const db = await getDb();
  const vehicles = publishedOnly(db.vehicles);
  return {
    available: vehicles.filter((vehicle) => vehicle.availability === "available")
      .length,
    total: vehicles.length,
    makes: new Set(vehicles.map((vehicle) => vehicle.make)).size,
    year: new Date().getFullYear(),
  };
}

export async function getAdminVehicles(
  filters: AdminVehicleFilters = {},
): Promise<InventoryResult> {
  const db = await getDb();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? DEFAULT_ADMIN_PER_PAGE;
  const q = filters.q?.trim().toLowerCase();

  let items = [...db.vehicles];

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

export async function getAdminVehicleById(id: string) {
  const db = await getDb();
  return db.vehicles.find((vehicle) => vehicle.id === id) ?? null;
}

function buildImages(
  vehicleId: string,
  input: VehicleInput,
  timestamp: string,
) {
  return input.images.map((image, index) => ({
    id: `${vehicleId}-img-${randomUUID()}`,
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

export async function createVehicle(input: VehicleInput): Promise<Vehicle> {
  const id = `veh-${randomUUID()}`;
  const now = new Date().toISOString();

  return mutateDb((db) => {
    const slug = yieldSlug(
      `${input.year} ${input.make} ${input.model}`,
      db.vehicles,
    );
    const vehicle: Vehicle = {
      id,
      slug,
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
      features: input.features.map((feature, index) => ({
        id: `${id}-feat-${index}-${randomUUID()}`,
        name: feature.name,
        category: feature.category,
      })),
      images: buildImages(id, input, now),
      createdAt: now,
      updatedAt: now,
      publishedAt: input.status === "published" ? now : null,
    };
    db.vehicles.unshift(vehicle);
    return vehicle;
  });
}

// Executed inside mutateDb, so a synchronous slug check is safe.
function yieldSlug(base: string, vehicles: Vehicle[], excludeId?: string) {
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

export async function updateVehicle(
  id: string,
  input: VehicleInput,
): Promise<Vehicle> {
  return mutateDb((db) => {
    const index = db.vehicles.findIndex((vehicle) => vehicle.id === id);
    if (index === -1) throw new Error("Vehicle not found");

    const existing = db.vehicles[index];
    const now = new Date().toISOString();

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
        id: `${id}-feat-${featureIndex}-${randomUUID()}`,
        name: feature.name,
        category: feature.category,
      })),
      images: buildImages(id, input, now),
      updatedAt: now,
      publishedAt:
        input.status === "published"
          ? existing.publishedAt ?? now
          : null,
    };

    db.vehicles[index] = updated;
    return updated;
  });
}

export async function deleteVehicle(id: string) {
  return mutateDb((db) => {
    const vehicle = db.vehicles.find((item) => item.id === id);
    if (!vehicle) throw new Error("Vehicle not found");
    db.vehicles = db.vehicles.filter((item) => item.id !== id);
    db.enquiries = db.enquiries.map((enquiry) =>
      enquiry.vehicleId === id
        ? { ...enquiry, vehicleId: null, vehicle: null }
        : enquiry,
    );
    return vehicle;
  });
}

export async function setVehicleStatus(id: string, status: VehicleStatus) {
  return mutateDb((db) => {
    const vehicle = db.vehicles.find((item) => item.id === id);
    if (!vehicle) throw new Error("Vehicle not found");
    vehicle.status = status;
    vehicle.updatedAt = new Date().toISOString();
    if (status === "published") {
      vehicle.publishedAt = vehicle.publishedAt ?? vehicle.updatedAt;
    } else {
      vehicle.publishedAt = null;
    }
    return vehicle;
  });
}

export async function setVehicleFeatured(id: string, isFeatured: boolean) {
  return mutateDb((db) => {
    const vehicle = db.vehicles.find((item) => item.id === id);
    if (!vehicle) throw new Error("Vehicle not found");
    vehicle.isFeatured = isFeatured;
    vehicle.updatedAt = new Date().toISOString();
    return vehicle;
  });
}

export async function setVehicleAvailability(
  id: string,
  availability: Availability,
) {
  return mutateDb((db) => {
    const vehicle = db.vehicles.find((item) => item.id === id);
    if (!vehicle) throw new Error("Vehicle not found");
    vehicle.availability = availability;
    vehicle.updatedAt = new Date().toISOString();
    return vehicle;
  });
}

export async function getDashboardData(): Promise<DashboardData> {
  const db = await getDb();
  const all = db.vehicles;
  const bodyTypes = ["SUV", "Sedan", "Hatchback", "Pickup", "Van", "Coupe"];

  return {
    totalVehicles: all.length,
    availableVehicles: all.filter((v) => v.availability === "available").length,
    reservedVehicles: all.filter((v) => v.availability === "reserved").length,
    soldVehicles: all.filter((v) => v.availability === "sold").length,
    draftVehicles: all.filter((v) => v.status === "draft").length,
    totalEnquiries: db.enquiries.length,
    newEnquiries: db.enquiries.filter((e) => e.status === "new").length,
    recentVehicles: [...all]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
    recentEnquiries: [...db.enquiries]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
    inventoryByBodyType: bodyTypes
      .map((label) => ({
        label,
        count: all.filter((vehicle) => vehicle.bodyType === label).length,
      }))
      .filter((entry) => entry.count > 0),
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

export async function getEnquiries(filters: AdminEnquiryFilters = {}) {
  const db = await getDb();
  const q = filters.q?.trim().toLowerCase();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? 10;

  let items = [...db.enquiries];
  if (q) {
    items = items.filter((enquiry) =>
      [
        enquiry.customerName,
        enquiry.phone,
        enquiry.email ?? "",
        enquiry.message,
        enquiry.vehicle ? `${enquiry.vehicle.make} ${enquiry.vehicle.model}` : "",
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

export async function getEnquiryStats() {
  const db = await getDb();
  const counts: Record<EnquiryStatus, number> = {
    new: 0,
    contacted: 0,
    "follow-up": 0,
    closed: 0,
  };
  for (const enquiry of db.enquiries) {
    counts[enquiry.status] += 1;
  }
  return { ...counts, total: db.enquiries.length };
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus,
) {
  return mutateDb((db) => {
    const enquiry = db.enquiries.find((item) => item.id === id);
    if (!enquiry) throw new Error("Enquiry not found");
    enquiry.status = status;
    enquiry.updatedAt = new Date().toISOString();
    return enquiry;
  });
}

export async function deleteEnquiry(id: string) {
  return mutateDb((db) => {
    const enquiry = db.enquiries.find((item) => item.id === id);
    if (!enquiry) throw new Error("Enquiry not found");
    db.enquiries = db.enquiries.filter((item) => item.id !== id);
    return enquiry;
  });
}

export async function getSales(): Promise<Sale[]> {
  const db = await getDb();
  return [...db.sales].sort((a, b) => b.soldAt.localeCompare(a.soldAt));
}

export async function getSaleVehicles() {
  const db = await getDb();
  return buildSaleVehicleOptions(db.vehicles);
}

export async function createSale(input: SaleInput): Promise<Sale> {
  return mutateDb((db) => {
    const vehicle = db.vehicles.find((item) => item.id === input.vehicleId);
    if (!vehicle) throw new Error("Vehicle not found");

    const now = new Date().toISOString();
    const sale: Sale = {
      id: `sale-${randomUUID()}`,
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

    db.sales.unshift(sale);
    vehicle.availability = "sold";
    vehicle.updatedAt = now;
    return sale;
  });
}

export async function deleteSale(id: string) {
  return mutateDb((db) => {
    const sale = db.sales.find((item) => item.id === id);
    if (!sale) throw new Error("Sale not found");

    db.sales = db.sales.filter((item) => item.id !== id);

    // Removing a mistaken ledger entry puts the vehicle back on the floor.
    if (sale.vehicleId) {
      const vehicle = db.vehicles.find((item) => item.id === sale.vehicleId);
      if (vehicle && vehicle.availability === "sold") {
        vehicle.availability = "available";
        vehicle.updatedAt = new Date().toISOString();
      }
    }
    return sale;
  });
}

export async function getMediaAssets(): Promise<MediaAsset[]> {
  const db = await getDb();
  const map = new Map<string, MediaAsset>();

  for (const vehicle of db.vehicles) {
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

  for (const media of db.media) {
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

export async function deleteMediaAsset(id: string) {
  return mutateDb(async (db) => {
    const referenced = db.vehicles.some((vehicle) =>
      vehicle.images.some(
        (image) =>
          `asset-${image.id}` === id || `media-${image.id}` === id,
      ),
    );
    if (referenced) {
      throw new Error(
        "This image is still used by a vehicle listing and cannot be deleted.",
      );
    }

    const mediaIndex = db.media.findIndex(
      (media) => `media-${media.id}` === id,
    );
    if (mediaIndex === -1) {
      throw new Error("Only uploaded, unused images can be deleted here.");
    }

    const [removed] = db.media.splice(mediaIndex, 1);
    const uploadRoot = path.join(process.cwd(), "data", "uploads");
    const relative = removed.storagePath.replace(/^uploads\//, "");
    const target = path.join(uploadRoot, relative);
    if (target.startsWith(uploadRoot)) {
      await fs.unlink(target).catch(() => undefined);
    }
    return removed;
  });
}

export async function updateDealershipSettings(
  input: Partial<DealershipSettings>,
): Promise<DealershipSettings> {
  return mutateDb((db) => {
    db.settings = {
      ...db.settings,
      ...input,
      id: db.settings.id,
      updatedAt: new Date().toISOString(),
    };
    return db.settings;
  });
}

export async function getProfileByEmail(
  email: string,
): Promise<Profile | null> {
  const db = await getDb();
  const profile = db.profiles.find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!profile) return null;
  const { passwordHash: _passwordHash, ...safe } = profile;
  void _passwordHash;
  return safe;
}

export async function listProfiles(): Promise<Profile[]> {
  const db = await getDb();
  return db.profiles.map(({ passwordHash: _passwordHash, ...profile }) => {
    void _passwordHash;
    return profile;
  });
}

export async function getProfileWithPassword(email: string) {
  const db = await getDb();
  return (
    db.profiles.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
    ) ?? null
  );
}

export async function changeAdminPassword(
  email: string,
  currentPassword: string,
  newPassword: string,
) {
  const { hashPassword, verifyPassword } = await import("@/lib/auth/password");
  return mutateDb((db) => {
    const profile = db.profiles.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!profile) throw new Error("Account not found");
    if (!verifyPassword(currentPassword, profile.passwordHash)) {
      throw new Error("Current password is incorrect");
    }
    profile.passwordHash = hashPassword(newPassword);
    return true;
  });
}

export async function addEnquiry(input: {
  customerName: string;
  phone: string;
  email?: string;
  vehicleId?: string;
  message: string;
}): Promise<Enquiry> {
  return mutateDb((db) => {
    const vehicle = input.vehicleId
      ? db.vehicles.find((item) => item.id === input.vehicleId) ?? null
      : null;
    const now = new Date().toISOString();
    const enquiry: Enquiry = {
      id: `enq-${randomUUID()}`,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email || null,
      vehicleId: vehicle?.id ?? null,
      vehicle: vehicle
        ? {
            id: vehicle.id,
            make: vehicle.make,
            model: vehicle.model,
            year: vehicle.year,
            slug: vehicle.slug,
            stockReference: vehicle.stockReference,
          }
        : null,
      message: input.message,
      status: "new",
      createdAt: now,
      updatedAt: now,
    };
    db.enquiries.unshift(enquiry);
    return enquiry;
  });
}

export async function getVehicleSummaries() {
  const db = await getDb();
  return db.vehicles.map((vehicle) => ({
    id: vehicle.id,
    label: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    price: vehicle.price,
    currency: vehicle.currency,
    status: vehicle.status,
  }));
}

// Public media uploads are recorded so they can be reused from the media library.
export async function registerMedia(input: {
  url: string;
  storagePath: string;
  altText: string;
}) {
  const record = {
    id: randomUUID(),
    url: input.url,
    storagePath: input.storagePath,
    altText: input.altText,
    createdAt: new Date().toISOString(),
  };
  await addMediaRecord(record);
  return record;
}
