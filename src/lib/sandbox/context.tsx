"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Loader2 } from "lucide-react";

import type { VehicleActionState } from "@/app/actions/vehicles";
import type { SaleActionState } from "@/app/actions/sales";
import type { SettingsActionState } from "@/app/actions/settings";
import type {
  Availability,
  DashboardData,
  EnquiryStatus,
  MediaAsset,
  VehicleStatus,
} from "@/lib/types";
import {
  buildSaleVehicleOptions,
  type SaleVehicleOption,
} from "@/lib/sales-report";

import { clearSandboxSession, readSandboxSession } from "./auth";
import {
  clearSandboxState,
  readSandboxState,
  writeSandboxState,
} from "./db";
import { prepareSandboxImages } from "./images";
import {
  addMediaToState,
  deleteEnquiryFromState,
  deleteSaleFromState,
  deleteVehicleFromState,
  parseSaleForm,
  parseSettingsForm,
  parseVehicleForm,
  removeMediaFromState,
  saveSaleToState,
  saveSettingsToState,
  saveVehicleToState,
  setEnquiryStatusInState,
  setVehicleAvailabilityInState,
  setVehicleFeaturedInState,
  setVehicleStatusInState,
  validatePasswordChange,
} from "./mutations";
import { createSandboxSeed, ensureSandboxState } from "./seed";
import {
  selectDashboard,
  selectEnquiryStats,
  selectMediaAssets,
  type SandboxEnquiryStats,
} from "./selectors";
import type {
  SandboxSession,
  SandboxState,
  UploadedImage,
} from "./types";

interface SandboxContextValue {
  data: SandboxState;
  session: SandboxSession | null;
  persistError: string | null;
  signOut: () => void;
  reset: () => Promise<void>;
  saveVehicle: (
    previous: VehicleActionState,
    formData: FormData,
  ) => Promise<VehicleActionState>;
  saveSettings: (
    previous: SettingsActionState,
    formData: FormData,
  ) => Promise<SettingsActionState>;
  changePassword: (
    previous: SettingsActionState,
    formData: FormData,
  ) => Promise<SettingsActionState>;
  removeVehicle: (id: string) => void;
  setVehicleStatus: (id: string, status: VehicleStatus) => void;
  setVehicleFeatured: (id: string, featured: boolean) => void;
  setVehicleAvailability: (id: string, availability: Availability) => void;
  setEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  removeEnquiry: (id: string) => void;
  recordSale: (
    previous: SaleActionState,
    formData: FormData,
  ) => Promise<SaleActionState>;
  removeSale: (formData: FormData) => Promise<void>;
  uploadVehicleImages: (files: File[]) => Promise<UploadedImage[]>;
  uploadMedia: (files: File[]) => Promise<UploadedImage[]>;
  removeMedia: (assetId: string) => Promise<void>;
  dashboard: DashboardData;
  enquiryStats: SandboxEnquiryStats;
  mediaAssets: MediaAsset[];
  saleVehicles: SaleVehicleOption[];
}

const SandboxContext = createContext<SandboxContextValue | null>(null);

function makeMediaId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function SandboxLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-6">
      <div
        role="status"
        className="flex items-center gap-3 rounded-xl border border-line bg-paper px-5 py-4 text-sm text-ink-muted"
      >
        <Loader2 className="size-4 animate-spin text-ember" />
        Opening the device-local showroom…
      </div>
    </div>
  );
}

