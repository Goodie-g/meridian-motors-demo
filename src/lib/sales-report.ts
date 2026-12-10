import type {
  Availability,
  PaymentMethod,
  Sale,
  Vehicle,
} from "@/lib/types";

export type SalePaymentStatus = "paid" | "partial" | "unpaid";

export interface SaleVehicleOption {
  id: string;
  label: string;
  price: number;
  currency: string;
  availability: Availability;
}

/** Vehicles that can still be sold: anything not already marked sold. */
export function buildSaleVehicleOptions(
  vehicles: Vehicle[],
): SaleVehicleOption[] {
  return vehicles
    .filter((vehicle) => vehicle.availability !== "sold")
    .map((vehicle) => ({
      id: vehicle.id,
      label: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      price: vehicle.price,
      currency: vehicle.currency,
      availability: vehicle.availability,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export type SalesPeriod = "month" | "quarter" | "year" | "all";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  "bank-transfer": "Bank transfer",
  "mobile-money": "Mobile money",
  financing: "Financing",
};

export const SALES_PERIOD_LABELS: Record<SalesPeriod, string> = {
  month: "This month",
  quarter: "Last 3 months",
  year: "This year",
  all: "All time",
};

export function saleBalance(sale: Sale) {
  return Math.max(0, sale.salePrice - sale.amountPaid);
}

export function salePaymentStatus(sale: Sale): SalePaymentStatus {
  if (sale.amountPaid >= sale.salePrice) return "paid";
  if (sale.amountPaid > 0) return "partial";
  return "unpaid";
}

export interface SalesSummary {
  salesValue: number;
  collected: number;
  outstanding: number;
  count: number;
  average: number;
  openBalances: number;
}

export function summarizeSales(sales: Sale[]): SalesSummary {
  let salesValue = 0;
  let collected = 0;
  let outstanding = 0;
  let openBalances = 0;

  for (const sale of sales) {
    salesValue += sale.salePrice;
    collected += Math.min(sale.amountPaid, sale.salePrice);
    const balance = saleBalance(sale);
    outstanding += balance;
    if (balance > 0) openBalances += 1;
  }

  return {
    salesValue,
    collected,
    outstanding,
    count: sales.length,
    average: sales.length ? Math.round(salesValue / sales.length) : 0,
    openBalances,
  };
}

export interface MonthlySalesPoint {
  key: string;
  label: string;
  value: number;
  count: number;
}

/**
 * Trailing revenue trend. Months are bucketed in UTC so a sale recorded late
 * in the evening in Dar es Salaam still lands in the month the ledger shows.
 */
export function buildMonthlySales(
  sales: Sale[],
  months = 6,
  now = new Date(),
): MonthlySalesPoint[] {
  const points: MonthlySalesPoint[] = [];

  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1),
    );
    const key = `${date.getUTCFullYear()}-${String(
      date.getUTCMonth() + 1,
    ).padStart(2, "0")}`;
    points.push({
      key,
      label: new Intl.DateTimeFormat("en-GB", {
        month: "short",
        timeZone: "UTC",
      }).format(date),
      value: 0,
      count: 0,
    });
  }

  const index = new Map(points.map((point) => [point.key, point]));

  for (const sale of sales) {
    const date = new Date(sale.soldAt);
    if (Number.isNaN(date.getTime())) continue;
    const key = `${date.getUTCFullYear()}-${String(
      date.getUTCMonth() + 1,
    ).padStart(2, "0")}`;
    const point = index.get(key);
    if (!point) continue;
    point.value += sale.salePrice;
    point.count += 1;
  }

  return points;
}

export interface SalesBreakdown {
  key: string;
  label: string;
  value: number;
  count: number;
}

export function groupSalesByPayment(sales: Sale[]): SalesBreakdown[] {
  return (Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[])
    .map((method) => {
      const matching = sales.filter((sale) => sale.paymentMethod === method);
      return {
        key: method,
        label: PAYMENT_METHOD_LABELS[method],
        value: matching.reduce((total, sale) => total + sale.salePrice, 0),
        count: matching.length,
      };
    })
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.value - a.value);
}

export function groupSalesByMake(
  sales: Sale[],
  limit = 5,
): SalesBreakdown[] {
  const makes = new Map<string, { value: number; count: number }>();

  for (const sale of sales) {
    const make = sale.vehicle?.make ?? "Other";
    const current = makes.get(make) ?? { value: 0, count: 0 };
    current.value += sale.salePrice;
    current.count += 1;
    makes.set(make, current);
  }

  return [...makes.entries()]
    .map(([make, totals]) => ({
      key: make,
      label: make,
      value: totals.value,
      count: totals.count,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function filterSalesByPeriod(
  sales: Sale[],
  period: SalesPeriod,
  now = new Date(),
): Sale[] {
  if (period === "all") return sales;

  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );
  if (period === "quarter") start.setUTCMonth(start.getUTCMonth() - 2);
  if (period === "year") start.setUTCMonth(0);

  return sales.filter((sale) => {
    const sold = new Date(sale.soldAt);
    return !Number.isNaN(sold.getTime()) && sold >= start;
  });
}
