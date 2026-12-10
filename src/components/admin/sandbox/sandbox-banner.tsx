"use client";

import { useState } from "react";
import { Loader2, RotateCcw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSandbox } from "@/lib/sandbox/context";

export function SandboxBanner() {
  const { reset, persistError } = useSandbox();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const restore = async () => {
    setPending(true);
    try {
      await reset();
      toast.success("Demo data restored in this browser.");
      setOpen(false);
    } catch {
      toast.error("The demo data could not be restored.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <div className="mb-5 rounded-xl border border-ember/25 bg-ember/[0.045] px-4 py-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-ember/10 text-ember">
              <ShieldCheck className="size-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-ink">
                Device-local preview
              </p>
              <p className="mt-0.5 max-w-2xl text-[0.7rem] leading-relaxed text-ink-muted">
                Everything you change here is saved in this browser only. The
                public website, the Supabase database and other visitors are
                never affected.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOpen(true)}
            className="shrink-0"
          >
            <RotateCcw className="size-3.5" />
            Reset demo data
          </Button>
        </div>
        {persistError && (
          <p
            role="alert"
            className="mt-2.5 rounded-lg bg-red-50 px-3 py-2 text-[0.68rem] leading-relaxed text-red-800"
          >
            {persistError}
          </p>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore the demonstration data?</DialogTitle>
            <DialogDescription>
              This replaces every vehicle, enquiry, media upload, sale and
              setting in this browser with the original demo collection. It
              does not touch the public site or any other device.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Keep my changes
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => void restore()}
              disabled={pending}
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <RotateCcw className="size-4" />
              )}
              Reset everything
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
