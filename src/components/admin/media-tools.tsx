"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";

import { adminDeleteMediaAction } from "@/app/actions/media";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function MediaUploader({
  upload: customUpload,
}: {
  upload?: (files: File[]) => Promise<{ url: string; storagePath: string; altText: string }[]>;
} = {}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let succeeded = 0;
    try {
      if (customUpload) {
        const prepared = await customUpload(Array.from(files));
        succeeded = prepared.length;
      } else {
        for (const file of Array.from(files)) {
          const body = new FormData();
          body.append("file", file);
          body.append("altText", file.name.replace(/[-_]/g, " "));
          const response = await fetch("/api/uploads", {
            method: "POST",
            body,
          });
          if (!response.ok) {
            const payload = (await response.json().catch(() => null)) as
              | { error?: string }
              | null;
            throw new Error(payload?.error ?? "Upload failed.");
          }
          succeeded += 1;
        }
      }
      toast.success(
        `${succeeded} image${succeeded === 1 ? "" : "s"} added to the library.`,
      );
      if (!customUpload) router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The upload failed.",
      );
      if (!customUpload && succeeded > 0) router.refresh();
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="sr-only"
        onChange={(event) => void handleUpload(event.target.files)}
      />
      <Button
        type="button"
        size="sm"
        disabled={uploading}
        onClick={() => fileRef.current?.click()}
      >
        {uploading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Uploading
          </>
        ) : (
          <>
            <ImagePlus className="size-4" />
            Upload images
          </>
        )}
      </Button>
    </div>
  );
}

export function DeleteMediaButton({
  id,
  altText,
  usedBy,
  onDelete,
}: {
  id: string;
  altText: string;
  usedBy: number;
  onDelete?: () => Promise<void>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  if (usedBy > 0) {
    return (
      <span
        title="This image is still attached to a vehicle listing"
        className="flex size-8 cursor-not-allowed items-center justify-center rounded-lg text-ink-muted/30"
      >
        <Trash2 className="size-3.5" />
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Delete ${altText}`}
        className="flex size-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700"
      >
        <Trash2 className="size-3.5" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this image?</DialogTitle>
            <DialogDescription>
              “{altText}” will be removed from the library and deleted from
              storage. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Keep image
            </Button>
            <Button
              variant="danger"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  try {
                    if (onDelete) {
                      await onDelete();
                    } else {
                      const data = new FormData();
                      data.set("id", id);
                      await adminDeleteMediaAction(data);
                    }
                    toast.success("Image deleted.");
                    setOpen(false);
                    if (!onDelete) router.refresh();
                  } catch (error) {
                    toast.error(
                      error instanceof Error
                        ? error.message
                        : "The image could not be deleted.",
                    );
                  }
                })
              }
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              Delete image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function MediaDropHint() {
  return (
    <div className="flex items-center gap-2 text-[0.68rem] text-ink-muted">
      <UploadCloud className="size-4" />
      JPG, PNG, WebP or AVIF · max 8 MB
    </div>
  );
}
