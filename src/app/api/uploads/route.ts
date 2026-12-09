import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/auth/session";
import { registerMedia } from "@/lib/data/repository";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import {
  SUPABASE_STORAGE_BUCKET,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(clientKey(request.headers, "upload"), 40, 600);
  if (!limited.success) {
    return NextResponse.json(
      { error: "Too many uploads. Try again shortly." },
      { status: 429 },
    );
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid upload payload." },
      { status: 400 },
    );
  }

  const file = data.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Images must be smaller than 8 MB." },
      { status: 400 },
    );
  }

  const extension = ALLOWED.get(file.type);
  if (!extension) {
    return NextResponse.json(
      { error: "Use a JPG, PNG, WebP or AVIF image." },
      { status: 400 },
    );
  }

  const fileName = `${randomUUID()}.${extension}`;
  const altText =
    String(data.get("altText") ?? "").trim().slice(0, 200) || file.name;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Storage is not available." },
        { status: 503 },
      );
    }

    const storagePath = `uploads/${fileName}`;
    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_STORAGE_BUCKET)
      .upload(storagePath, Buffer.from(await file.arrayBuffer()), {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message || "The image could not be uploaded." },
        { status: 400 },
      );
    }

    const { data: publicUrl } = supabase.storage
      .from(SUPABASE_STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    try {
      await registerMedia({
        url: publicUrl.publicUrl,
        storagePath,
        altText,
      });
    } catch (error) {
      await supabase.storage.from(SUPABASE_STORAGE_BUCKET).remove([storagePath]);
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "The image could not be added to the library.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      url: publicUrl.publicUrl,
      storagePath,
      altText,
      size: file.size,
      type: file.type,
    });
  }

  const uploadRoot = path.join(process.cwd(), "data", "uploads");
  await fs.mkdir(uploadRoot, { recursive: true });
  const target = path.join(uploadRoot, fileName);

  if (!target.startsWith(uploadRoot)) {
    return NextResponse.json({ error: "Invalid path." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(target, buffer, { flag: "wx" });

  try {
    await registerMedia({
      url: `/api/uploads/${fileName}`,
      storagePath: `uploads/${fileName}`,
      altText,
    });
  } catch (error) {
    await fs.unlink(target).catch(() => undefined);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The image could not be added to the library.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    url: `/api/uploads/${fileName}`,
    storagePath: `uploads/${fileName}`,
    altText,
    size: file.size,
    type: file.type,
  });
}
