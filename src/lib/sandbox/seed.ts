import {
  seedEnquiries,
  seedSettings,
  seedVehicles,
} from "@/lib/seed";

import type { SandboxState } from "./types";

/**
 * A fresh copy of the demonstration showroom. Deep-cloned so edits can never
 * mutate the module-level seed values shared with the local JSON demo.
 */
export function createSandboxSeed(): SandboxState {
  return JSON.parse(
    JSON.stringify({
      version: 1,
      vehicles: seedVehicles,
      enquiries: seedEnquiries,
      settings: seedSettings,
      media: [],
      updatedAt: new Date().toISOString(),
    }),
  ) as SandboxState;
}
