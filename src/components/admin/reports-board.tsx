"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Banknote,
  CarFront,
  FileDown,
  HandCoins,
  Loader2,
  ReceiptText,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import {
  deleteSaleAction,
  type SaleActionState,
} from "@/app/actions/sales";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SaleDialog } from "@/components/admin/sale-dialog";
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
  buildMonthlySales,
  filterSalesByPeriod,
  groupSalesByMake,
  groupSalesByPayment,
  PAYMENT_METHOD_LABELS,
  SALES_PERIOD_LABELS,
  saleBalance,
  salePaymentStatus,
  summarizeSales,
  type SalePaymentStatus,
  type SaleVehicleOption,
  type SalesPeriod,
} from "@/lib/sales-report";
import type { Sale } from "@/lib/types";
import {
  cn,
  formatCurrency,
  formatPriceShort,
  getInitials,
} from "@/lib/utils";

const saleDateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const PERIODS: SalesPeriod[] = ["month", "quarter", "year", "all"];

const PAYMENT_STATUS: Record<
  SalePaymentStatus,
  { label: string; className: string }
> = {
  paid: { label: "Paid", className: "bg-success/10 text-success" },
  partial: { label: "Part paid", className: "bg-amber-500/10 text-amber-700" },
  unpaid: { label: "Unpaid", className: "bg-red-50 text-red-700" },
};

function csvCell(value: string | number) {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
  title,
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof Banknote;
  title?: string;
}) {
  return (
    <div className="admin-panel p-5" title={title}>
      <div className="flex items-start justify-between">
        <span className="flex size-9 items-center justify-center rounded-lg bg-sand/70 text-ink">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-5 text-[2rem] font-medium leading-none tracking-tight text-ink">
        {value}
      </p>
      <p className="mt-2 text-xs font-medium text-ink">{label}</p>
      <p className="mt-0.5 text-[0.68rem] text-ink-muted">{note}</p>
    </div>
  );
}

