import "server-only";

import { randomUUID } from "node:crypto";

import { seedSettings } from "@/lib/seed";
import {
  BODY_TYPES,
  CONDITIONS,
  FUEL_TYPES,
  TRANSMISSIONS,
} from "@/lib/constants";
import { slugify } from "@/lib/utils";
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
  Vehicle,
  VehicleInput,
  VehicleStatus,
} from "@/lib/types";

import { SUPABASE_STORAGE_BUCKET } from "./config";
import {
  mapEnquiryRow,
  mapProfileRow,
  mapSettingsRow,
  mapVehicleRow,
  settingsPatchFromInput,
  vehicleRowFromInput,
  featureRowsFromInput,
  imageRowsFromInput,
  type EnquiryRow,
  type MediaAssetRow,
  type ProfileRow,
  type SettingsRow,
  type VehicleImageWithVehicleRow,
  type VehicleRowWithRelations,
  type VehicleSummaryRow,
} from "./rows";
import { createSupabaseServerClient } from "./server";

const DEFAULT_PER_PAGE = 9;
const DEFAULT_ADMIN_PER_PAGE = 10;
const DUPLICATE_CODE = "23505";
const PERMISSION_CODE = "42501";

const VEHICLE_SELECT = "*, vehicle_images(*), vehicle_features(*)";
const ENQUIRY_SELECT =
  "*, vehicles(id, make, model, year, slug, stock_reference)";
const VEHICLE_SUMMARY_SELECT = "id, make, model, year, slug, stock_reference";
const LUXURY_MAKES = ["Mercedes-Benz", "BMW", "Land Rover", "Audi", "Range Rover"];
const NO_MATCH_ID = "00000000-0000-0000-0000-000000000000";

type Db = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

async function getClient(): Promise<Db> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  return supabase;
}

interface PostgrestErrorLike {
  code?: string;
  message?: string;
}

function friendlyError(error: PostgrestErrorLike | null, fallback: string) {
  if (!error) return fallback;
  if (error.code === DUPLICATE_CODE) {
    if (error.message?.includes("stock_reference")) {
      return "That stock reference is already in use. Choose a unique reference.";
    }
    if (error.message?.includes("slug")) {
      return "A listing with a similar name already exists. Adjust the model name and try again.";
    }
    return "That record conflicts with one that already exists.";
  }
  if (error.code === PERMISSION_CODE) {
    return "Your account is not allowed to change this record.";
  }
  return `${fallback} (${error.message ?? "unknown database error"})`;
}

/** Removes characters that carry meaning in a PostgREST filter expression. */
function escapeLike(value: string) {
  return value.replace(/[%_,()*\\]/g, " ").replace(/\s+/g, " ").trim();
}

function luxuryFilter() {
  return `price.gte.150000000,make.in.(${LUXURY_MAKES.join(",")})`;
}

interface SortableQuery {
  order(
    column: string,
    options?: { ascending?: boolean; nullsFirst?: boolean },
  ): SortableQuery;
}

function applySort<T extends SortableQuery>(query: T, sort: string | undefined): T {
  switch (sort) {
    case "price-asc":
      return query.order("price", { ascending: true }) as T;
    case "price-desc":
      return query.order("price", { ascending: false }) as T;
    case "year-desc":
      return query
        .order("year", { ascending: false })
        .order("created_at", { ascending: false }) as T;
    case "oldest":
      return query.order("created_at", { ascending: true }) as T;
    case "mileage-asc":
      return query.order("mileage", { ascending: true }) as T;
    default:
      return query
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false }) as T;
  }
}

