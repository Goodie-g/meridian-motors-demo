import type {
  Availability,
  BodyType,
  Condition,
  DealershipService,
  DealershipSettings,
  DriveType,
  Enquiry,
  EnquiryStatus,
  FeatureCategory,
  FuelType,
  Profile,
  SocialLinks,
  Transmission,
  Vehicle,
  VehicleInput,
  VehicleStatus,
} from "@/lib/types";

/**
 * Raw PostgREST row shapes and the only place snake_case database columns are
 * translated into the camelCase domain model used by the UI.
 */

export interface VehicleRow {
  id: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  price: number | string;
  currency: string;
  mileage: number;
  transmission: Transmission;
  fuel_type: FuelType;
  engine_capacity: string;
  body_type: BodyType;
  condition: Condition;
  exterior_colour: string;
  interior_colour: string;
  drive_type: DriveType;
  seating_capacity: number;
  registration_year: number | null;
  short_description: string;
  description: string;
  vehicle_history: string;
  additional_notes: string;
  status: VehicleStatus;
  availability: Availability;
  is_featured: boolean;
  stock_reference: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface VehicleImageRow {
  id: string;
  vehicle_id: string;
  storage_path: string;
  url: string;
  alt_text: string;
  display_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface VehicleFeatureRow {
  id: string;
  vehicle_id: string;
  name: string;
  category: FeatureCategory;
  display_order: number;
}

export type VehicleRowWithRelations = VehicleRow & {
  vehicle_images?: VehicleImageRow[] | null;
  vehicle_features?: VehicleFeatureRow[] | null;
};

export interface VehicleSummaryRow {
  id: string;
  make: string;
  model: string;
  year: number;
  slug: string;
  stock_reference: string;
  status?: VehicleStatus;
}

export interface EnquiryRow {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  vehicle_id: string | null;
  message: string;
  status: EnquiryStatus;
  created_at: string;
  updated_at: string;
  vehicles?: VehicleSummaryRow | VehicleSummaryRow[] | null;
}

export interface SettingsRow {
  id: string;
  dealership_name: string;
  tagline: string;
  description: string;
  logo_url: string;
  phone: string;
  phone_alt: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  country: string;
  business_hours: DealershipSettings["businessHours"];
  social_links: SocialLinks;
  currency: string;
  seo_title: string;
  seo_description: string;
  map_embed_url: string;
  founded_year: number;
  services: DealershipService[];
  updated_at: string;
}

export interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  role: "admin" | "staff";
  created_at: string;
}

export interface MediaAssetRow {
  id: string;
  storage_path: string;
  url: string;
  alt_text: string;
  created_at: string;
}

export interface VehicleImageWithVehicleRow extends VehicleImageRow {
  vehicles?:
    | { id: string; make: string; model: string; slug: string }
    | { id: string; make: string; model: string; slug: string }[]
    | null;
}

function imageRelations(images: VehicleImageRow[] | null | undefined) {
  return [...(images ?? [])].sort(
    (a, b) =>
      a.display_order - b.display_order ||
      a.created_at.localeCompare(b.created_at),
  );
}

function featureRelations(features: VehicleFeatureRow[] | null | undefined) {
  return [...(features ?? [])].sort(
    (a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name),
  );
}

export function mapVehicleRow(row: VehicleRowWithRelations): Vehicle {
  return {
    id: row.id,
    slug: row.slug,
    make: row.make,
    model: row.model,
    year: row.year,
    price: Number(row.price),
    currency: row.currency,
    mileage: row.mileage,
    transmission: row.transmission,
    fuelType: row.fuel_type,
    engineCapacity: row.engine_capacity,
    bodyType: row.body_type,
    condition: row.condition,
    exteriorColour: row.exterior_colour,
    interiorColour: row.interior_colour,
    driveType: row.drive_type,
    seatingCapacity: row.seating_capacity,
    registrationYear: row.registration_year,
    shortDescription: row.short_description,
    description: row.description,
    vehicleHistory: row.vehicle_history,
    additionalNotes: row.additional_notes,
    status: row.status,
    availability: row.availability,
    isFeatured: row.is_featured,
    stockReference: row.stock_reference,
    images: imageRelations(row.vehicle_images).map((image) => ({
      id: image.id,
      vehicleId: image.vehicle_id,
      storagePath: image.storage_path,
      url: image.url,
      altText: image.alt_text,
      displayOrder: image.display_order,
      isPrimary: image.is_primary,
      createdAt: image.created_at,
    })),
    features: featureRelations(row.vehicle_features).map((feature) => ({
      id: feature.id,
      name: feature.name,
      category: feature.category,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

export function vehicleRowFromInput(input: VehicleInput, slug?: string) {
  return {
    ...(slug ? { slug } : {}),
    make: input.make,
    model: input.model,
    year: input.year,
    price: input.price,
    currency: input.currency,
    mileage: input.mileage,
    transmission: input.transmission,
    fuel_type: input.fuelType,
    engine_capacity: input.engineCapacity,
    body_type: input.bodyType,
    condition: input.condition,
    exterior_colour: input.exteriorColour,
    interior_colour: input.interiorColour,
    drive_type: input.driveType,
    seating_capacity: input.seatingCapacity,
    registration_year: input.registrationYear,
    short_description: input.shortDescription,
    description: input.description,
    vehicle_history: input.vehicleHistory,
    additional_notes: input.additionalNotes,
    status: input.status,
    availability: input.availability,
    is_featured: input.isFeatured,
    stock_reference: input.stockReference,
  };
}

export function imageRowsFromInput(vehicleId: string, input: VehicleInput) {
  return input.images.map((image, index) => ({
    vehicle_id: vehicleId,
    storage_path: image.storagePath,
    url: image.url,
    alt_text:
      image.altText ||
      `${input.year} ${input.make} ${input.model} — photograph ${index + 1}`,
    display_order: index,
    is_primary: index === 0,
  }));
}

export function featureRowsFromInput(vehicleId: string, input: VehicleInput) {
  return input.features.map((feature, index) => ({
    vehicle_id: vehicleId,
    name: feature.name,
    category: feature.category,
    display_order: index,
  }));
}

function relationSummary(
  row: EnquiryRow["vehicles"],
): Enquiry["vehicle"] {
  if (!row) return null;
  const summary = Array.isArray(row) ? row[0] : row;
  if (!summary) return null;
  return {
    id: summary.id,
    make: summary.make,
    model: summary.model,
    year: summary.year,
    slug: summary.slug,
    stockReference: summary.stock_reference,
  };
}

export function mapEnquiryRow(row: EnquiryRow): Enquiry {
  return {
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    vehicleId: row.vehicle_id,
    vehicle: relationSummary(row.vehicles),
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProfileRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
}

export function mapSettingsRow(row: SettingsRow): DealershipSettings {
  return {
    id: row.id,
    dealershipName: row.dealership_name,
    tagline: row.tagline,
    description: row.description,
    logoUrl: row.logo_url,
    phone: row.phone,
    phoneAlt: row.phone_alt,
    whatsapp: row.whatsapp,
    email: row.email,
    address: row.address,
    city: row.city,
    country: row.country,
    businessHours: row.business_hours ?? [],
    socialLinks: row.social_links ?? {},
    currency: row.currency,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    mapEmbedUrl: row.map_embed_url,
    foundedYear: row.founded_year,
    services: row.services ?? [],
    updatedAt: row.updated_at,
  };
}

/**
 * Builds the snake_case patch accepted by `dealership_settings`. Only keys the
 * admin can edit are included; the row id is pinned by the repository.
 */
export function settingsPatchFromInput(input: Partial<DealershipSettings>) {
  const patch: Record<string, unknown> = {};
  const map: Record<string, string> = {
    dealershipName: "dealership_name",
    tagline: "tagline",
    description: "description",
    logoUrl: "logo_url",
    phone: "phone",
    phoneAlt: "phone_alt",
    whatsapp: "whatsapp",
    email: "email",
    address: "address",
    city: "city",
    country: "country",
    businessHours: "business_hours",
    socialLinks: "social_links",
    currency: "currency",
    seoTitle: "seo_title",
    seoDescription: "seo_description",
    mapEmbedUrl: "map_embed_url",
    foundedYear: "founded_year",
    services: "services",
  };

  for (const [key, column] of Object.entries(map)) {
    if (key in input) {
      patch[column] = input[key as keyof DealershipSettings];
    }
  }
  return patch;
}

export function storagePathFromPublicUrl(url: string, bucket: string) {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length));
}
