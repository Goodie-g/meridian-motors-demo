import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth/session";
import { getEnquiryStats } from "@/lib/data/repository";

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