export async function getDealershipSettings(): Promise<DealershipSettings> {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("dealership_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error) throw new Error(friendlyError(error, "Settings could not be loaded."));
  if (!data) return { ...seedSettings, id: "default" };
  return mapSettingsRow(data as SettingsRow);
}

export async function getPublishedVehicles(
  filters: InventoryFilters = {},
): Promise<InventoryResult> {
  const supabase = await getClient();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? DEFAULT_PER_PAGE;
  const q = filters.q?.trim();

  let query = supabase
    .from("vehicles")
    .select(VEHICLE_SELECT, { count: "exact" })
    .eq("status", "published");

  const orGroups: string[] = [];

  if (q) {
    const term = escapeLike(q);
    if (term) {
      const clauses = [
        `make.ilike.%${term}%`,
        `model.ilike.%${term}%`,
        `stock_reference.ilike.%${term}%`,
        `exterior_colour.ilike.%${term}%`,
      ];
      if (/^\d{4}$/.test(term)) clauses.push(`year.eq.${term}`);
      const bodyType = BODY_TYPES.find(
        (value) => value.toLowerCase() === term.toLowerCase(),
      );
      if (bodyType) clauses.push(`body_type.eq.${bodyType}`);
      orGroups.push(clauses.join(","));
    }
  }

  if (filters.make) query = query.ilike("make", filters.make);
  if (filters.model) query = query.ilike("model", filters.model);
  if (filters.minPrice !== undefined) query = query.gte("price", filters.minPrice);
  if (filters.maxPrice !== undefined) query = query.lte("price", filters.maxPrice);
  if (filters.minYear !== undefined) query = query.gte("year", filters.minYear);
  if (filters.maxYear !== undefined) query = query.lte("year", filters.maxYear);
  if (filters.maxMileage !== undefined) {
    query = query.lte("mileage", filters.maxMileage);
  }
  if (filters.transmission) {
    const value = TRANSMISSIONS.find(
      (item) => item.toLowerCase() === filters.transmission!.toLowerCase(),
    );
    query = value
      ? query.eq("transmission", value)
      : query.eq("id", NO_MATCH_ID);
  }
  if (filters.fuelType) {
    const value = FUEL_TYPES.find(
      (item) => item.toLowerCase() === filters.fuelType!.toLowerCase(),
    );
    query = value
      ? query.eq("fuel_type", value)
      : query.eq("id", NO_MATCH_ID);
  }
  if (filters.bodyType) {
    const value = BODY_TYPES.find(
      (item) => item.toLowerCase() === filters.bodyType!.toLowerCase(),
    );
    query = value
      ? query.eq("body_type", value)
      : query.eq("id", NO_MATCH_ID);
  }
  if (filters.condition) {
    const value = CONDITIONS.find(
      (item) => item.toLowerCase() === filters.condition!.toLowerCase(),
    );
    query = value
      ? query.eq("condition", value)
      : query.eq("id", NO_MATCH_ID);
  }

  const category = filters.category?.toLowerCase();
  if (category) {
    if (category === "commercial") {
      query = query.eq("body_type", "Van");
    } else if (category === "luxury") {
      orGroups.push(luxuryFilter());
    } else {
      const bodyType = BODY_TYPES.find(
        (value) => value.toLowerCase() === category,
      );
      if (bodyType) query = query.eq("body_type", bodyType);
    }
  }

  if (orGroups.length === 1) query = query.or(orGroups[0]);
  else if (orGroups.length > 1) {
    query = query.or(
      `and(${orGroups.map((group) => `or(${group})`).join(",")})`,
    );
  }

  query = applySort(query, filters.sort);

  const { data, count, error } = await query.range(
    (page - 1) * perPage,
    page * perPage - 1,
  );

  if (error) {
    throw new Error(friendlyError(error, "The collection could not be loaded."));
  }

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return {
    vehicles: (data as unknown as VehicleRowWithRelations[]).map(mapVehicleRow),
    total,
    page: Math.min(page, totalPages),
    perPage,
    totalPages,
  };
}

export async function getVehicleBySlug(slug: string): Promise<Vehicle | null> {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select(VEHICLE_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw new Error(friendlyError(error, "The vehicle could not be loaded."));
  if (!data) return null;
  return mapVehicleRow(data as unknown as VehicleRowWithRelations);
}

export async function getFeaturedVehicles(limit = 4): Promise<Vehicle[]> {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select(VEHICLE_SELECT)
    .eq("status", "published")
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(friendlyError(error, "Featured vehicles could not be loaded."));
  return (data as unknown as VehicleRowWithRelations[]).map(mapVehicleRow);
}

export async function getRecentVehicles(limit = 4): Promise<Vehicle[]> {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select(VEHICLE_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(friendlyError(error, "Recent vehicles could not be loaded."));
  return (data as unknown as VehicleRowWithRelations[]).map(mapVehicleRow);
}

export async function getSimilarVehicles(
  vehicle: Vehicle,
  limit = 3,
): Promise<Vehicle[]> {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select(VEHICLE_SELECT)
    .eq("status", "published")
    .neq("id", vehicle.id)
    .limit(60);

  if (error) throw new Error(friendlyError(error, "Related vehicles could not be loaded."));

  return (data as unknown as VehicleRowWithRelations[])
    .map((row) => {
      const item = mapVehicleRow(row);
      let score = 0;
      if (item.bodyType === vehicle.bodyType) score += 4;
      if (item.make === vehicle.make) score += 3;
      if (Math.abs(item.price - vehicle.price) < vehicle.price * 0.3) score += 2;
      if (Math.abs(item.year - vehicle.year) <= 2) score += 1;
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || b.item.createdAt.localeCompare(a.item.createdAt),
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

interface FacetRow {
  make: string;
  model: string;
  price: number | string;
  year: number;
  mileage: number;
}

export async function getInventoryFacets(): Promise<InventoryFacets> {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select("make, model, price, year, mileage")
    .eq("status", "published");

  if (error) throw new Error(friendlyError(error, "Inventory filters could not be loaded."));

  const rows = (data ?? []) as FacetRow[];
  const makes = [...new Set(rows.map((row) => row.make))].sort();
  const models = makes.map((make) => ({
    make,
    models: [
      ...new Set(
        rows.filter((row) => row.make === make).map((row) => row.model),
      ),
    ].sort(),
  }));

  const prices = rows.map((row) => Number(row.price));
  const years = rows.map((row) => row.year);
  const mileages = rows.map((row) => row.mileage);

  return {
    makes,
    models,
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
    minYear: years.length ? Math.min(...years) : 2000,
    maxYear: years.length ? Math.max(...years) : new Date().getFullYear(),
    maxMileage: mileages.length ? Math.max(...mileages) : 100_000,
    total: rows.length,
  };
}

export async function getHomeStats() {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select("make, availability")
    .eq("status", "published");

  if (error) throw new Error(friendlyError(error, "Showroom statistics could not be loaded."));

  const rows = (data ?? []) as { make: string; availability: Availability }[];
  return {
    available: rows.filter((row) => row.availability === "available").length,
    total: rows.length,
    makes: new Set(rows.map((row) => row.make)).size,
    year: new Date().getFullYear(),
  };
}

export async function getAdminVehicles(
  filters: AdminVehicleFilters = {},
): Promise<InventoryResult> {
  const supabase = await getClient();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? DEFAULT_ADMIN_PER_PAGE;

  let query = supabase
    .from("vehicles")
    .select(VEHICLE_SELECT, { count: "exact" });

  const q = filters.q?.trim();
  if (q) {
    const term = escapeLike(q);
    if (term) {
      const clauses = [
        `make.ilike.%${term}%`,
        `model.ilike.%${term}%`,
        `stock_reference.ilike.%${term}%`,
      ];
      if (/^\d{4}$/.test(term)) clauses.push(`year.eq.${term}`);
      query = query.or(clauses.join(","));
    }
  }
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.availability) {
    query = query.eq("availability", filters.availability);
  }

  query = applySort(query, filters.sort);

  const { data, count, error } = await query.range(
    (page - 1) * perPage,
    page * perPage - 1,
  );

  if (error) throw new Error(friendlyError(error, "The vehicle list could not be loaded."));

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return {
    vehicles: (data as unknown as VehicleRowWithRelations[]).map(mapVehicleRow),
    total,
    page: Math.min(page, totalPages),
    perPage,
    totalPages,
  };
}

export async function getAdminVehicleById(id: string) {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select(VEHICLE_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(friendlyError(error, "The vehicle could not be loaded."));
  if (!data) return null;
  return mapVehicleRow(data as unknown as VehicleRowWithRelations);
}

async function uniqueVehicleSlug(supabase: Db, base: string) {
  const root = slugify(base) || `vehicle-${Date.now()}`;
  const { data, error } = await supabase
    .from("vehicles")
    .select("slug")
    .like("slug", `${root}%`);

  if (error) throw new Error(friendlyError(error, "A listing address could not be prepared."));

  const taken = new Set(
    ((data ?? []) as { slug: string }[]).map((row) => row.slug),
  );
  let candidate = root;
  let count = 2;
  while (taken.has(candidate)) {
    candidate = `${root}-${count}`;
    count += 1;
  }
  return candidate;
}

async function replaceVehicleRelations(
  supabase: Db,
  vehicleId: string,
  input: VehicleInput,
) {
  const { error } = await supabase.rpc("replace_vehicle_relations", {
    p_vehicle_id: vehicleId,
    p_images: imageRowsFromInput(vehicleId, input),
    p_features: featureRowsFromInput(vehicleId, input),
  });
  if (error) {
    throw new Error(
      friendlyError(error, "Vehicle photographs and features could not be saved."),
    );
  }
}

export async function createVehicle(input: VehicleInput): Promise<Vehicle> {
  const supabase = await getClient();
  const slug = await uniqueVehicleSlug(
    supabase,
    `${input.year} ${input.make} ${input.model}`,
  );
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("vehicles")
    .insert({
      ...vehicleRowFromInput(input, slug),
      published_at: input.status === "published" ? now : null,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(friendlyError(error, "The vehicle could not be created."));
  }

  const id = (data as { id: string }).id;

  try {
    await replaceVehicleRelations(supabase, id, input);
  } catch (relationError) {
    await supabase.from("vehicles").delete().eq("id", id);
    throw relationError;
  }

  const vehicle = await getAdminVehicleById(id);
  if (!vehicle) throw new Error("The vehicle was saved but could not be reloaded.");
  return vehicle;
}

export async function updateVehicle(
  id: string,
  input: VehicleInput,
): Promise<Vehicle> {
  const supabase = await getClient();
  const { data: existing, error: existingError } = await supabase
    .from("vehicles")
    .select("id, slug, published_at")
    .eq("id", id)
    .maybeSingle();

  if (existingError) {
    throw new Error(friendlyError(existingError, "The vehicle could not be loaded."));
  }
  if (!existing) throw new Error("Vehicle not found");

  const current = existing as { slug: string; published_at: string | null };
  const now = new Date().toISOString();

  const { error } = await supabase
    .from("vehicles")
    .update({
      ...vehicleRowFromInput(input),
      published_at:
        input.status === "published"
          ? current.published_at ?? now
          : null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(friendlyError(error, "The vehicle could not be updated."));
  }

  await replaceVehicleRelations(supabase, id, input);

  const vehicle = await getAdminVehicleById(id);
  if (!vehicle) throw new Error("The vehicle was saved but could not be reloaded.");
  return vehicle;
}

export async function deleteVehicle(id: string) {
  const supabase = await getClient();
  const { data: existing, error: existingError } = await supabase
    .from("vehicles")
    .select(VEHICLE_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (existingError) {
    throw new Error(friendlyError(existingError, "The vehicle could not be loaded."));
  }
  if (!existing) throw new Error("Vehicle not found");

  const { error } = await supabase.from("vehicles").delete().eq("id", id);
  if (error) throw new Error(friendlyError(error, "The vehicle could not be deleted."));

  return mapVehicleRow(existing as unknown as VehicleRowWithRelations);
}

export async function setVehicleStatus(id: string, status: VehicleStatus) {
  const supabase = await getClient();
  const now = new Date().toISOString();
  const { data: existing } = await supabase
    .from("vehicles")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();

  const publishedAt =
    status === "published"
      ? (existing as { published_at: string | null } | null)?.published_at ?? now
      : null;

  const { data, error } = await supabase
    .from("vehicles")
    .update({ status, published_at: publishedAt })
    .eq("id", id)
    .select(VEHICLE_SELECT)
    .single();

  if (error || !data) {
    throw new Error(friendlyError(error, "The listing status could not be changed."));
  }
  return mapVehicleRow(data as unknown as VehicleRowWithRelations);
}

export async function setVehicleFeatured(id: string, isFeatured: boolean) {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .update({ is_featured: isFeatured })
    .eq("id", id)
    .select(VEHICLE_SELECT)
    .single();

  if (error || !data) {
    throw new Error(friendlyError(error, "The featured setting could not be changed."));
  }
  return mapVehicleRow(data as unknown as VehicleRowWithRelations);
}

export async function setVehicleAvailability(
  id: string,
  availability: Availability,
) {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .update({ availability })
    .eq("id", id)
    .select(VEHICLE_SELECT)
    .single();

  if (error || !data) {
    throw new Error(friendlyError(error, "Availability could not be changed."));
  }
  return mapVehicleRow(data as unknown as VehicleRowWithRelations);
}

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await getClient();

  const [vehiclesResult, recentEnquiriesResult, totalEnquiries, newEnquiries] =
    await Promise.all([
      supabase
        .from("vehicles")
        .select(VEHICLE_SELECT)
        .order("created_at", { ascending: false }),
      supabase
        .from("enquiries")
        .select(ENQUIRY_SELECT)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
    ]);

  if (vehiclesResult.error) {
    throw new Error(friendlyError(vehiclesResult.error, "The dashboard could not be loaded."));
  }
  if (recentEnquiriesResult.error) {
    throw new Error(
      friendlyError(recentEnquiriesResult.error, "The dashboard could not be loaded."),
    );
  }

  const all = (vehiclesResult.data as unknown as VehicleRowWithRelations[]).map(
    mapVehicleRow,
  );
  const recentEnquiries = (
    recentEnquiriesResult.data as unknown as EnquiryRow[]
  ).map(mapEnquiryRow);

  return {
    totalVehicles: all.length,
    availableVehicles: all.filter((vehicle) => vehicle.availability === "available")
      .length,
    reservedVehicles: all.filter((vehicle) => vehicle.availability === "reserved")
      .length,
    soldVehicles: all.filter((vehicle) => vehicle.availability === "sold").length,
    draftVehicles: all.filter((vehicle) => vehicle.status === "draft").length,
    totalEnquiries: totalEnquiries.count ?? 0,
    newEnquiries: newEnquiries.count ?? 0,
    recentVehicles: all.slice(0, 5),
    recentEnquiries,
    inventoryByBodyType: BODY_TYPES.map((label) => ({
      label,
      count: all.filter((vehicle) => vehicle.bodyType === label).length,
    })).filter((entry) => entry.count > 0),
    inventoryByAvailability: [
      {
        label: "Available",
        key: "available" as const,
        count: all.filter((vehicle) => vehicle.availability === "available")
          .length,
      },
      {
        label: "Reserved",
        key: "reserved" as const,
        count: all.filter((vehicle) => vehicle.availability === "reserved")
          .length,
      },
      {
        label: "Sold",
        key: "sold" as const,
        count: all.filter((vehicle) => vehicle.availability === "sold").length,
      },
    ],
  };
}

export async function getEnquiries(filters: AdminEnquiryFilters = {}) {
  const supabase = await getClient();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? 10;
  const q = filters.q?.trim();

  let query = supabase
    .from("enquiries")
    .select(ENQUIRY_SELECT, { count: "exact" });

  if (q) {
    const term = escapeLike(q);
    if (term) {
      const clauses = [
        `customer_name.ilike.%${term}%`,
        `phone.ilike.%${term}%`,
        `email.ilike.%${term}%`,
        `message.ilike.%${term}%`,
      ];

      const { data: matches } = await supabase
        .from("vehicles")
        .select("id")
        .or(
          [
            `make.ilike.%${term}%`,
            `model.ilike.%${term}%`,
            `stock_reference.ilike.%${term}%`,
          ].join(","),
        )
        .limit(50);

      const ids = ((matches ?? []) as { id: string }[]).map((row) => row.id);
      if (ids.length) clauses.push(`vehicle_id.in.(${ids.join(",")})`);
      query = query.or(clauses.join(","));
    }
  }

  if (filters.status) query = query.eq("status", filters.status);
  query = query.order("created_at", { ascending: false });

  const { data, count, error } = await query.range(
    (page - 1) * perPage,
    page * perPage - 1,
  );

  if (error) throw new Error(friendlyError(error, "Enquiries could not be loaded."));

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return {
    enquiries: (data as unknown as EnquiryRow[]).map(mapEnquiryRow),
    total,
    page: Math.min(page, totalPages),
    perPage,
    totalPages,
  };
}

export async function getEnquiryStats() {
  const supabase = await getClient();
  const statuses: EnquiryStatus[] = ["new", "contacted", "follow-up", "closed"];

  const results = await Promise.all(
    statuses.map((status) =>
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  );

  const counts = {
    new: 0,
    contacted: 0,
    "follow-up": 0,
    closed: 0,
  } as Record<EnquiryStatus, number>;

  results.forEach((result, index) => {
    counts[statuses[index]] = result.count ?? 0;
  });

  return {
    ...counts,
    total: Object.values(counts).reduce((sum, value) => sum + value, 0),
  };
}

export async function updateEnquiryStatus(id: string, status: EnquiryStatus) {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("enquiries")
    .update({ status })
    .eq("id", id)
    .select(ENQUIRY_SELECT)
    .single();

  if (error || !data) {
    throw new Error(friendlyError(error, "The enquiry could not be updated."));
  }
  return mapEnquiryRow(data as unknown as EnquiryRow);
}

export async function deleteEnquiry(id: string) {
  const supabase = await getClient();
  const { data: existing, error: existingError } = await supabase
    .from("enquiries")
    .select(ENQUIRY_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (existingError) {
    throw new Error(friendlyError(existingError, "The enquiry could not be loaded."));
  }
  if (!existing) throw new Error("Enquiry not found");

  const { error } = await supabase.from("enquiries").delete().eq("id", id);
  if (error) throw new Error(friendlyError(error, "The enquiry could not be deleted."));

  return mapEnquiryRow(existing as unknown as EnquiryRow);
}

export async function getMediaAssets(): Promise<MediaAsset[]> {
  const supabase = await getClient();

  const [vehicleImages, media] = await Promise.all([
    supabase
      .from("vehicle_images")
      .select("*, vehicles(id, make, model, slug)")
      .order("created_at", { ascending: false }),
    supabase
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  if (vehicleImages.error) {
    throw new Error(friendlyError(vehicleImages.error, "The media library could not be loaded."));
  }
  if (media.error) {
    throw new Error(friendlyError(media.error, "The media library could not be loaded."));
  }

  const map = new Map<string, MediaAsset>();

  for (const image of (vehicleImages.data ?? []) as VehicleImageWithVehicleRow[]) {
    const relation = Array.isArray(image.vehicles)
      ? image.vehicles[0]
      : image.vehicles;
    const existing = map.get(image.storage_path);
    const vehicleRef = relation
      ? {
          id: relation.id,
          make: relation.make,
          model: relation.model,
          slug: relation.slug,
        }
      : null;

    if (existing) {
      if (vehicleRef && !existing.vehicles.some((item) => item.id === vehicleRef.id)) {
        existing.vehicles.push(vehicleRef);
      }
    } else {
      map.set(image.storage_path, {
        id: `asset-${image.id}`,
        url: image.url,
        storagePath: image.storage_path,
        altText: image.alt_text,
        createdAt: image.created_at,
        vehicles: vehicleRef ? [vehicleRef] : [],
      });
    }
  }

  for (const asset of (media.data ?? []) as MediaAssetRow[]) {
    if (!map.has(asset.storage_path)) {
      map.set(asset.storage_path, {
        id: `media-${asset.id}`,
        url: asset.url,
        storagePath: asset.storage_path,
        altText: asset.alt_text,
        createdAt: asset.created_at,
        vehicles: [],
      });
    }
  }

  return [...map.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export async function deleteMediaAsset(id: string) {
  if (id.startsWith("asset-")) {
    throw new Error(
      "This image is still used by a vehicle listing and cannot be deleted.",
    );
  }
  if (!id.startsWith("media-")) {
    throw new Error("Only uploaded, unused images can be deleted here.");
  }

  const supabase = await getClient();
  const mediaId = id.slice("media-".length);

  const { data, error } = await supabase
    .from("media_assets")
    .select("*")
    .eq("id", mediaId)
    .maybeSingle();

  if (error) throw new Error(friendlyError(error, "The image could not be loaded."));
  if (!data) throw new Error("This image is no longer in the library.");

  const media = data as MediaAssetRow;
  const { data: used, error: usedError } = await supabase
    .from("vehicle_images")
    .select("id")
    .eq("storage_path", media.storage_path)
    .limit(1);

  if (usedError) {
    throw new Error(friendlyError(usedError, "The image could not be checked."));
  }
  if (used && used.length) {
    throw new Error(
      "This image is still used by a vehicle listing and cannot be deleted.",
    );
  }

  await supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .remove([media.storage_path]);

  const { error: deleteError } = await supabase
    .from("media_assets")
    .delete()
    .eq("id", mediaId);

  if (deleteError) {
    throw new Error(friendlyError(deleteError, "The image could not be deleted."));
  }

  return {
    id: media.id,
    url: media.url,
    storagePath: media.storage_path,
    altText: media.alt_text,
    createdAt: media.created_at,
  };
}

export async function updateDealershipSettings(
  input: Partial<DealershipSettings>,
): Promise<DealershipSettings> {
  const supabase = await getClient();
  const current = await getDealershipSettings();
  const merged: DealershipSettings = {
    ...current,
    ...input,
    id: "default",
  };

  const { data, error } = await supabase
    .from("dealership_settings")
    .upsert(
      { id: "default", ...settingsPatchFromInput(merged) },
      { onConflict: "id" },
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(friendlyError(error, "The settings could not be saved."));
  }
  return mapSettingsRow(data as SettingsRow);
}

export async function getProfileByEmail(
  email: string,
): Promise<Profile | null> {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .ilike("email", email.trim())
    .maybeSingle();

  if (error) throw new Error(friendlyError(error, "The account could not be loaded."));
  if (!data) return null;
  return mapProfileRow(data as ProfileRow);
}

export async function getProfileById(id: string): Promise<Profile | null> {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(friendlyError(error, "The account could not be loaded."));
  if (!data) return null;
  return mapProfileRow(data as ProfileRow);
}

export async function listProfiles(): Promise<Profile[]> {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .order("created_at", { ascending: true });

  if (error) throw new Error(friendlyError(error, "Accounts could not be loaded."));
  return ((data ?? []) as ProfileRow[]).map(mapProfileRow);
}

/**
 * Supabase Auth owns the credential. We re-authenticate with the current
 * password before applying the change so a hijacked session cannot rotate it.
 */
export async function changeAdminPassword(
  email: string,
  currentPassword: string,
  newPassword: string,
) {
  const supabase = await getClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Your session has expired. Sign in again.");
  }

  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email,
    password: currentPassword,
  });
  if (reauthError) throw new Error("Current password is incorrect");

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message || "The password could not be changed.");
  return true;
}

export async function addEnquiry(input: {
  customerName: string;
  phone: string;
  email?: string;
  vehicleId?: string;
  message: string;
}): Promise<Enquiry> {
  const supabase = await getClient();
  const now = new Date().toISOString();
  const id = randomUUID();

  let vehicle: Enquiry["vehicle"] = null;
  if (input.vehicleId) {
    const { data } = await supabase
      .from("vehicles")
      .select(VEHICLE_SUMMARY_SELECT)
      .eq("id", input.vehicleId)
      .eq("status", "published")
      .maybeSingle();

    const summary = data as VehicleSummaryRow | null;
    if (summary) {
      vehicle = {
        id: summary.id,
        make: summary.make,
        model: summary.model,
        year: summary.year,
        slug: summary.slug,
        stockReference: summary.stock_reference,
      };
    }
  }

  /**
   * Public visitors may insert but cannot select enquiries under RLS, so the
   * response is constructed locally instead of asking PostgREST to return it.
   */
  const { error } = await supabase.from("enquiries").insert({
    id,
    customer_name: input.customerName,
    phone: input.phone,
    email: input.email || null,
    vehicle_id: vehicle?.id ?? null,
    message: input.message,
    status: "new",
    created_at: now,
    updated_at: now,
  });

  if (error) {
    throw new Error(friendlyError(error, "The enquiry could not be saved."));
  }

  return {
    id,
    customerName: input.customerName,
    phone: input.phone,
    email: input.email || null,
    vehicleId: vehicle?.id ?? null,
    vehicle,
    message: input.message,
    status: "new",
    createdAt: now,
    updatedAt: now,
  };
}

export async function getVehicleSummaries() {
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select("id, make, model, year, price, currency, status")
    .order("created_at", { ascending: false });

  if (error) throw new Error(friendlyError(error, "Vehicle summaries could not be loaded."));

  return (
    (data ?? []) as {
      id: string;
      make: string;
      model: string;
      year: number;
      price: number | string;
      currency: string;
      status: VehicleStatus;
    }[]
  ).map((vehicle) => ({
    id: vehicle.id,
    label: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    price: Number(vehicle.price),
    currency: vehicle.currency,
    status: vehicle.status,
  }));
}

export async function registerMedia(input: {
  url: string;
  storagePath: string;
  altText: string;
}) {
  const supabase = await getClient();
  const id = randomUUID();
  const { data, error } = await supabase
    .from("media_assets")
    .insert({
      id,
      url: input.url,
      storage_path: input.storagePath,
      alt_text: input.altText,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(friendlyError(error, "The image could not be added to the library."));
  }

  const row = data as MediaAssetRow;
  return {
    id: row.id,
    url: row.url,
    storagePath: row.storage_path,
    altText: row.alt_text,
    createdAt: row.created_at,
  };
}
