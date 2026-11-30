import React from "react";
import type { ServiceStatus } from "@prisma/client";

export function StatusBadge({
  status,
  dark = false,
}: {
  status: ServiceStatus | string;
  dark?: boolean;
}) {
  const map: Record<string, { label: string; light: string; darkCls: string }> = {
    ANTREAN: {
      label: "1. Antrean",
      light: "bg-[#FEF3C7] text-[#7C5A00] border border-[#E5C13B]/60",
      darkCls: "bg-[#1E2026] text-[#E5C13B] border border-[#E5C13B]/50",
    },
    INSPEKSI: {
      label: "2. Inspeksi",
      light: "bg-[#FEF3C7] text-[#7C5A00] border border-[#E5C13B]/60",
      darkCls: "bg-[#1E2026] text-[#E5C13B] border border-[#E5C13B]/50",
    },
    DIKERJAKAN: {
      label: "3. Sedang Dikerjakan",
      light: "bg-[#111318] text-[#F4F4F5] border border-[#111318]",
      darkCls: "bg-[#E5C13B] text-[#101012] border border-[#E5C13B]",
    },
    QC: {
      label: "4. Quality Check",
      light: "bg-[#ECEEF2] text-[#111318] border border-[#737A87]",
      darkCls: "bg-[#1E2026] text-[#F4F4F5] border border-[#646A76]",
    },
    SIAP_DIAMBIL: {
      label: "5. Siap Diambil",
      light: "bg-[#ECFDF5] text-[#14532D] border border-[#147236]/40",
      darkCls: "bg-[#147236] text-white border border-[#147236]",
    },
    AMAN: {
      label: "Stok Aman",
      light: "bg-[#ECFDF5] text-[#14532D] border border-[#147236]/40",
      darkCls: "bg-[#147236] text-white border border-[#147236]",
    },
    MENIPIS: {
      label: "Stok Menipis (<5)",
      light: "bg-[#FEF3C7] text-[#7C5A00] border border-[#E5C13B]/60",
      darkCls: "bg-[#FEF3C7] text-[#7C5A00]",
    },
    HABIS: {
      label: "Stok Habis",
      light: "bg-[#FEF2F2] text-[#912018] border border-[#B42318]/40",
      darkCls: "bg-[#B42318] text-white",
    },
  };

  const cfg = map[status] ?? {
    label: status,
    light: "bg-[#ECEEF2] text-[#111318] border border-[#D8DCE3]",
    darkCls: "bg-[#1E2026] text-[#F4F4F5] border border-[#646A76]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap ${
        dark ? cfg.darkCls : cfg.light
      }`}
    >
      {cfg.label}
    </span>
  );
}

export function BranchBadge({
  code,
  label,
}: {
  code: string;
  label?: string;
}) {
  const c = code.toUpperCase();
  const styles: Record<string, { cls: string; defaultLabel: string }> = {
    DPK: {
      cls: "bg-[#FEF8E2] text-[#7C5A00] border border-[#D9B126]",
      defaultLabel: "Depok 1",
    },
    JKT: {
      cls: "bg-[#ECEEF2] text-[#111318] border border-[#737A87]",
      defaultLabel: "Jakarta 2",
    },
    PML: {
      cls: "bg-white text-[#111318] border border-[#737A87]",
      defaultLabel: "Pamulang 3",
    },
    BKS: {
      cls: "bg-[#ECFDF5] text-[#14532D] border border-[#147236]/45",
      defaultLabel: "Bekasi 4",
    },
  };
  const cfg = styles[c] ?? {
    cls: "bg-[#ECEEF2] text-[#111318] border border-[#D8DCE3]",
    defaultLabel: label || code,
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-sm font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap ${cfg.cls}`}
    >
      {label || cfg.defaultLabel}
    </span>
  );
}
