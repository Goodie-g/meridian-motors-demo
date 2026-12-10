export type VehicleStatus = "draft" | "published";
export type Availability = "available" | "reserved" | "sold";
export type BodyType = "SUV" | "Sedan" | "Hatchback" | "Pickup" | "Van" | "Coupe";
export type Condition = "New" | "Used" | "Certified Pre-Owned";
export type Transmission = "Automatic" | "Manual" | "CVT";
export type FuelType = "Petrol" | "Diesel" | "Hybrid" | "Electric";
export type DriveType = "AWD" | "4WD" | "FWD" | "RWD";
export type FeatureCategory =
  | "Interior"
  | "Exterior"
  | "Safety"
  | "Technology"
  | "Comfort"
  | "Off-road";

export type SortOption =
  | "newest"
  | "price-asc"
  | "price-desc"
  | "year-desc";

export interface VehicleImage {
  id: string;
  vehicleId: string;
  storagePath: string;
  url: string;
  altText: string;
  displayOrder: number;
  isPrimary: boolean;
  createdAt: string;
}

export interface VehicleFeature {
  id: string;
  name: string;
  category: FeatureCategory;
}

export interface Vehicle {
  id: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  price: number;
  currency: string;
  mileage: number;
  transmission: Transmission;
  fuelType: FuelType;
  engineCapacity: string;
  bodyType: BodyType;
  condition: Condition;
  exteriorColour: string;
  interiorColour: string;
  driveType: DriveType;
  seatingCapacity: number;
  registrationYear: number | null;
  shortDescription: string;
  description: string;
  vehicleHistory: string;
  additionalNotes: string;
  status: VehicleStatus;
  availability: Availability;
  isFeatured: boolean;
  stockReference: string;
  features: VehicleFeature[];
  images: VehicleImage[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface EnquiryVehicleSummary {
  id: string;
  make: string;
  model: string;
  year: number;
  slug: string;
  stockReference: string;
}

export type EnquiryStatus = "new" | "contacted" | "follow-up" | "closed";

export interface Enquiry {
  id: string;
  customerName: string;
  phone: string;
  email: string | null;
  vehicleId: string | null;
  vehicle: EnquiryVehicleSummary | null;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMethod =
  | "cash"
  | "bank-transfer"
  | "mobile-money"
  | "financing";

export interface SaleVehicleSummary {
  id: string | null;
  make: string;
  model: string;
  year: number;
  stockReference: string | null;
}

export interface Sale {
  id: string;
  vehicleId: string | null;
  vehicle: SaleVehicleSummary | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  salePrice: number;
  amountPaid: number;
  currency: string;
  paymentMethod: PaymentMethod;
  soldAt: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaleInput {
  vehicleId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  salePrice: number;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  soldAt: string;
  notes?: string;
}

export interface BusinessHour {
  days: string;
  hours: string;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  x?: string;
  linkedin?: string;
  youtube?: string;
}

export interface DealershipService {
  slug: string;
  title: string;
  description: string;
  icon: "search" | "refresh" | "banknote" | "shield" | "truck";
  enabled: boolean;
}

export interface DealershipSettings {
  id: string;
  dealershipName: string;
  tagline: string;
  description: string;
  logoUrl: string;
  phone: string;
  phoneAlt: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  country: string;
  businessHours: BusinessHour[];
  socialLinks: SocialLinks;
  currency: string;
  seoTitle: string;
  seoDescription: string;
  mapEmbedUrl: string;
  foundedYear: number;
  services: DealershipService[];
  updatedAt: string;
}

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  role: "admin" | "staff";
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  url: string;
  storagePath: string;
  altText: string;
  createdAt: string;
  vehicles: { id: string; make: string; model: string; slug: string }[];
}

export interface InventoryFilters {
  q?: string;
  make?: string;
  model?: string;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
  maxMileage?: number;
  transmission?: string;
  fuelType?: string;
  bodyType?: string;
  condition?: string;
  category?: string;
  sort?: SortOption;
  page?: number;
  perPage?: number;
}

export interface InventoryResult {
  vehicles: Vehicle[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface AdminVehicleFilters {
  q?: string;
  status?: string;
  availability?: string;
  sort?: string;
  page?: number;
  perPage?: number;
}

export interface AdminEnquiryFilters {
  q?: string;
  status?: string;
  page?: number;
  perPage?: number;
}

export interface DashboardData {
  totalVehicles: number;
  availableVehicles: number;
  reservedVehicles: number;
  soldVehicles: number;
  draftVehicles: number;
  totalEnquiries: number;
  newEnquiries: number;
  recentVehicles: Vehicle[];
  recentEnquiries: Enquiry[];
  inventoryByBodyType: { label: string; count: number }[];
  inventoryByAvailability: { label: string; count: number; key: Availability }[];
}

export interface VehicleInput {
  make: string;
  model: string;
  year: number;
  price: number;
  currency: string;
  condition: Condition;
  bodyType: BodyType;
  stockReference: string;
  mileage: number;
  transmission: Transmission;
  fuelType: FuelType;
  engineCapacity: string;
  driveType: DriveType;
  exteriorColour: string;
  interiorColour: string;
  seatingCapacity: number;
  registrationYear: number | null;
  shortDescription: string;
  description: string;
  vehicleHistory: string;
  additionalNotes: string;
  features: { name: string; category: FeatureCategory }[];
  images: {
    url: string;
    storagePath: string;
    altText: string;
    isPrimary: boolean;
  }[];
  status: VehicleStatus;
  availability: Availability;
  isFeatured: boolean;
  slug?: string;
}
