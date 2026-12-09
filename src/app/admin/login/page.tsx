import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, KeyRound } from "lucide-react";

import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/logo";
import { getAdminSession } from "@/lib/auth/session";
import { DEMO_ADMIN } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Dealer sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin/dashboard");
  const demoMode = !isSupabaseConfigured();

  return (
    <div className="grid min-h-screen bg-ivory lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Image
          src="/vehicles/showroom-row.webp"
          alt="The Meridian Motors showroom floor"
          fill
          priority
          sizes="55vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/20" />
        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <Logo inverted />
          <div className="max-w-md">
            <p className="eyebrow eyebrow-light mb-4">Dealer area</p>
            <h1 className="display text-[clamp(2.4rem,4.2vw,3.6rem)] text-paper">
              The floor,
              <br />
              <span className="serif-accent text-ember">in your pocket.</span>
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-paper/60">
              Manage the collection, publish new arrivals, follow up enquiries
              and keep the showroom details current — from anywhere.
            </p>
          </div>
          <p className="text-[0.65rem] uppercase tracking-[0.16em] text-paper/35">
            Meridian Motors · {new Date().getFullYear()}
          </p>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between px-6 py-6 md:px-10">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-3.5" />
            Back to website
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-16 md:px-10">
          <div className="w-full max-w-sm">
            <p className="eyebrow mb-3">Administration</p>
            <h2 className="display text-3xl">Welcome back.</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Sign in with your dealer account to manage the showroom.
            </p>

            <div className="mt-7">
              <LoginForm
                demoEmail={demoMode ? DEMO_ADMIN.email : undefined}
                demoPassword={demoMode ? DEMO_ADMIN.password : undefined}
              />
            </div>

            {demoMode && <div className="mt-6 rounded-xl border border-line bg-paper p-4">
              <div className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink">
                <KeyRound className="size-3.5 text-ember" />
                Demo credentials
              </div>
              <div className="mt-2.5 space-y-1 font-mono text-[0.7rem] text-ink-soft">
                <p>
                  <span className="text-ink-muted">email</span>{" "}
                  {DEMO_ADMIN.email}
                </p>
                <p>
                  <span className="text-ink-muted">pass</span>{" "}
                  {DEMO_ADMIN.password}
                </p>
              </div>
              <p className="mt-2.5 text-[0.65rem] leading-relaxed text-ink-muted">
                For demonstration only. Configure{" "}
                <code className="rounded bg-sand px-1 py-0.5">
                  DEMO_ADMIN_EMAIL
                </code>{" "}
                and{" "}
                <code className="rounded bg-sand px-1 py-0.5">
                  DEMO_ADMIN_PASSWORD
                </code>{" "}
                for a different local account.
              </p>
            </div>}
          </div>
        </div>
      </div>
    </div>
  );
}
