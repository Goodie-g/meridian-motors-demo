"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  destroySession,
  getSession,
} from "@/lib/auth/session";
import { getProfileWithPassword } from "@/lib/data/repository";
import { getProfileById } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export interface LoginState {
  status: "idle" | "error";
  message: string;
  email?: string;
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const requestHeaders = await headers();
  const emailValue = String(formData.get("email") ?? "");
  const limit = rateLimit(
    clientKey(requestHeaders, `login:${emailValue.toLowerCase()}`),
    8,
    300,
  );

  if (!limit.success) {
    return {
      status: "error",
      email: emailValue,
      message:
        "Too many sign-in attempts. Please wait a few minutes before trying again.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      email: emailValue,
      message: "Enter a valid email address and password.",
    };
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } =
      (await supabase?.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      })) ?? { data: { user: null }, error: new Error("Supabase unavailable") };

    if (error || !data.user) {
      return {
        status: "error",
        email: emailValue,
        message: "Those credentials do not match an active account.",
      };
    }

    const profile = await getProfileById(data.user.id);
    if (!profile || profile.role !== "admin") {
      await supabase?.auth.signOut();
      return {
        status: "error",
        email: emailValue,
        message: "Those credentials do not match an active dealer account.",
      };
    }

    redirect("/admin/dashboard");
  }

  const profile = await getProfileWithPassword(parsed.data.email);
  const valid =
    profile && verifyPassword(parsed.data.password, profile.passwordHash);

  if (!profile || !valid) {
    return {
      status: "error",
      email: emailValue,
      message: "Those credentials do not match an active account.",
    };
  }

  await createSession({
    sub: profile.id,
    email: profile.email,
    name: profile.fullName,
    role: profile.role,
  });

  redirect("/admin/dashboard");
}

export async function logoutAction() {
  const session = await getSession();
  await destroySession();
  if (session) redirect("/admin/login");
  redirect("/admin/login");
}
