import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { DEMO_ADMIN } from "@/lib/constants";
import { getProfileById } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const SESSION_COOKIE = "meridian_session";
const SESSION_DURATION = 60 * 60 * 8;

function secret() {
  const configured = process.env.AUTH_SECRET;
  if (
    process.env.NODE_ENV === "production" &&
    (!configured || configured.length < 32)
  ) {
    throw new Error(
      "Set AUTH_SECRET to a random value of at least 32 characters for production demo authentication.",
    );
  }
  const value =
    configured ?? "meridian-motors-demo-session-secret-change-in-production";
  return new TextEncoder().encode(value);
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "admin" | "staff";
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(secret());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

export async function destroySession() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut();
    return;
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    const profile = await getProfileById(data.user.id);
    if (!profile) return null;
    return {
      sub: profile.id,
      email: profile.email,
      name: profile.fullName,
      role: profile.role,
    };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      (payload.role !== "admin" && payload.role !== "staff")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "Administrator",
      role: payload.role,
    };
  } catch {
    return null;
  }
}

/**
 * Verifies the session against the database on every sensitive operation.
 * A signed cookie alone is never treated as sufficient authorization.
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const profile = await getProfileById(session.sub);
  if (!profile || profile.role !== "admin") {
    redirect("/admin/login");
  }

  return {
    ...session,
    sub: profile.id,
    name: profile.fullName,
    role: profile.role,
  };
}

export async function getAdminSession() {
  const session = await getSession();
  if (!session) return null;
  const profile = await getProfileById(session.sub);
  if (!profile || profile.role !== "admin") return null;
  return { ...session, sub: profile.id, name: profile.fullName };
}

export async function getDemoCredentials() {
  return {
    email: DEMO_ADMIN.email,
    password: DEMO_ADMIN.password,
    name: DEMO_ADMIN.name,
  };
}
