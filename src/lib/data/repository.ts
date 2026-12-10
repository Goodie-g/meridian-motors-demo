import "server-only";

import * as demo from "@/lib/data/demo-repository";
import * as supabase from "@/lib/supabase/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

import type {
  AdminEnquiryFilters,
  AdminVehicleFilters,
  Availability,
  DealershipSettings,
  EnquiryStatus,
  InventoryFilters,
  SaleInput,
  VehicleInput,
  VehicleStatus,
} from "@/lib/types";

export type { InventoryFacets } from "@/lib/supabase/repository";

const active = () => (isSupabaseConfigured() ? supabase : demo);

export const getDealershipSettings = () => active().getDealershipSettings();
export const getPublishedVehicles = (filters?: InventoryFilters) =>
  active().getPublishedVehicles(filters);
export const getVehicleBySlug = (slug: string) => active().getVehicleBySlug(slug);
export const getFeaturedVehicles = (limit?: number) =>
  active().getFeaturedVehicles(limit);
export const getRecentVehicles = (limit?: number) =>
  active().getRecentVehicles(limit);
export const getSimilarVehicles = (
  vehicle: Parameters<typeof demo.getSimilarVehicles>[0],
  limit?: number,
) => active().getSimilarVehicles(vehicle, limit);
export const getInventoryFacets = () => active().getInventoryFacets();
export const getHomeStats = () => active().getHomeStats();
export const getAdminVehicles = (filters?: AdminVehicleFilters) =>
  active().getAdminVehicles(filters);
export const getAdminVehicleById = (id: string) =>
  active().getAdminVehicleById(id);
export const createVehicle = (input: VehicleInput) =>
  active().createVehicle(input);
export const updateVehicle = (id: string, input: VehicleInput) =>
  active().updateVehicle(id, input);
export const deleteVehicle = (id: string) => active().deleteVehicle(id);
export const setVehicleStatus = (id: string, status: VehicleStatus) =>
  active().setVehicleStatus(id, status);
export const setVehicleFeatured = (id: string, featured: boolean) =>
  active().setVehicleFeatured(id, featured);
export const setVehicleAvailability = (
  id: string,
  availability: Availability,
) => active().setVehicleAvailability(id, availability);
export const getDashboardData = () => active().getDashboardData();
export const getEnquiries = (filters?: AdminEnquiryFilters) =>
  active().getEnquiries(filters);
export const getEnquiryStats = () => active().getEnquiryStats();
export const updateEnquiryStatus = (id: string, status: EnquiryStatus) =>
  active().updateEnquiryStatus(id, status);
export const deleteEnquiry = (id: string) => active().deleteEnquiry(id);
export const getSales = () => demo.getSales();
export const getSaleVehicles = () => demo.getSaleVehicles();
export const createSale = (input: SaleInput) => demo.createSale(input);
export const deleteSale = (id: string) => demo.deleteSale(id);
export const getMediaAssets = () => active().getMediaAssets();
export const deleteMediaAsset = (id: string) => active().deleteMediaAsset(id);
export const updateDealershipSettings = (
  input: Partial<DealershipSettings>,
) => active().updateDealershipSettings(input);
export const getProfileByEmail = (email: string) =>
  active().getProfileByEmail(email);
export const getProfileById = (id: string) =>
  isSupabaseConfigured()
    ? supabase.getProfileById(id)
    : demo
        .listProfiles()
        .then((profiles) => profiles.find((profile) => profile.id === id) ?? null);
export const listProfiles = () => active().listProfiles();
export const getProfileWithPassword = (email: string) =>
  isSupabaseConfigured()
    ? Promise.resolve(null)
    : demo.getProfileWithPassword(email);
export const changeAdminPassword = (
  email: string,
  currentPassword: string,
  newPassword: string,
) =>
  isSupabaseConfigured()
    ? Promise.reject(
        new Error(
          "Password changes are disabled for the hosted demo. Use local demo mode for editable testing.",
        ),
      )
    : demo.changeAdminPassword(email, currentPassword, newPassword);
export const addEnquiry = (input: Parameters<typeof demo.addEnquiry>[0]) =>
  active().addEnquiry(input);
export const getVehicleSummaries = () => active().getVehicleSummaries();
export const registerMedia = (
  input: Parameters<typeof demo.registerMedia>[0],
) => active().registerMedia(input);
