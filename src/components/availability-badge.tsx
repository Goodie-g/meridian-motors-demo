import { Badge } from "@/components/ui/badge";
import type { Availability, VehicleStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AvailabilityBadge({
  availability,
  className,
}: {
  availability: Availability;
  className?: string;
}) {
  if (availability === "available") {
    return (
      <Badge variant="available" className={className}>
        Available
      </Badge>
    );
  }
  if (availability === "reserved") {
    return (
      <Badge variant="reserved" className={className}>
        Reserved
      </Badge>
    );
  }
  return (
    <Badge variant="sold" className={className}>
      Sold
    </Badge>
  );
}

export function VehicleStatusBadge({
  status,
  availability,
  className,
}: {
  status: VehicleStatus;
  availability: Availability;
  className?: string;
}) {
  if (status === "draft") {
    return (
      <Badge variant="muted" className={cn("gap-1", className)}>
        <span className="size-1.5 rounded-full bg-current" />
        Draft
      </Badge>
    );
  }
  return <AvailabilityBadge availability={availability} className={className} />;
}
