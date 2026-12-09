import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

import { AdminShell } from "@/components/admin/admin-shell";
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
  const admin = await requireAdmin();
  const stats = await getEnquiryStats();

  return (
    <AdminShell
      admin={{ name: admin.name, email: admin.email, role: admin.role }}
      newEnquiries={stats.new}
    >
      {isSupabaseConfigured() && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-ember/20 bg-ember/5 px-4 py-3 text-xs leading-relaxed text-ink-soft"
        >
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ember" />
          <p>
            Hosted demo is read-only. For device-local admin edits, stop the
            hosted-mode dev server and run{" "}
            <code className="rounded bg-paper px-1.5 py-0.5 font-mono">
              npm run dev:demo
            </code>{" "}
            on this computer.
          </p>
        </div>
      )}
      {children}
    </AdminShell>
  );
}
