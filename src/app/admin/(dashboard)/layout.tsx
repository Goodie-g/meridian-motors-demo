import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { SandboxApp } from "@/components/admin/sandbox/sandbox-app";
import { requireAdmin } from "@/lib/auth/session";
import { getEnquiryStats } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: {
    default: "Dealer area",
    template: "%s · Meridian Dealer",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The hosted build has no shared admin account. It renders a browser-only
  // sandbox so visitors can explore the admin without touching Supabase.
  if (isSupabaseConfigured()) {
    return <SandboxApp />;
  }

  const admin = await requireAdmin();
  const stats = await getEnquiryStats();

  return (
    <AdminShell
      admin={{ name: admin.name, email: admin.email, role: admin.role }}
      newEnquiries={stats.new}
    >
      {children}
    </AdminShell>
  );
}
