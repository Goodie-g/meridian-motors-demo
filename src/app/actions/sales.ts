"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/session";
import { createSale, deleteSale } from "@/lib/data/repository";
import { saleSchema } from "@/lib/validation";

export interface SaleActionState {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Record<string, string[]>;
}

function revalidateSales() {
  revalidatePath("/admin/reports");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/vehicles");
  revalidatePath("/inventory");
}

export async function recordSaleAction(
  _previous: SaleActionState,
  formData: FormData,
): Promise<SaleActionState> {
  await requireAdmin();

  const parsed = saleSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    customerEmail: formData.get("customerEmail") ?? "",
    salePrice: formData.get("salePrice"),
    amountPaid: formData.get("amountPaid"),
    paymentMethod: formData.get("paymentMethod"),
    soldAt: formData.get("soldAt"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields before recording the sale.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await createSale(parsed.data);
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "The sale could not be recorded. Please try again.",
    };
  }

  revalidateSales();
  return {
    status: "success",
    message:
      "Sale recorded. The vehicle is now marked as sold and the revenue appears in the reports.",
  };
}

export async function deleteSaleAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await deleteSale(id);
  revalidateSales();
}
