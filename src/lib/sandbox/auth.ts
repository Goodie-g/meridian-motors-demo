import { DEMO_ADMIN } from "@/lib/constants";

import type { SandboxSession } from "./types";

const SESSION_KEY = "meridian-motors-sandbox-session";

/**
 * This is deliberately a *demonstration* gate, not real authentication. The
 * hosted preview has no server-side admin session: the credentials are checked
 * in the visitor's browser and only unlock the local sandbox. They grant no
 * access to Supabase, the public site or any other visitor's data.
 */
export function authenticateDemoAccount(
  email: string,
  password: string,
):
  | { ok: true; session: SandboxSession }
  | { ok: false; message: string } {
  const normalized = email.trim().toLowerCase();

  if (
    normalized !== DEMO_ADMIN.email.toLowerCase() ||
    password !== DEMO_ADMIN.password
  ) {
    return {
      ok: false,
      message:
        "Those credentials do not match the demo account. Use the fill button below to try the preview.",
    };
  }

  const session: SandboxSession = {
    email: DEMO_ADMIN.email,
    name: DEMO_ADMIN.name,
    role: "admin",
    signedInAt: new Date().toISOString(),
  };
  writeSandboxSession(session);
  return { ok: true, session };
}

export function readSandboxSession(): SandboxSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SandboxSession>;
    if (!parsed?.email || !parsed.name) return null;
    return {
      email: parsed.email,
      name: parsed.name,
      role: parsed.role === "staff" ? "staff" : "admin",
      signedInAt: parsed.signedInAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function writeSandboxSession(session: SandboxSession) {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // The caller still holds the in-memory session for this tab.
  }
}

export function clearSandboxSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing to clear.
  }
}