export function SandboxProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SandboxState | null>(null);
  const [session, setSession] = useState<SandboxSession | null>(null);
  const [persistError, setPersistError] = useState<string | null>(null);

  const loadedRef = useRef(false);
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    void (async () => {
      const stored = await readSandboxState();
      if (!active) return;
      loadedRef.current = true;
      setSession(readSandboxSession());
      setData(stored ? ensureSandboxState(stored) : createSandboxSeed());
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loadedRef.current || !data) return;

    const timer = window.setTimeout(() => {
      writeQueue.current = writeQueue.current
        .then(() => writeSandboxState(data))
        .then(() => setPersistError(null))
        .catch(() =>
          setPersistError(
            "This browser could not save the latest changes. Storage may be full or blocked — reset the demo data to start again.",
          ),
        );
    }, 300);

    return () => window.clearTimeout(timer);
  }, [data]);

  const update = useCallback(
    (transform: (current: SandboxState) => SandboxState) => {
      setData((current) => (current ? transform(current) : current));
    },
    [],
  );

  const signOut = useCallback(() => {
    clearSandboxSession();
    setSession(null);
  }, []);

  const reset = useCallback(async () => {
    await clearSandboxState();
    setData(createSandboxSeed());
    setPersistError(null);
  }, []);

  const saveVehicle = useCallback(
    async (
      _previous: VehicleActionState,
      formData: FormData,
    ): Promise<VehicleActionState> => {
      const parsed = parseVehicleForm(formData);
      if (!parsed.ok) {
        return {
          status: "error",
          message: parsed.message,
          errors: parsed.errors,
        };
      }

      try {
        update((current) =>
          saveVehicleToState(current, parsed.id, parsed.input),
        );
        return { status: "idle", message: "" };
      } catch (error) {
        return {
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "The vehicle could not be saved.",
        };
      }
    },
    [update],
  );

  const saveSettings = useCallback(
    async (
      _previous: SettingsActionState,
      formData: FormData,
    ): Promise<SettingsActionState> => {
      const parsed = parseSettingsForm(formData);
      if (!parsed.ok) {
        return {
          status: "error",
          message: parsed.message,
          errors: parsed.errors,
        };
      }

      update((current) => saveSettingsToState(current, parsed.input));
      return {
        status: "success",
        message:
          "Showroom settings saved in this browser. The public website is unchanged.",
      };
    },
    [update],
  );

  const changePassword = useCallback(
    async (
      _previous: SettingsActionState,
      formData: FormData,
    ): Promise<SettingsActionState> => {
      const parsed = validatePasswordChange(formData);
      if (!parsed.ok) {
        return {
          status: "error",
          message: parsed.message,
          errors: parsed.errors,
        };
      }

      return {
        status: "error",
        message:
          "Password changes are disabled in the hosted preview. Sign in with the demo credentials shown on the login page.",
      };
    },
    [],
  );

  const removeVehicle = useCallback(
    (id: string) => update((current) => deleteVehicleFromState(current, id)),
    [update],
  );

  const setVehicleStatus = useCallback(
    (id: string, status: VehicleStatus) =>
      update((current) => setVehicleStatusInState(current, id, status)),
    [update],
  );

  const setVehicleFeatured = useCallback(
    (id: string, featured: boolean) =>
      update((current) => setVehicleFeaturedInState(current, id, featured)),
    [update],
  );

  const setVehicleAvailability = useCallback(
    (id: string, availability: Availability) =>
      update((current) =>
        setVehicleAvailabilityInState(current, id, availability),
      ),
    [update],
  );

  const setEnquiryStatus = useCallback(
    (id: string, status: EnquiryStatus) =>
      update((current) => setEnquiryStatusInState(current, id, status)),
    [update],
  );

  const removeEnquiry = useCallback(
    (id: string) => update((current) => deleteEnquiryFromState(current, id)),
    [update],
  );

  const recordSale = useCallback(
    async (
      _previous: SaleActionState,
      formData: FormData,
    ): Promise<SaleActionState> => {
      const parsed = parseSaleForm(formData);
      if (!parsed.ok) {
        return {
          status: "error",
          message: parsed.message,
          errors: parsed.errors,
        };
      }

      try {
        update((current) => saveSaleToState(current, parsed.input));
        return {
          status: "success",
          message:
            "Sale recorded in this browser. The vehicle is now marked as sold and the revenue is included in the reports.",
        };
      } catch (error) {
        return {
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "The sale could not be recorded.",
        };
      }
    },
    [update],
  );

  const removeSale = useCallback(
    async (formData: FormData) => {
      const id = String(formData.get("id") ?? "");
      if (id) update((current) => deleteSaleFromState(current, id));
    },
    [update],
  );

  const uploadVehicleImages = useCallback(
    (files: File[]) => prepareSandboxImages(files),
    [],
  );

  const uploadMedia = useCallback(async (files: File[]) => {
    const prepared = await prepareSandboxImages(files);
    const createdAt = new Date().toISOString();

    setData((current) => {
      if (!current) return current;
      return prepared.reduce(
        (next, image) =>
          addMediaToState(next, {
            id: makeMediaId(),
            url: image.url,
            storagePath: image.storagePath,
            altText: image.altText,
            createdAt,
          }),
        current,
      );
    });

    return prepared;
  }, []);

  const removeMedia = useCallback(
    async (assetId: string) => {
      if (!data) return;
      const asset = selectMediaAssets(data).find(
        (item) => item.id === assetId,
      );
      if (!asset) throw new Error("That image could not be found.");
      if (asset.vehicles.length > 0) {
        throw new Error(
          "This image is still used by a vehicle listing and cannot be deleted.",
        );
      }
      update((current) => removeMediaFromState(current, assetId));
    },
    [data, update],
  );

  if (!data) return <SandboxLoading />;

  const dashboard = selectDashboard(data);
  const enquiryStats = selectEnquiryStats(data.enquiries);
  const mediaAssets = selectMediaAssets(data);
  const saleVehicles = buildSaleVehicleOptions(data.vehicles);

  const value: SandboxContextValue = {
    data,
    session,
    persistError,
    signOut,
    reset,
    saveVehicle,
    saveSettings,
    changePassword,
    removeVehicle,
    setVehicleStatus,
    setVehicleFeatured,
    setVehicleAvailability,
    setEnquiryStatus,
    removeEnquiry,
    recordSale,
    removeSale,
    uploadVehicleImages,
    uploadMedia,
    removeMedia,
    dashboard,
    enquiryStats,
    mediaAssets,
    saleVehicles,
  };

  return (
    <SandboxContext.Provider value={value}>
      {children}
    </SandboxContext.Provider>
  );
}

export function useSandbox() {
  const context = useContext(SandboxContext);
  if (!context) {
    throw new Error("useSandbox must be used inside SandboxProvider.");
  }
  return context;
}
