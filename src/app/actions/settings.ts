"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/session";
import {
  changeAdminPassword,
  updateDealershipSettings,
} from "@/lib/data/repository";
import type { BusinessHour, DealershipService, SocialLinks } from "@/lib/types";
import { passwordChangeSchema, settingsSchema } from "@/lib/validation";

export interface SettingsActionState {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Record<string, string[]>;
}

function jsonField<T>(formData: FormData, key: string, fallback: T): T {
  const value = formData.get(key);
  if (typeof value !== "string" || !value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export async function saveSettingsAction(
  _previous: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  await requireAdmin();

  const parsed = settingsSchema.safeParse({
    dealershipName: formData.get("dealershipName"),
    tagline: formData.get("tagline"),
    description: formData.get("description"),
    phone: formData.get("phone"),
    phoneAlt: formData.get("phoneAlt") ?? "",
    whatsapp: formData.get("whatsapp"),
    email: formData.get("email"),
    address: formData.get("address"),
    city: formData.get("city"),
    country: formData.get("country"),
    currency: formData.get("currency"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    mapEmbedUrl: formData.get("mapEmbedUrl") ?? "",
    foundedYear: formData.get("foundedYear"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields before saving.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const businessHours = jsonField<BusinessHour[]>(
    formData,
    "businessHours",
    [],
  ).filter((entry) => entry.days?.trim() && entry.hours?.trim());
  const socialLinks = jsonField<SocialLinks>(formData, "socialLinks", {});
  const services = jsonField<DealershipService[]>(formData, "services", []);

  try {
    await updateDealershipSettings({
      ...parsed.data,
      phoneAlt: parsed.data.phoneAlt ?? "",
      mapEmbedUrl: parsed.data.mapEmbedUrl ?? "",
      businessHours,
      socialLinks,
      services,
    });
  } catch {
    return {
      status: "error",
      message: "The settings could not be saved. Please try again.",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return {
    status: "success",
    message: "Showroom settings saved. The public site is up to date.",
  };
}

export async function changePasswordAction(
  _previous: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const admin = await requireAdmin();

  const parsed = passwordChangeSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the password requirements.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await changeAdminPassword(
      admin.email,
      parsed.data.currentPassword,
      parsed.data.newPassword,
    );
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "The password could not be changed.",
    };
  }

  revalidatePath("/admin/settings");
  return {
    status: "success",
    message: "Password updated. Use the new password next time you sign in.",
  };
}
