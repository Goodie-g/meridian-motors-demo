import { Badge } from "@/components/ui/badge";
import type { EnquiryStatus } from "@/lib/types";

const map: Record<
  EnquiryStatus,
  { label: string; variant: "success" | "warning" | "ember" | "muted" }
> = {
  new: { label: "New", variant: "ember" },
  contacted: { label: "Contacted", variant: "success" },
  "follow-up": { label: "Follow-up", variant: "warning" },
  closed: { label: "Closed", variant: "muted" },
};

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  const entry = map[status];
  return <Badge variant={entry.variant}>{entry.label}</Badge>;
}
