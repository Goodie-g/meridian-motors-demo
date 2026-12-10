import {
  seedEnquiries,
  seedSales,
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
      sales: seedSales,
      settings: seedSettings,
      media: [],
      updatedAt: new Date().toISOString(),
    }),
  ) as SandboxState;
}

/**
 * Visitors who opened the sandbox before the sales ledger shipped have a
 * stored state without `sales`. Add the seeded history without discarding
 * anything they already changed.
 */
export function ensureSandboxState(state: SandboxState): SandboxState {
  if (Array.isArray(state.sales)) return state;
  return {
    ...state,
    sales: JSON.parse(JSON.stringify(seedSales)),
  };
}
