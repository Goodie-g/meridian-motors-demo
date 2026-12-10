"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CarFront,
  Inbox,
  Mail,
  MessageCircle,
  Phone,
  Search,
} from "lucide-react";

import {
  DeleteEnquiryButton,
  EnquiryStatusSelect,
} from "@/components/admin/enquiry-controls";
import { AdminPageHeader } from "@/components/admin/page-header";
import { useSandbox } from "@/lib/sandbox/context";
import { selectEnquiries } from "@/lib/sandbox/selectors";
import type { EnquiryStatus } from "@/lib/types";
import { cn, formatDate, getInitials } from "@/lib/utils";

const statuses = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "follow-up", label: "Follow-up" },
  { value: "closed", label: "Closed" },
] as const;

export function EnquiriesSection() {
  const {
    data,
    enquiryStats,
    setEnquiryStatus,
    removeEnquiry,
  } = useSandbox();

  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const result = selectEnquiries(data.enquiries, { status, q, page });

  const counts: Record<string, number> = {
    "": enquiryStats.total,
    new: enquiryStats.new,
    contacted: enquiryStats.contacted,
    "follow-up": enquiryStats["follow-up"],
    closed: enquiryStats.closed,
  };

  const handleStatusChange = async (formData: FormData) => {
    const id = String(formData.get("id") ?? "");
    const next = formData.get("status") as EnquiryStatus;
    if (!id) return;
    setEnquiryStatus(id, next);
  };

  const handleDelete = async (formData: FormData) => {
    const id = String(formData.get("id") ?? "");
    if (id) removeEnquiry(id);
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Customer contact"
        title="Enquiries"
        description="Every message from the website, in this browser's copy. Update the status as you work through them."
      />

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {statuses.map((entry) => (
          <button
            key={entry.value}
            type="button"
            onClick={() => {
              setStatus(entry.value);
              setPage(1);
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.68rem] font-medium transition-colors",
              status === entry.value
                ? "border-ink bg-ink text-paper"
                : "border-line bg-paper text-ink-soft hover:border-ink/30 hover:text-ink",
            )}
          >
            {entry.label}
            <span
              className={cn(
                "text-[0.6rem]",
                status === entry.value ? "text-paper/55" : "text-ink-muted",
              )}
            >
              {counts[entry.value]}
            </span>
          </button>
        ))}
      </div>

      <div className="admin-panel overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-line p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={q}
              onChange={(event) => {
                setQ(event.target.value);
                setPage(1);
              }}
              placeholder="Search name, phone, email, vehicle…"
              aria-label="Search enquiries"
              className="h-10 w-full rounded-lg border border-line bg-paper pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
            />
          </div>
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setPage(1);
              }}
              className="text-left text-[0.66rem] font-medium text-ember hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {result.enquiries.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-sand">
              <Inbox className="size-5 text-ink-muted" />
            </span>
            <p className="mt-4 text-sm font-medium text-ink">
              No enquiries here.
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
              When a customer sends an enquiry from the public website it is
              stored in Supabase, not this browser preview.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {result.enquiries.map((enquiry) => (
              <article key={enquiry.id} className="p-4 md:p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-[0.65rem] font-semibold text-paper">
                    {getInitials(enquiry.customerName)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="text-sm font-semibold text-ink">
                        {enquiry.customerName}
                      </h2>
                      <span className="text-[0.65rem] text-ink-muted">
                        {formatDate(enquiry.createdAt, true)}
                      </span>
                    </div>

                    <p className="mt-2 max-w-3xl whitespace-pre-line rounded-lg bg-sand/30 px-3.5 py-2.5 text-[0.8rem] leading-relaxed text-ink-soft">
                      {enquiry.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.68rem]">
                      <a
                        href={`tel:${enquiry.phone.replace(/\s/g, "")}`}
                        className="inline-flex items-center gap-1.5 text-ink-soft hover:text-ink"
                      >
                        <Phone className="size-3 text-ember" />
                        {enquiry.phone}
                      </a>
                      {enquiry.email && (
                        <a
                          href={`mailto:${enquiry.email}?subject=${encodeURIComponent("Your enquiry with Meridian Motors")}`}
                          className="inline-flex items-center gap-1.5 text-ink-soft hover:text-ink"
                        >
                          <Mail className="size-3 text-ember" />
                          {enquiry.email}
                        </a>
                      )}
                      {enquiry.vehicle && (
                        <Link
                          href={`/inventory/${enquiry.vehicle.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 text-ink-soft hover:text-ink"
                        >
                          <CarFront className="size-3 text-ember" />
                          {enquiry.vehicle.year} {enquiry.vehicle.make}{" "}
                          {enquiry.vehicle.model}
                          <span className="text-ink-muted">
                            ({enquiry.vehicle.stockReference})
                          </span>
                        </Link>
                      )}
                      <a
                        href={`https://wa.me/${enquiry.phone.replace(/[^\d]/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#128C4A] hover:underline"
                      >
                        <MessageCircle className="size-3" />
                        WhatsApp
                      </a>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 md:flex-col md:items-end">
                    <EnquiryStatusSelect
                      id={enquiry.id}
                      status={enquiry.status}
                      onChange={handleStatusChange}
                    />
                    <DeleteEnquiryButton
                      id={enquiry.id}
                      name={enquiry.customerName}
                      onDelete={handleDelete}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-3 text-[0.68rem] text-ink-muted sm:flex-row">
          <p>
            Showing {result.enquiries.length} of {result.total} enquiries
          </p>
          {result.totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(Math.max(1, result.page - 1))}
                disabled={result.page === 1}
                aria-label="Previous page"
                className={cn(
                  "flex size-8 items-center justify-center rounded-md border border-line",
                  result.page === 1
                    ? "pointer-events-none opacity-40"
                    : "hover:border-ink",
                )}
              >
                <ArrowLeft className="size-3.5" />
              </button>
              <span className="px-2">
                Page {result.page} of {result.totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage(Math.min(result.totalPages, result.page + 1))
                }
                disabled={result.page === result.totalPages}
                aria-label="Next page"
                className={cn(
                  "flex size-8 items-center justify-center rounded-md border border-line",
                  result.page === result.totalPages
                    ? "pointer-events-none opacity-40"
                    : "hover:border-ink",
                )}
              >
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
