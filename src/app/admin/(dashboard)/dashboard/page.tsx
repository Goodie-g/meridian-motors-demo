import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  CircleDollarSign,
  Inbox,
  Plus,
  Sparkles,
} from "lucide-react";

import { AdminPageHeader } from "@/components/admin/page-header";
import { EnquiryStatusBadge } from "@/components/admin/status-badges";
import { AvailabilityBadge } from "@/components/availability-badge";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { getDashboardData } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  cn,
  formatPriceShort,
  formatRelativeDate,
} from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (isSupabaseConfigured()) return null;
  const [admin, data] = await Promise.all([requireAdmin(), getDashboardData()]);

  const firstName = admin.name.split(" ")[0];
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const stats = [
    {
      label: "Vehicles in stock",
      value: data.totalVehicles,
      note: `${data.availableVehicles} available`,
      icon: CarFront,
      href: "/admin/vehicles",
    },
    {
      label: "Open enquiries",
      value: data.newEnquiries,
      note: `${data.totalEnquiries} total received`,
      icon: Inbox,
      href: "/admin/enquiries?status=new",
    },
    {
      label: "Reserved",
      value: data.reservedVehicles,
      note: `${data.soldVehicles} sold to date`,
      icon: CircleDollarSign,
      href: "/admin/vehicles?availability=reserved",
    },
    {
      label: "Unpublished drafts",
      value: data.draftVehicles,
      note: data.draftVehicles ? "Ready when you are" : "Everything is live",
      icon: Sparkles,
      href: "/admin/vehicles?status=draft",
    },
  ];

  const maxBody = Math.max(...data.inventoryByBodyType.map((item) => item.count), 1);

  return (
    <>
      <AdminPageHeader
        eyebrow={new Intl.DateTimeFormat("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
        }).format(new Date())}
        title={`${greeting}, ${firstName}.`}
        description="Here is how the showroom is doing today."
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/enquiries">
                View enquiries
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/admin/vehicles/new">
                <Plus className="size-4" />
                New vehicle
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group admin-panel p-5 transition-colors hover:border-ink/30"
            >
              <div className="flex items-start justify-between">
                <span className="flex size-9 items-center justify-center rounded-lg bg-sand/70 text-ink">
                  <Icon className="size-4" />
                </span>
                <ArrowUpRight className="size-4 text-ink-muted/40 transition-colors group-hover:text-ember" />
              </div>
              <p className="mt-5 text-[2rem] font-medium leading-none tracking-tight text-ink">
                {stat.value}
              </p>
              <p className="mt-2 text-xs font-medium text-ink">{stat.label}</p>
              <p className="mt-0.5 text-[0.68rem] text-ink-muted">{stat.note}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="admin-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Latest enquiries
              </h2>
              <p className="text-[0.68rem] text-ink-muted">
                The most recent messages from the website
              </p>
            </div>
            <Link
              href="/admin/enquiries"
              className="text-[0.64rem] font-semibold uppercase tracking-[0.1em] text-ember hover:underline"
            >
              View all
            </Link>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink-muted">
              No enquiries yet.
            </p>
          ) : (
            <div className="divide-y divide-line">
              {data.recentEnquiries.map((enquiry) => (
                <Link
                  key={enquiry.id}
                  href="/admin/enquiries"
                  className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-sand/30"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-[0.62rem] font-semibold text-paper">
                    {enquiry.customerName
                      .split(" ")
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-ink">
                      {enquiry.customerName}
                    </p>
                    <p className="truncate text-[0.68rem] text-ink-muted">
                      {enquiry.vehicle
                        ? `${enquiry.vehicle.year} ${enquiry.vehicle.make} ${enquiry.vehicle.model}`
                        : "General enquiry"}
                    </p>
                  </div>
                  <EnquiryStatusBadge status={enquiry.status} />
                  <span className="hidden w-20 text-right text-[0.66rem] text-ink-muted sm:block">
                    {formatRelativeDate(enquiry.createdAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Inventory mix</h2>
            <Link
              href="/admin/vehicles"
              className="text-[0.64rem] font-semibold uppercase tracking-[0.1em] text-ember hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="mt-5 space-y-3.5">
            {data.inventoryByBodyType.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-[0.7rem]">
                  <span className="text-ink-soft">{item.label}</span>
                  <span className="font-medium text-ink">{item.count}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand">
                  <div
                    className="h-full rounded-full bg-ink"
                    style={{ width: `${(item.count / maxBody) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-line pt-4">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Availability
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {data.inventoryByAvailability.map((item) => (
                <div
                  key={item.key}
                  className={cn(
                    "rounded-lg px-2.5 py-2.5 text-center",
                    item.key === "available" && "bg-success/10",
                    item.key === "reserved" && "bg-amber-500/10",
                    item.key === "sold" && "bg-ink/5",
                  )}
                >
                  <p className="text-lg font-medium leading-none text-ink">
                    {item.count}
                  </p>
                  <p className="mt-1 text-[0.58rem] uppercase tracking-[0.1em] text-ink-muted">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="admin-panel mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              Recently added vehicles
            </h2>
            <p className="text-[0.68rem] text-ink-muted">
              The last five records in the collection
            </p>
          </div>
          <Link
            href="/admin/vehicles/new"
            className="inline-flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.1em] text-ember hover:underline"
          >
            <Plus className="size-3.5" />
            Add vehicle
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-sand/25 text-[0.6rem] uppercase tracking-[0.12em] text-ink-muted">
                <th className="px-5 py-2.5 font-semibold">Vehicle</th>
                <th className="px-4 py-2.5 font-semibold">Stock</th>
                <th className="px-4 py-2.5 font-semibold">Price</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Added</th>
                <th className="px-5 py-2.5 text-right font-semibold">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.recentVehicles.map((vehicle) => (
                <tr key={vehicle.id} className="hover:bg-sand/20">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-sand">
                        {vehicle.images[0] && (
                          <Image
                            src={vehicle.images[0].url}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-ink">
                          {vehicle.make} {vehicle.model}
                        </p>
                        <p className="text-[0.65rem] text-ink-muted">
                          {vehicle.year} · {vehicle.bodyType}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {vehicle.stockReference}
                  </td>
                  <td className="px-4 py-3 font-medium text-ink">
                    {formatPriceShort(vehicle.price, vehicle.currency)}
                  </td>
                  <td className="px-4 py-3">
                    {vehicle.status === "draft" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/6 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                        <span className="size-1.5 rounded-full bg-current" />
                        Draft
                      </span>
                    ) : (
                      <AvailabilityBadge availability={vehicle.availability} />
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {formatRelativeDate(vehicle.createdAt)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/vehicles/${vehicle.id}/edit`}
                      className="font-semibold text-ember hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
