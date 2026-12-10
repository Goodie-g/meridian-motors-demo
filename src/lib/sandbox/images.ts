import { slugify } from "@/lib/utils";

import type { UploadedImage } from "./types";

const ACCEPTED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_SOURCE_BYTES = 8 * 1024 * 1024;
const MAX_EDGE = 1400;
const JPEG_QUALITY = 0.82;

interface Drawable {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function loadDrawable(file: File): Promise<Drawable> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall through to the <img> decoder, which handles a few more formats.
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error("That image could not be read by this browser."));
      element.src = objectUrl;
    });
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

/**
 * Validates and downscales a photograph before it is stored in IndexedDB.
 * Downscaling keeps the browser quota healthy and stops a handful of phone
 * photos from bloating the device-local showroom.
 */
export async function prepareSandboxImage(file: File): Promise<UploadedImage> {
  if (!ACCEPTED_TYPES.has(file.type)) {
    throw new Error(
      `${file.name} is not a supported image. Use JPG, PNG, WebP or AVIF.`,
    );
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error(`${file.name} is larger than the 8 MB limit.`);
  }

  const drawable = await loadDrawable(file);
  try {
    const scale = Math.min(
      1,
      MAX_EDGE / Math.max(drawable.width, drawable.height),
    );
    const width = Math.max(1, Math.round(drawable.width * scale));
    const height = Math.max(1, Math.round(drawable.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser could not prepare the image.");

    // Flatten transparency onto white so the JPEG looks right.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(drawable.source, 0, 0, width, height);

    let url = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    if (url.length > 3_800_000) {
      url = canvas.toDataURL("image/jpeg", 0.62);
    }
    if (url.length > 3_900_000) {
      throw new Error(`${file.name} is too detailed to store in this browser.`);
    }

    const baseName =
      file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() ||
      "Photograph";

    return {
      url,
      storagePath: `sandbox/${slugify(baseName) || "image"}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.jpg`,
      altText: baseName,
    };
  } finally {
    drawable.cleanup();
  }
}

export async function prepareSandboxImages(
  files: File[],
): Promise<UploadedImage[]> {
  const prepared: UploadedImage[] = [];
  // Sequential processing keeps memory use predictable on lower-end devices.
  for (const file of files) {
    prepared.push(await prepareSandboxImage(file));
  }
  return prepared;
}
