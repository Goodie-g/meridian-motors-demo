"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  Loader2,
  MoreHorizontal,
  Pencil,
  Send,
  Star,
  Trash2,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";

import {
  adminDeleteVehicleAction,
  adminToggleFeaturedAction,
  adminTogglePublishedAction,
} from "@/app/actions/vehicles";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Availability, VehicleStatus } from "@/lib/types";

export interface VehicleRowHandlers {
  togglePublished?: (data: FormData) => Promise<void>;
  toggleFeatured?: (data: FormData) => Promise<void>;
  deleteVehicle?: (data: FormData) => Promise<void>;
}

export function VehicleRowActions({
  id,
  slug,
  make,
  model,
  status,
  availability,
  isFeatured,
  actions,
}: {
  id: string;
  slug: string;
  make: string;
  model: string;
  status: VehicleStatus;
  availability: Availability;
  isFeatured: boolean;
  actions?: VehicleRowHandlers;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const publishAction = actions?.togglePublished ?? adminTogglePublishedAction;
  const featureAction = actions?.toggleFeatured ?? adminToggleFeaturedAction;
  const deleteAction = actions?.deleteVehicle ?? adminDeleteVehicleAction;

  const run = (action: (data: FormData) => Promise<void>, data: FormData, message: string) => {
    startTransition(async () => {
      try {
        await action(data);
        toast.success(message);
        router.refresh();
      } catch {
        toast.error("That action could not be completed.");
      }
    });
  };

  const togglePublished = () => {
    const data = new FormData();
    data.set("id", id);
    data.set("status", status === "published" ? "draft" : "published");
    run(
      publishAction,
      data,
      status === "published" ? "Vehicle unpublished." : "Vehicle published.",
    );
  };

  const toggleFeatured = () => {
    const data = new FormData();
    data.set("id", id);
    data.set("featured", String(!isFeatured));
    run(
      featureAction,
      data,
      isFeatured ? "Removed from featured." : "Added to featured.",
    );
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Actions for ${make} ${model}`}
            className="flex size-8 items-center justify-center rounded-lg border border-line text-ink-muted transition-colors hover:border-ink/30 hover:text-ink"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MoreHorizontal className="size-4" />
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel>Manage listing</DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <Link href={`/admin/vehicles/${id}/edit`}>
              <Pencil />
              Edit vehicle
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/inventory/${slug}`} target="_blank">
              <Eye />
              View live page
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={togglePublished}>
            {status === "published" ? <Undo2 /> : <Send />}
            {status === "published" ? "Unpublish" : "Publish"}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={toggleFeatured}>
            <Star className={isFeatured ? "fill-ember text-ember" : undefined} />
            {isFeatured ? "Remove from featured" : "Feature on homepage"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault();
              setConfirmOpen(true);
            }}
            className="text-red-700 focus:bg-red-50 focus:text-red-800"
          >
            <Trash2 />
            Delete vehicle
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this vehicle?</DialogTitle>
            <DialogDescription>
              {make} {model} will be permanently removed from the inventory.
              Enquiries connected to it will remain, but will no longer show the
              vehicle. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg bg-sand/50 px-3 py-2 text-xs text-ink-soft">
            Current status:{" "}
            <span className="font-medium capitalize text-ink">
              {status === "draft" ? "Draft" : availability}
            </span>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
            >
              Keep vehicle
            </Button>
            <form action={deleteAction}>
              <input type="hidden" name="id" value={id} />
              <Button type="submit" variant="danger" className="w-full">
                <Trash2 className="size-4" />
                Delete permanently
              </Button>
            </form>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
