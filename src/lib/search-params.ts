import type {
  AdminEnquiryFilters,
  AdminVehicleFilters,
  InventoryFilters,
  SortOption,
} from "@/lib/types";
import { toNumber } from "@/lib/utils";

export type RawSearchParams = Record<
  string,
  string | string[] | undefined
>;

export function firstValue(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value || undefined;
}

export function flattenSearchParams(raw: RawSearchParams) {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const first = firstValue(value);
    if (first !== undefined && first !== "") result[key] = first;
  }
  return result;
}

export function buildQueryString(
  query: Record<string, string | number | undefined | null>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const string = params.toString();
  return string ? `?${string}` : "";
}

export function buildHref(
  path: string,
  query: Record<string, string | number | undefined | null>,
  overrides: Record<string, string | number | undefined | null> = {},
) {
  return `${path}${buildQueryString({ ...query, ...overrides })}`;
}

const SORT_VALUES: SortOption[] = [
  "newest",
  "price-asc",
  "price-desc",
  "year-desc",
];

export function parseInventoryFilters(
  query: Record<string, string>,
): InventoryFilters {
  const sort = SORT_VALUES.includes(query.sort as SortOption)
    ? (query.sort as SortOption)
    : "newest";

  return {
    q: query.q,
    make: query.make,
    model: query.model,
    minPrice: toNumber(query.minPrice),
    maxPrice: toNumber(query.maxPrice),
    minYear: toNumber(query.minYear),
    maxYear: toNumber(query.maxYear),
    maxMileage: toNumber(query.maxMileage),
    transmission: query.transmission,
    fuelType: query.fuelType,
    bodyType: query.bodyType,
    condition: query.condition,
    category: query.category,
    sort,
    page: toNumber(query.page) ?? 1,
    perPage: 9,
  };
}

export function parseAdminVehicleFilters(
  query: Record<string, string>,
): AdminVehicleFilters {
  return {
    q: query.q,
    status: query.status,
    availability: query.availability,
    sort: query.sort ?? "newest",
    page: toNumber(query.page) ?? 1,
    perPage: 10,
  };
}

export function parseAdminEnquiryFilters(
  query: Record<string, string>,
): AdminEnquiryFilters {
  return {
    q: query.q,
    status: query.status,
    page: toNumber(query.page) ?? 1,
    perPage: 10,
  };
}

export function hasInventoryFilters(query: Record<string, string>) {
  return Object.keys(query).some(
    (key) => key !== "page" && key !== "sort" && query[key] !== "",
  );
}
