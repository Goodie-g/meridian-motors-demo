"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/session";
import {
  addEnquiry,
  deleteEnquiry,
  updateEnquiryStatus,
} from "@/lib/data/repository";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import type { EnquiryStatus } from "@/lib/types";
import { enquirySchema } from "@/lib/validation";

export interface EnquiryActionState {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Record<string, string[]>;
}

export async function submitEnquiry(
  _previous: EnquiryActionState,
  formData: FormData,
): Promise<EnquiryActionState> {
  const requestHeaders = await headers();
  const limit = rateLimit(clientKey(requestHeaders, "enquiry"), 5, 600);

  if (!limit.success) {
    return {
      status: "error",
      message:
        "We have received several messages from this connection. Please try again shortly or call the showroom.",
    };
  }

  const parsed = enquirySchema.safeParse({
    customerName: formData.get("customerName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    vehicleId: formData.get("vehicleId") ?? "",
    message: formData.get("message"),
    website: formData.get("website") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  if (parsed.data.website) {
    // Honeypot filled — silently accept without writing to the database.
    return {
      status: "success",
      message: "Thank you. A member of the team will be in touch shortly.",
    };
  }

  try {
    await addEnquiry({
      customerName: parsed.data.customerName,
      phone: parsed.data.phone,
      email: parsed.data.email,
      vehicleId: parsed.data.vehicleId,
      message: parsed.data.message,
    });
    revalidatePath("/admin/enquiries");
    revalidatePath("/admin/dashboard");
    return {
      status: "success",
      message:
        "Thank you — your message is with the team. We will reply within one business day.",
    };
  } catch {
    return {
      status: "error",
      message:
        "Something went wrong while sending your message. Please call or WhatsApp us instead.",
    };
  }
}

export async function adminSetEnquiryStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status") as EnquiryStatus;
  const allowed: EnquiryStatus[] = ["new", "contacted", "follow-up", "closed"];
  if (!id || !allowed.includes(status)) return;

  await updateEnquiryStatus(id, status);
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/dashboard");
}

export async function adminDeleteEnquiryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await deleteEnquiry(id);
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/dashboard");
}
