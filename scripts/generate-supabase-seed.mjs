/**
 * Generates supabase/seed.sql from the local demo database.
 * Run: node scripts/generate-supabase-seed.mjs
 */
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const db = JSON.parse(
  await fs.readFile(path.join(root, "data", "demo-db.json"), "utf8"),
);

const uuid = (value) => {
  const hex = createHash("md5").update(String(value)).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
};

const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;
const nullable = (value) => (value === null || value === undefined ? "null" : quote(value));
const json = (value) => `${quote(JSON.stringify(value))}::jsonb`;
const bool = (value) => (value ? "true" : "false");

const vehicleId = (id) => uuid(`vehicle:${id}`);

const lines = [
  "-- Meridian Motors — demo seed data generated from data/demo-db.json.",
  "-- Run after all migrations in supabase/migrations/. Safe to run more than once.",
  "-- Create the first admin user in Supabase Auth, then promote the matching",
  "-- public.profiles row: update public.profiles set role = 'admin' where email = '...';",
  "",
  "begin;",
  "",
  "insert into public.dealership_settings (",
  "  id, dealership_name, tagline, description, logo_url, phone, phone_alt,",
  "  whatsapp, email, address, city, country, business_hours, social_links,",
  "  currency, seo_title, seo_description, map_embed_url, founded_year,",
  "  services, updated_at",
  ") values (",
  "  'default',",
  `  ${quote(db.settings.dealershipName)},`,
  `  ${quote(db.settings.tagline)},`,
  `  ${quote(db.settings.description)},`,
  `  ${quote(db.settings.logoUrl ?? "")},`,
  `  ${quote(db.settings.phone)},`,
  `  ${quote(db.settings.phoneAlt)},`,
  `  ${quote(db.settings.whatsapp)},`,
  `  ${quote(db.settings.email)},`,
  `  ${quote(db.settings.address)},`,
  `  ${quote(db.settings.city)},`,
  `  ${quote(db.settings.country)},`,
  `  ${json(db.settings.businessHours)},`,
  `  ${json(db.settings.socialLinks)},`,
  `  ${quote(db.settings.currency)},`,
  `  ${quote(db.settings.seoTitle)},`,
  `  ${quote(db.settings.seoDescription)},`,
  `  ${quote(db.settings.mapEmbedUrl)},`,
  `  ${db.settings.foundedYear},`,
  `  ${json(db.settings.services)},`,
  `  ${quote(db.settings.updatedAt)}`,
  ") on conflict (id) do update set",
  "  dealership_name = excluded.dealership_name,",
  "  tagline = excluded.tagline,",
  "  description = excluded.description,",
  "  phone = excluded.phone,",
  "  phone_alt = excluded.phone_alt,",
  "  whatsapp = excluded.whatsapp,",
  "  email = excluded.email,",
  "  address = excluded.address,",
  "  city = excluded.city,",
  "  country = excluded.country,",
  "  business_hours = excluded.business_hours,",
  "  social_links = excluded.social_links,",
  "  currency = excluded.currency,",
  "  seo_title = excluded.seo_title,",
  "  seo_description = excluded.seo_description,",
  "  map_embed_url = excluded.map_embed_url,",
  "  founded_year = excluded.founded_year,",
  "  services = excluded.services,",
  "  updated_at = excluded.updated_at;",
  "",
  "insert into public.vehicles (",
  "  id, slug, make, model, year, price, currency, mileage, transmission,",
  "  fuel_type, engine_capacity, body_type, condition, exterior_colour,",
  "  interior_colour, drive_type, seating_capacity, registration_year,",
  "  short_description, description, vehicle_history, additional_notes,",
  "  status, availability, is_featured, stock_reference, created_at,",
  "  updated_at, published_at",
  ") values",
];

