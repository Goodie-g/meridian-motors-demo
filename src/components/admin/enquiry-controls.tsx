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
import { FormSelect } from "@/components/ui/form-select";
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
    <FormSelect
      ariaLabel="Enquiry status"
      variant="status"
      value={status}
      pending={pending}
      onValueChange={(next) => update(next as EnquiryStatus)}
      options={[
        { value: "new", label: "New" },
        { value: "contacted", label: "Contacted" },
        { value: "follow-up", label: "Follow-up" },
        { value: "closed", label: "Closed" },
      ]}
    />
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
