"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";
import { Button } from "@/components/ui/button";
import { useSandbox } from "@/lib/sandbox/context";

export function SettingsSection() {
  const { data, session, saveSettings, changePassword } = useSandbox();

  return (
    <>
      <AdminPageHeader
        eyebrow="Configuration"
        title="Showroom settings"
        description="Update the details, contact information and search metadata used by this browser's preview. The public website keeps the live Supabase values."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/contact" target="_blank">
              <ExternalLink className="size-3.5" />
              View public site
            </Link>
          </Button>
        }
      />

      <SettingsForm
        settings={data.settings}
        adminEmail={session?.email ?? ""}
        saveAction={saveSettings}
        passwordAction={changePassword}
        previewMode
      />
    </>
  );
}