const vehicleValues = db.vehicles.map((vehicle) => {
  return `(
  ${quote(vehicleId(vehicle.id))}, ${quote(vehicle.slug)}, ${quote(vehicle.make)}, ${quote(vehicle.model)},
  ${vehicle.year}, ${vehicle.price}, ${quote(vehicle.currency)}, ${vehicle.mileage}, ${quote(vehicle.transmission)},
  ${quote(vehicle.fuelType)}, ${quote(vehicle.engineCapacity)}, ${quote(vehicle.bodyType)}, ${quote(vehicle.condition)},
  ${quote(vehicle.exteriorColour)}, ${quote(vehicle.interiorColour)}, ${quote(vehicle.driveType)}, ${vehicle.seatingCapacity},
  ${vehicle.registrationYear ?? "null"}, ${quote(vehicle.shortDescription)}, ${quote(vehicle.description)},
  ${quote(vehicle.vehicleHistory)}, ${quote(vehicle.additionalNotes)}, ${quote(vehicle.status)}, ${quote(vehicle.availability)},
  ${bool(vehicle.isFeatured)}, ${quote(vehicle.stockReference)}, ${quote(vehicle.createdAt)}, ${quote(vehicle.updatedAt)},
  ${vehicle.publishedAt ? quote(vehicle.publishedAt) : "null"}
)`;
});

lines.push(vehicleValues.join(",\n"));
lines.push(
  "on conflict (id) do update set",
  "  slug = excluded.slug,",
  "  make = excluded.make,",
  "  model = excluded.model,",
  "  year = excluded.year,",
  "  price = excluded.price,",
  "  mileage = excluded.mileage,",
  "  status = excluded.status,",
  "  availability = excluded.availability,",
  "  is_featured = excluded.is_featured,",
  "  updated_at = excluded.updated_at;",
  "",
);

const imageRows = [];
const featureRows = [];
for (const vehicle of db.vehicles) {
  const id = vehicleId(vehicle.id);
  for (const [index, image] of (vehicle.images ?? []).entries()) {
    imageRows.push(
      `(${quote(uuid(`image:${image.id}`))}, ${quote(id)}, ${quote(image.storagePath)}, ${quote(image.url)}, ${quote(image.altText)}, ${image.displayOrder ?? index}, ${bool(index === 0)}, ${quote(image.createdAt)})`,
    );
  }
  for (const [displayOrder, feature] of (vehicle.features ?? []).entries()) {
    featureRows.push(
      `(${quote(uuid(`feature:${vehicle.id}:${feature.name}`))}, ${quote(id)}, ${quote(feature.name)}, ${quote(feature.category)}, ${displayOrder})`,
    );
  }
}

if (imageRows.length) {
  lines.push(
    "insert into public.vehicle_images (id, vehicle_id, storage_path, url, alt_text, display_order, is_primary, created_at) values",
    imageRows.join(",\n"),
    "on conflict (id) do nothing;",
    "",
  );
}

if (featureRows.length) {
  lines.push(
    "insert into public.vehicle_features (id, vehicle_id, name, category, display_order) values",
    featureRows.join(",\n"),
    "on conflict (id) do nothing;",
    "",
  );
}

const enquiryRows = db.enquiries.map((enquiry) => {
  return `(
  ${quote(uuid(`enquiry:${enquiry.id}`))}, ${quote(enquiry.customerName)}, ${quote(enquiry.phone)}, ${nullable(enquiry.email)},
  ${enquiry.vehicleId ? quote(vehicleId(enquiry.vehicleId)) : "null"}, ${quote(enquiry.message)}, ${quote(enquiry.status)},
  ${quote(enquiry.createdAt)}, ${quote(enquiry.updatedAt)}
)`;
});

if (enquiryRows.length) {
  lines.push(
    "insert into public.enquiries (id, customer_name, phone, email, vehicle_id, message, status, created_at, updated_at) values",
    enquiryRows.join(",\n"),
    "on conflict (id) do nothing;",
    "",
  );
}

lines.push("commit;", "");

await fs.writeFile(
  path.join(root, "supabase", "seed.sql"),
  lines.join("\n"),
  "utf8",
);

console.log(
  `Wrote supabase/seed.sql: ${db.vehicles.length} vehicles, ${imageRows.length} images, ${featureRows.length} features, ${db.enquiries.length} enquiries.`,
);
