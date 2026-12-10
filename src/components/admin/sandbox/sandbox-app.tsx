"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { AdminShell } from "@/components/admin/admin-shell";
import { DashboardSection } from "@/components/admin/sandbox/dashboard-section";
import { EnquiriesSection } from "@/components/admin/sandbox/enquiries-section";
import { MediaSection } from "@/components/admin/sandbox/media-section";
import { ReportsSection } from "@/components/admin/sandbox/reports-section";
import { SandboxBanner } from "@/components/admin/sandbox/sandbox-banner";
import { SettingsSection } from "@/components/admin/sandbox/settings-section";
import { VehicleEditSection } from "@/components/admin/sandbox/vehicle-edit-section";
import { VehiclesSection } from "@/components/admin/sandbox/vehicles-section";
import { SandboxProvider, useSandbox } from "@/lib/sandbox/context";

function FrameLoading({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-6">
      <div
        role="status"
        className="flex items-center gap-3 rounded-xl border border-line bg-paper px-5 py-4 text-sm text-ink-muted"
      >
        <Loader2 className="size-4 animate-spin text-ember" />
        {label}
      </div>
    </div>
  );
}

function Section({ pathname }: { pathname: string }) {
  if (pathname === "/admin/vehicles/new") {
    return <VehicleEditSection />;
  }

  const editMatch = pathname.match(/^\/admin\/vehicles\/([^/]+)\/edit\/?$/);
  if (editMatch) {
    return (
      <VehicleEditSection vehicleId={decodeURIComponent(editMatch[1])} />
    );
  }

  if (pathname.startsWith("/admin/vehicles")) return <VehiclesSection />;
  if (pathname.startsWith("/admin/enquiries")) return <EnquiriesSection />;
  if (pathname.startsWith("/admin/reports")) return <ReportsSection />;
  if (pathname.startsWith("/admin/media")) return <MediaSection />;
  if (pathname.startsWith("/admin/settings")) return <SettingsSection />;
  return <DashboardSection />;
}

function SandboxFrame() {
  const { session, dashboard, signOut } = useSandbox();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!session) router.replace("/admin/login");
  }, [router, session]);

  if (!session) {
    return <FrameLoading label="Redirecting to sign in…" />;
  }

  return (
    <AdminShell
      admin={{
        name: session.name,
        email: session.email,
        role: session.role,
      }}
      newEnquiries={dashboard.newEnquiries}
      onLogout={() => {
        signOut();
        router.replace("/admin/login");
      }}
    >
      <SandboxBanner />
      <Section pathname={pathname} />
    </AdminShell>
  );
}

export function SandboxApp() {
  return (
    <SandboxProvider>
      <SandboxFrame />
    </SandboxProvider>
  );
}
