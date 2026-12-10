import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { getDealershipSettings } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  if (isSupabaseConfigured()) return null;
  const [settings, admin] = await Promise.all([
    getDealershipSettings(),
    requireAdmin(),
  ]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Configuration"
        title="Showroom settings"
        description="Update the details, contact information and search metadata used across the public website, plus your sign-in password."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/contact" target="_blank">
              View contact page
              <ExternalLink className="size-3.5" />
            </Link>
          </Button>
        }
      />
      <SettingsForm settings={settings} adminEmail={admin.email} />
    </>
  );
}
