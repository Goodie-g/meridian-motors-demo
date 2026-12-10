"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  adminDeleteEnquiryAction,
  adminSetEnquiryStatusAction,
} from "@/app/actions/enquiries";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { EnquiryStatus } from "@/lib/types";

export function EnquiryStatusSelect({
  id,
  status,
  onChange,
}: {
  id: string;
  status: EnquiryStatus;
  onChange?: (data: FormData) => Promise<void>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const statusAction = onChange ?? adminSetEnquiryStatusAction;

  const update = (next: EnquiryStatus) => {
    const data = new FormData();
    data.set("id", id);
    data.set("status", next);
    startTransition(async () => {
      try {
        await statusAction(data);
        toast.success(`Marked as ${next.replace("-", " ")}.`);
        router.refresh();
      } catch {
        toast.error("The status could not be updated.");
      }
    });
  };

  return (
    <span className="relative inline-flex items-center">
      <select
        value={status}
        onChange={(event) => update(event.target.value as EnquiryStatus)}
        disabled={pending}
        aria-label="Enquiry status"
        className="h-8 appearance-none rounded-full border border-line bg-paper pl-3 pr-8 text-[0.66rem] font-medium capitalize text-ink focus:border-ink focus:outline-none disabled:opacity-60"
      >
        <option value="new">New</option>
        <option value="contacted">Contacted</option>
        <option value="follow-up">Follow-up</option>
        <option value="closed">Closed</option>
      </select>
      {pending ? (
        <Loader2 className="pointer-events-none absolute right-2.5 top-1/2 size-3 -translate-y-1/2 animate-spin text-ink-muted" />
      ) : (
        <svg
          className="pointer-events-none absolute right-2.5 top-1/2 size-2.5 -translate-y-1/2 text-ink-muted"
          viewBox="0 0 10 6"
          fill="none"
          aria-hidden="true"
        >
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      )}
    </span>
  );
}

export function DeleteEnquiryButton({
  id,
  name,
  onDelete,
}: {
  id: string;
  name: string;
  onDelete?: (data: FormData) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const deleteAction = onDelete ?? adminDeleteEnquiryAction;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Delete enquiry from ${name}`}
        className="flex size-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700"
      >
        <Trash2 className="size-3.5" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this enquiry?</DialogTitle>
            <DialogDescription>
              The enquiry from {name} will be permanently removed. This is useful
              for spam, but cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const data = new FormData();
                  data.set("id", id);
                  try {
                    await deleteAction(data);
                    toast.success("Enquiry deleted.");
                    setOpen(false);
                    router.refresh();
                  } catch {
                    toast.error("The enquiry could not be deleted.");
                  }
                })
              }
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              Delete enquiry
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
