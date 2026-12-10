import "server-only";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import { hashPassword } from "@/lib/auth/password";
import { DEMO_ADMIN } from "@/lib/constants";
import {
  seedEnquiries,
  seedMeta,
  seedProfile,
  seedSales,
  seedSettings,
  seedVehicles,
} from "@/lib/seed";
import type { Enquiry, Profile, Sale, Vehicle } from "@/lib/types";

export interface DemoProfile extends Profile {
  passwordHash: string;
}

export interface DemoMediaRecord {
  id: string;
  url: string;
  storagePath: string;
  altText: string;
  createdAt: string;
}

export interface DemoDb {
  version: number;
  vehicles: Vehicle[];
  enquiries: Enquiry[];
  sales: Sale[];
  settings: typeof seedSettings;
  profiles: DemoProfile[];
  media: DemoMediaRecord[];
  meta: typeof seedMeta;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH =
  process.env.DEMO_DB_PATH ?? path.join(DATA_DIR, "demo-db.json");

let writeQueue: Promise<unknown> = Promise.resolve();

function freshDatabase(): DemoDb {
  return {
    version: 1,
    vehicles: structuredClone(seedVehicles),
    enquiries: structuredClone(seedEnquiries),
    sales: structuredClone(seedSales),
    settings: structuredClone(seedSettings),
    profiles: [
      {
        ...seedProfile,
        passwordHash: hashPassword(DEMO_ADMIN.password),
      },
    ],
    media: [],
    meta: { ...seedMeta, generatedAt: new Date().toISOString() },
  };
}

async function writeDatabase(db: DemoDb) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");

  // Antivirus and file-indexing services on Windows can briefly hold a handle
  // to the destination. Retry the atomic rename rather than failing the write.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await fs.rename(tmp, DB_PATH);
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES") {
        throw error;
      }
      if (attempt === 4) {
        // Last resort on Windows where the destination handle cannot be
        // replaced. Writes are already serialised in-process by the mutex.
        await fs.copyFile(tmp, DB_PATH);
        await fs.unlink(tmp).catch(() => undefined);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
  }
}

async function exists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Initialises the JSON database exactly once, even when several build workers
 * or server requests hit a fresh checkout at the same time. A lock file guards
 * the seed write; everyone else waits for the completed file.
 */
async function ensureDatabase() {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const lockPath = `${DB_PATH}.lock`;

  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await exists(DB_PATH)) return;

    try {
      const handle = await fs.open(lockPath, "wx");
      try {
        if (!(await exists(DB_PATH))) {
          await writeDatabase(freshDatabase());
        }
        return;
      } finally {
        await handle.close().catch(() => undefined);
        await fs.unlink(lockPath).catch(() => undefined);
      }
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "EEXIST") throw error;

      // Recover a lock left behind by an interrupted process.
      const stat = await fs.stat(lockPath).catch(() => null);
      if (stat && Date.now() - stat.mtimeMs > 15_000) {
        await fs.unlink(lockPath).catch(() => undefined);
        continue;
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }

  if (await exists(DB_PATH)) return;
  throw new Error("Timed out waiting for the demo database to initialise");
}

async function readDatabase(): Promise<DemoDb> {
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as DemoDb;
    if (!parsed.vehicles || !parsed.settings || !parsed.profiles) {
      throw new Error("Incomplete demo database");
    }
    // Databases created before the sales ledger existed gain the seeded
    // history without discarding any showroom edits.
    if (!Array.isArray(parsed.sales)) {
      parsed.sales = structuredClone(seedSales);
    }
    return parsed;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "ENOENT"
    ) {
      await ensureDatabase();
      return readDatabase();
    }
    // A malformed database should fail loudly rather than silently discarding data.
    throw error;
  }
}

export async function getDb() {
  return readDatabase();
}

export async function mutateDb<T>(
  mutator: (db: DemoDb) => T | Promise<T>,
): Promise<T> {
  const run = async () => {
    const db = await readDatabase();
    const result = await mutator(db);
    db.meta = { ...db.meta, generatedAt: new Date().toISOString() };
    await writeDatabase(db);
    return result;
  };

  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => undefined);
  return next;
}

export async function resetDemoDb() {
  await writeDatabase(freshDatabase());
}

export async function addMediaRecord(record: DemoMediaRecord) {
  return mutateDb((db) => {
    db.media.unshift(record);
    return record;
  });
}
