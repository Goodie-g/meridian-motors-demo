"use client";

import Link from "next/link";
import { CheckCircle2, Images } from "lucide-react";

import {
  DeleteMediaButton,
  MediaDropHint,
  MediaUploader,
} from "@/components/admin/media-tools";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SandboxImage } from "@/components/admin/sandbox/sandbox-image";
import { useSandbox } from "@/lib/sandbox/context";
import { formatDate } from "@/lib/utils";

export function MediaSection() {
  const { mediaAssets, uploadMedia, removeMedia } = useSandbox();

  const used = mediaAssets.filter((asset) => asset.vehicles.length > 0).length;
  const unused = mediaAssets.length - used;

  return (
    <>
      <AdminPageHeader
        eyebrow="Asset library"
        title="Media"
        description="Every photograph used across this browser's showroom, plus uploads waiting to be attached to a listing."
        actions={<MediaUploader upload={uploadMedia} />}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Images in library", value: mediaAssets.length },
          { label: "Attached to vehicles", value: used },
          { label: "Available to reuse", value: unused },
        ].map((stat) => (
          <div key={stat.label} className="admin-panel px-4 py-3">
            <p className="text-xl font-medium tracking-tight text-ink">
              {stat.value}
            </p>
            <p className="mt-0.5 text-[0.65rem] uppercase tracking-[0.1em] text-ink-muted">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {mediaAssets.length === 0 ? (
        <div className="admin-panel flex flex-col items-center justify-center px-4 py-20 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-sand">
            <Images className="size-5 text-ink-muted" />
          </span>
          <p className="mt-4 text-sm font-medium text-ink">
            The library is empty.
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
            Upload images here, then attach them to a vehicle from the vehicle
            editor.
          </p>
          <div className="mt-4">
            <MediaUploader upload={uploadMedia} />
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-[0.68rem] text-ink-muted">
              Newest uploaded images appear first. Images attached to a listing
              cannot be deleted until they are removed there.
            </p>
            <MediaDropHint />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {mediaAssets.map((asset) => (
              <article key={asset.id} className="admin-panel overflow-hidden">
                <div className="relative aspect-[4/3] bg-sand">
                  <SandboxImage src={asset.url} alt={asset.altText} />
                </div>
                <div className="p-3">
                  <p className="truncate text-[0.72rem] font-medium text-ink">
                    {asset.altText}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[0.6rem] text-ink-muted">
                    {asset.storagePath}
                  </p>
                  {asset.vehicles.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {asset.vehicles.map((vehicle) => (
                        <Link
                          key={vehicle.id}
                          href={`/admin/vehicles/${vehicle.id}/edit`}
                          className="max-w-full truncate rounded-full bg-sand px-2 py-1 text-[0.58rem] text-ink-soft hover:bg-sand-dark"
                        >
                          {vehicle.make} {vehicle.model}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 inline-flex rounded-full bg-success/10 px-2 py-1 text-[0.58rem] font-medium uppercase tracking-[0.08em] text-success">
                      Unused · safe to delete
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-2">
                    <span className="text-[0.6rem] text-ink-muted">
                      {formatDate(asset.createdAt)}
                    </span>
                    <DeleteMediaButton
                      id={asset.id}
                      altText={asset.altText}
                      usedBy={asset.vehicles.length}
                      onDelete={() => removeMedia(asset.id)}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <p className="mt-4 flex items-center gap-2 text-[0.65rem] text-ink-muted">
        <CheckCircle2 className="size-3.5 text-success" />
        Uploaded photographs are downscaled and stored only in this browser.
      </p>
    </>
  );
}
