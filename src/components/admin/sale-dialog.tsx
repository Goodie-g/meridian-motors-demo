"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Plus, ReceiptText } from "lucide-react";
import { toast } from "sonner";

import { recordSaleAction, type SaleActionState } from "@/app/actions/sales";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  PAYMENT_METHOD_LABELS,
  type SaleVehicleOption,
} from "@/lib/sales-report";
import type { PaymentMethod } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const initialState: SaleActionState = { status: "idle", message: "" };

const PAYMENT_METHODS = Object.keys(
  PAYMENT_METHOD_LABELS,
) as PaymentMethod[];

function Field({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor} className="mb-1.5 block">
        {label}
      </Label>
      {children}
      {hint && !error && (
        <p className="mt-1 text-[0.65rem] text-ink-muted">{hint}</p>
      )}
      {error && <p className="mt-1 text-[0.68rem] text-red-700">{error}</p>}
    </div>
  );
}

export function SaleDialog({
  vehicles,
  recordAction = recordSaleAction,
  preview = false,
}: {
  vehicles: SaleVehicleOption[];
  recordAction?: typeof recordSaleAction;
  preview?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    recordAction,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const handledState = useRef<SaleActionState | null>(null);

  const firstVehicle = vehicles[0];
  const [vehicleId, setVehicleId] = useState(firstVehicle?.id ?? "");
  const [salePrice, setSalePrice] = useState(
    firstVehicle ? String(firstVehicle.price) : "",
  );
  const [amountPaid, setAmountPaid] = useState(
    firstVehicle ? String(firstVehicle.price) : "",
  );
  const [soldAt, setSoldAt] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );

  const selected = vehicles.find((vehicle) => vehicle.id === vehicleId);
  const balance = Math.max(
    0,
    Number(salePrice || 0) - Number(amountPaid || 0),
  );
  const error = (field: string) => state.errors?.[field]?.[0];

  useEffect(() => {
    if (state.status !== "success" || handledState.current === state) return;
    handledState.current = state;
    toast.success(state.message);
    setOpen(false);
    formRef.current?.reset();
    if (!preview) router.refresh();
  }, [state, preview, router]);

  const changeOpen = (next: boolean) => {
    if (next) {
      const first = vehicles[0];
      setVehicleId(first?.id ?? "");
      setSalePrice(first ? String(first.price) : "");
      setAmountPaid(first ? String(first.price) : "");
      setSoldAt(new Date().toISOString().slice(0, 10));
    }
    setOpen(next);
  };

  const chooseVehicle = (id: string) => {
    setVehicleId(id);
    const option = vehicles.find((vehicle) => vehicle.id === id);
    if (option) {
      setSalePrice(String(option.price));
      setAmountPaid(String(option.price));
    }
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button size="sm" disabled={vehicles.length === 0}>
          <Plus className="size-4" />
          Record a sale
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Record a sale</DialogTitle>
          <DialogDescription>
            Add a completed vehicle sale to the ledger. The vehicle is marked
            as sold and the revenue is included in the reports.
          </DialogDescription>
        </DialogHeader>

        {vehicles.length === 0 ? (
          <div className="flex items-start gap-3 rounded-lg bg-sand/50 px-4 py-3 text-xs leading-relaxed text-ink-soft">
            <ReceiptText className="mt-0.5 size-4 shrink-0 text-ember" />
            Every vehicle in stock is already marked as sold. Edit a vehicle in
            the showroom to return it to available before recording another
            sale.
          </div>
        ) : (
          <form ref={formRef} action={formAction} className="space-y-4">
            {state.status === "error" && state.message && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {state.message}
              </div>
            )}

            <Field label="Vehicle" htmlFor="sale-vehicle" error={error("vehicleId")}>
              <select
                id="sale-vehicle"
                name="vehicleId"
                value={vehicleId}
                onChange={(event) => chooseVehicle(event.target.value)}
                required
                className="h-11 w-full rounded-lg border border-line bg-paper px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
              >
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.label} —{" "}
                    {formatCurrency(vehicle.price, vehicle.currency)}
                    {vehicle.availability === "reserved" ? " (reserved)" : ""}
                  </option>
                ))}
              </select>
              {selected && (
                <p className="mt-1 text-[0.65rem] text-ink-muted">
                  Listed at {formatCurrency(selected.price, selected.currency)}
                  {selected.availability === "reserved"
                    ? " · currently reserved for a customer"
                    : ""}
                </p>
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Agreed sale price"
                htmlFor="sale-price"
                error={error("salePrice")}
              >
                <Input
                  id="sale-price"
                  name="salePrice"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  required
                  value={salePrice}
                  onChange={(event) => setSalePrice(event.target.value)}
                />
              </Field>
              <Field
                label="Amount paid"
                htmlFor="sale-amount-paid"
                error={error("amountPaid")}
                hint={
                  balance > 0
                    ? `${formatCurrency(balance, selected?.currency ?? "TZS")} outstanding`
                    : "Paid in full"
                }
              >
                <Input
                  id="sale-amount-paid"
                  name="amountPaid"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  required
                  value={amountPaid}
                  onChange={(event) => setAmountPaid(event.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Customer name"
                htmlFor="sale-customer"
                error={error("customerName")}
              >
                <Input
                  id="sale-customer"
                  name="customerName"
                  autoComplete="name"
                  placeholder="e.g. Neema Kessy"
                  required
                />
              </Field>
              <Field
                label="Phone"
                htmlFor="sale-phone"
                error={error("customerPhone")}
              >
                <Input
                  id="sale-phone"
                  name="customerPhone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+255 700 000 000"
                  required
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Email (optional)"
                htmlFor="sale-email"
                error={error("customerEmail")}
              >
                <Input
                  id="sale-email"
                  name="customerEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                />
              </Field>
              <Field
                label="Sale date"
                htmlFor="sale-date"
                error={error("soldAt")}
              >
                <Input
                  id="sale-date"
                  name="soldAt"
                  type="date"
                  value={soldAt}
                  onChange={(event) => setSoldAt(event.target.value)}
                  required
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Payment method"
                htmlFor="sale-method"
                error={error("paymentMethod")}
              >
                <select
                  id="sale-method"
                  name="paymentMethod"
                  defaultValue="cash"
                  className="h-11 w-full rounded-lg border border-line bg-paper px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {PAYMENT_METHOD_LABELS[method]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field
              label="Notes (optional)"
              htmlFor="sale-notes"
              error={error("notes")}
            >
              <Textarea
                id="sale-notes"
                name="notes"
                rows={3}
                placeholder="Trade-in, collection date, finance partner…"
              />
            </Field>

            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending || vehicles.length === 0}>
                {pending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ReceiptText className="size-4" />
                )}
                Record sale
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
