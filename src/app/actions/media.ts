"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/session";
import { deleteMediaAsset } from "@/lib/data/repository";

export async function adminDeleteMediaAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await deleteMediaAsset(id);
  revalidatePath("/admin/media");
}
