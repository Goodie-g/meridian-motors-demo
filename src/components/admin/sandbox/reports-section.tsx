"use client";

import { ReportsBoard } from "@/components/admin/reports-board";
import { useSandbox } from "@/lib/sandbox/context";

export function ReportsSection() {
  const { data, saleVehicles, recordSale, removeSale } = useSandbox();

  return (
    <ReportsBoard
      sales={data.sales}
      vehicles={saleVehicles}
      recordAction={recordSale}
      deleteAction={removeSale}
      preview
    />
  );
}
