import fs from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;

  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/.test(filename)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const uploadRoot = path.join(process.cwd(), "data", "uploads");
  const target = path.resolve(uploadRoot, filename);
  if (!target.startsWith(path.resolve(uploadRoot) + path.sep)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const file = await fs.readFile(target);
    const type = TYPES[path.extname(filename).toLowerCase()] ?? "application/octet-stream";
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(file.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
