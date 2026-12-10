import type {
  DealershipSettings,
  Enquiry,
  Sale,
  Vehicle,
} from "@/lib/types";

/**
 * The hosted demo keeps its editable copy of the showroom entirely in the
 * visitor's browser. Nothing here is ever sent to Supabase or the server.
 */
export interface SandboxMedia {
  id: string;
  url: string;
  storagePath: string;
  altText: string;
  createdAt: string;
}

export interface SandboxState {
  version: 1;
  vehicles: Vehicle[];
  enquiries: Enquiry[];
  sales: Sale[];
  settings: DealershipSettings;
  media: SandboxMedia[];
  updatedAt: string;
}

export interface SandboxSession {
  email: string;
  name: string;
  role: "admin" | "staff";
  signedInAt: string;
}

export interface UploadedImage {
  url: string;
  storagePath: string;
  altText: string;
}