function DeleteSaleButton({
  sale,
  deleteAction,
  preview,
}: {
  sale: Sale;
  deleteAction: (data: FormData) => Promise<void>;
  preview: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const summary = sale.vehicle
    ? `${sale.vehicle.year} ${sale.vehicle.make} ${sale.vehicle.model}`
    : "this sale";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Delete sale to ${sale.customerName}`}
        className="flex size-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700"
      >
        <Trash2 className="size-3.5" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this sale?</DialogTitle>
            <DialogDescription>
              The {formatCurrency(sale.salePrice, sale.currency)} sale of{" "}
              {summary} will be removed from the ledger. If the vehicle is
              still marked as sold it returns to available stock. This cannot
              be undone.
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
                  data.set("id", sale.id);
                  try {
                    await deleteAction(data);
                    toast.success("Sale deleted. The ledger is up to date.");
                    setOpen(false);
                    if (!preview) router.refresh();
                  } catch {
                    toast.error("The sale could not be deleted.");
                  }
                })
              }
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              Delete sale
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ReportsBoard({
  sales,
  vehicles,
  recordAction,
  deleteAction = deleteSaleAction,
  preview = false,
}: {
  sales: Sale[];
  vehicles: SaleVehicleOption[];
  recordAction?: (
    previous: SaleActionState,
    formData: FormData,
  ) => Promise<SaleActionState>;
  deleteAction?: (data: FormData) => Promise<void>;
  preview?: boolean;
}) {
  const [period, setPeriod] = useState<SalesPeriod>("all");

  const filtered = useMemo(
    () => filterSalesByPeriod(sales, period),
    [sales, period],
  );
  const latestSale = useMemo(() => {
    let latest = 0;
    for (const sale of sales) {
      const time = Date.parse(sale.soldAt);
      if (!Number.isNaN(time) && time > latest) latest = time;
    }
    return latest ? new Date(latest) : new Date();
  }, [sales]);
  const summary = useMemo(() => summarizeSales(filtered), [filtered]);
  const monthly = useMemo(
    () => buildMonthlySales(sales, 6, latestSale),
    [sales, latestSale],
  );
  const byPayment = useMemo(() => groupSalesByPayment(filtered), [filtered]);
  const byMake = useMemo(() => groupSalesByMake(filtered, 5), [filtered]);
  const ledger = useMemo(
    () => [...filtered].sort((a, b) => b.soldAt.localeCompare(a.soldAt)),
    [filtered],
  );

  const currency =
    filtered[0]?.currency ?? sales[0]?.currency ?? "TZS";
  const trendLabel = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(latestSale);
  const maxMonth = Math.max(...monthly.map((point) => point.value), 1);
  const maxPayment = Math.max(...byPayment.map((entry) => entry.value), 1);
  const maxMake = Math.max(...byMake.map((entry) => entry.value), 1);

  const exportCsv = () => {
    if (ledger.length === 0) return;
    const header = [
      "Sale date",
      "Vehicle",
      "Stock reference",
      "Customer",
      "Phone",
      "Email",
      "Sale price",
      "Amount paid",
      "Balance",
      "Currency",
      "Payment method",
      "Notes",
    ];
    const rows = ledger.map((sale) => [
      sale.soldAt.slice(0, 10),
      sale.vehicle
        ? `${sale.vehicle.year} ${sale.vehicle.make} ${sale.vehicle.model}`
        : "Other / trade-in",
      sale.vehicle?.stockReference ?? "",
      sale.customerName,
      sale.customerPhone,
      sale.customerEmail ?? "",
      sale.salePrice,
      sale.amountPaid,
      saleBalance(sale),
      sale.currency,
      PAYMENT_METHOD_LABELS[sale.paymentMethod],
      sale.notes,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `meridian-sales-${period}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Sales ledger exported as CSV.");
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Sales & revenue"
        title="Reports"
        description={
          preview
            ? "Revenue, payments and balances from this browser's sales ledger. Recording a sale also marks the vehicle as sold in your preview — the public site and Supabase are unchanged."
            : "Track completed vehicle sales, cash collected and outstanding balances across the showroom."
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={exportCsv}
              disabled={ledger.length === 0}
            >
              <FileDown className="size-3.5" />
              Export CSV
            </Button>
            <SaleDialog
              vehicles={vehicles}
              recordAction={recordAction}
              preview={preview}
            />
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {PERIODS.map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => setPeriod(entry)}
            aria-pressed={period === entry}
            className={cn(
              "inline-flex items-center rounded-full border px-3.5 py-1.5 text-[0.68rem] font-medium transition-colors",
              period === entry
                ? "border-ink bg-ink text-paper"
                : "border-line bg-paper text-ink-soft hover:border-ink/30 hover:text-ink",
            )}
          >
            {SALES_PERIOD_LABELS[entry]}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Sales revenue"
          value={formatPriceShort(summary.salesValue, currency)}
          note={`${summary.count} ${summary.count === 1 ? "vehicle" : "vehicles"} sold`}
          icon={TrendingUp}
          title={formatCurrency(summary.salesValue, currency)}
        />
        <StatCard
          label="Cash collected"
          value={formatPriceShort(summary.collected, currency)}
          note="Payments received to date"
          icon={Banknote}
          title={formatCurrency(summary.collected, currency)}
        />
        <StatCard
          label="Outstanding"
          value={formatPriceShort(summary.outstanding, currency)}
          note={
            summary.openBalances
              ? `${summary.openBalances} ${summary.openBalances === 1 ? "balance" : "balances"} still open`
              : "All settled"
          }
          icon={HandCoins}
          title={formatCurrency(summary.outstanding, currency)}
        />
        <StatCard
          label="Average sale price"
          value={formatPriceShort(summary.average, currency)}
          note={
            summary.count
              ? `Across ${SALES_PERIOD_LABELS[period].toLowerCase()}`
              : "No sales in this period"
          }
          icon={Wallet}
          title={formatCurrency(summary.average, currency)}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <section className="admin-panel p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Revenue trend
              </h2>
              <p className="text-[0.68rem] text-ink-muted">
                Six months to {trendLabel}
              </p>
            </div>
            <p className="text-xs font-medium text-ink">
              {formatPriceShort(
                monthly.reduce((total, point) => total + point.value, 0),
                currency,
              )}
            </p>
          </div>

          <div className="mt-6 flex h-44 items-end gap-2 sm:gap-3">
            {monthly.map((point, index) => {
              const height = point.value
                ? Math.max(4, (point.value / maxMonth) * 100)
                : 0;
              const isCurrent = index === monthly.length - 1;
              return (
                <div
                  key={point.key}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                  title={`${point.label}: ${formatCurrency(point.value, currency)} from ${point.count} ${point.count === 1 ? "sale" : "sales"}`}
                >
                  <span className="text-[0.55rem] font-medium text-ink-muted">
                    {point.value ? formatPriceShort(point.value, currency) : ""}
                  </span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      role="img"
                      aria-label={`${point.label}: ${formatCurrency(point.value, currency)} from ${point.count} ${point.count === 1 ? "sale" : "sales"}`}
                      className={cn(
                        "w-full rounded-t-md transition-[height]",
                        isCurrent ? "bg-ember" : "bg-ink",
                        !point.value && "bg-sand",
                      )}
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span
                    className={cn(
                      "text-[0.6rem]",
                      isCurrent ? "font-semibold text-ink" : "text-ink-muted",
                    )}
                  >
                    {point.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="admin-panel p-5">
          <h2 className="text-sm font-semibold text-ink">Payment mix</h2>
          <p className="text-[0.68rem] text-ink-muted">
            Sales value by payment method
          </p>

          {byPayment.length === 0 ? (
            <p className="py-10 text-center text-xs text-ink-muted">
              No payments in this period.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {byPayment.map((entry) => (
                <div key={entry.key}>
                  <div className="flex items-baseline justify-between gap-2 text-[0.7rem]">
                    <span className="text-ink-soft">{entry.label}</span>
                    <span className="font-medium text-ink">
                      {formatPriceShort(entry.value, currency)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand">
                    <div
                      className="h-full rounded-full bg-ink"
                      style={{
                        width: `${(entry.value / maxPayment) * 100}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[0.6rem] text-ink-muted">
                    {entry.count} {entry.count === 1 ? "sale" : "sales"}
                  </p>
                </div>
              ))}
            </div>
          )}

          {byMake.length > 0 && (
            <div className="mt-6 border-t border-line pt-4">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Top marques
              </p>
              <div className="mt-3 space-y-2.5">
                {byMake.map((entry) => (
                  <div key={entry.key}>
                    <div className="flex items-baseline justify-between text-[0.7rem]">
                      <span className="text-ink-soft">{entry.label}</span>
                      <span className="text-ink-muted">
                        {entry.count} · {formatPriceShort(entry.value, currency)}
                      </span>
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-sand">
                      <div
                        className="h-full rounded-full bg-ember/80"
                        style={{ width: `${(entry.value / maxMake) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="admin-panel mt-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-ink">Sales ledger</h2>
            <p className="text-[0.68rem] text-ink-muted">
              {SALES_PERIOD_LABELS[period]} · newest first
            </p>
          </div>
          <p className="text-xs font-medium text-ink">
            {formatCurrency(summary.salesValue, currency)}
          </p>
        </div>

        {ledger.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-sand">
              <ReceiptText className="size-5 text-ink-muted" />
            </span>
            <p className="mt-4 text-sm font-medium text-ink">
              {sales.length === 0
                ? "No sales recorded yet."
                : "No sales in this period."}
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
              {sales.length === 0
                ? "Record your first sale to start tracking revenue, payments and outstanding balances."
                : "Choose another period above, or record a new sale to add to the ledger."}
            </p>
            {sales.length > 0 && (
              <button
                type="button"
                onClick={() => setPeriod("all")}
                className="mt-4 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-ember hover:underline"
              >
                Show all time
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[50rem] text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-sand/25 text-[0.6rem] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="px-5 py-2.5 font-semibold">Sold</th>
                    <th className="px-3.5 py-2.5 font-semibold">Vehicle</th>
                    <th className="px-3.5 py-2.5 font-semibold">Customer</th>
                    <th className="px-3.5 py-2.5 font-semibold">Payment</th>
                    <th className="px-3.5 py-2.5 text-right font-semibold">
                      Sale
                    </th>
                    <th className="px-5 py-2.5 text-right font-semibold">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ledger.map((sale) => {
                    const status = salePaymentStatus(sale);
                    const balance = saleBalance(sale);
                    return (
                      <tr key={sale.id} className="hover:bg-sand/20">
                        <td className="whitespace-nowrap px-5 py-3 text-ink-muted">
                          {saleDateFormat.format(new Date(sale.soldAt))}
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sand/80 text-ink-muted">
                              <CarFront className="size-3.5" />
                            </span>
                            <div className="min-w-0 max-w-[13rem]">
                              <p
                                className="truncate font-medium text-ink"
                                title={
                                  sale.vehicle
                                    ? `${sale.vehicle.year} ${sale.vehicle.make} ${sale.vehicle.model}`
                                    : "Other / trade-in"
                                }
                              >
                                {sale.vehicle
                                  ? `${sale.vehicle.year} ${sale.vehicle.make} ${sale.vehicle.model}`
                                  : "Other / trade-in"}
                              </p>
                              <p className="text-[0.62rem] text-ink-muted">
                                {sale.vehicle?.stockReference ?? "No stock ref"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="flex items-center gap-2">
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-[0.55rem] font-semibold text-paper">
                              {getInitials(sale.customerName)}
                            </span>
                            <div className="min-w-0 max-w-[10rem]">
                              <p className="truncate font-medium text-ink">
                                {sale.customerName}
                              </p>
                              <p className="truncate text-[0.62rem] text-ink-muted">
                                {sale.customerPhone}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3.5 py-3 text-ink-muted">
                          {PAYMENT_METHOD_LABELS[sale.paymentMethod]}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-right">
                          <p className="font-medium text-ink">
                            {formatCurrency(sale.salePrice, sale.currency)}
                          </p>
                          <span
                            className={cn(
                              "mt-1 inline-flex items-center rounded-full px-2.5 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.08em]",
                              PAYMENT_STATUS[status].className,
                            )}
                          >
                            {balance > 0
                              ? `${formatPriceShort(balance, sale.currency)} due`
                              : PAYMENT_STATUS[status].label}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <DeleteSaleButton
                            sale={sale}
                            deleteAction={deleteAction}
                            preview={preview}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col items-center justify-between gap-2 border-t border-line px-5 py-3 text-[0.68rem] text-ink-muted sm:flex-row">
              <p>
                Showing {ledger.length}{" "}
                {ledger.length === 1 ? "sale" : "sales"} ·{" "}
                {formatCurrency(summary.collected, currency)} collected ·{" "}
                {formatCurrency(summary.outstanding, currency)} outstanding
              </p>
              <p>
                Average {formatCurrency(summary.average, currency)} per sale
              </p>
            </div>
          </>
        )}
      </section>
    </>
  );
}
