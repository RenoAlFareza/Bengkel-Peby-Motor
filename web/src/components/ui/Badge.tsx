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
      light: "bg-[#FEF3C7] text-[#92400E]",
      darkCls: "bg-[#FEF3C7]/15 text-[#FCD34D] border border-[#FCD34D]/30",
    },
    INSPEKSI: {
      label: "2. Inspeksi",
      light: "bg-[#FEF3C7] text-[#92400E]",
      darkCls: "bg-[#FEF3C7]/15 text-[#FCD34D] border border-[#FCD34D]/30",
    },
    DIKERJAKAN: {
      label: "3. Sedang Dikerjakan",
      light: "bg-[#EFF6FF] text-[#1D4ED8]",
      darkCls: "bg-white text-[#1D4ED8]",
    },
    QC: {
      label: "4. Quality Check",
      light: "bg-[#EFF6FF] text-[#1D4ED8]",
      darkCls: "bg-[#EFF6FF]/15 text-[#93C5FD]",
    },
    SIAP_DIAMBIL: {
      label: "5. Siap Diambil",
      light: "bg-[#ECFDF5] text-[#047857]",
      darkCls: "bg-[#ECFDF5] text-[#047857]",
    },
    AMAN: {
      label: "Stok Aman",
      light: "bg-[#ECFDF5] text-[#047857]",
      darkCls: "bg-[#ECFDF5] text-[#047857]",
    },
    MENIPIS: {
      label: "Stok Menipis (<5)",
      light: "bg-[#FEF3C7] text-[#92400E]",
      darkCls: "bg-[#FEF3C7] text-[#92400E]",
    },
    HABIS: {
      label: "Stok Habis",
      light: "bg-[#FEF2F2] text-[#B42318]",
      darkCls: "bg-[#FEF2F2] text-[#B42318]",
    },
  };

  const cfg = map[status] ?? {
    label: status,
    light: "bg-[#F3F4F6] text-[#374151]",
    darkCls: "bg-[#21242B] text-[#E5E7EB]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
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
    DPK: { cls: "bg-[#FEF3C7] text-[#92400E]", defaultLabel: "Depok 1" },
    JKT: { cls: "bg-[#EFF6FF] text-[#1D4ED8]", defaultLabel: "Jakarta 2" },
    PML: { cls: "bg-[#F5F3FF] text-[#6D28D9]", defaultLabel: "Pamulang 3" },
    BKS: { cls: "bg-[#ECFDF5] text-[#047857]", defaultLabel: "Bekasi 4" },
  };
  const cfg = styles[c] ?? {
    cls: "bg-[#F3F4F6] text-[#374151]",
    defaultLabel: label || code,
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${cfg.cls}`}
    >
      {label || cfg.defaultLabel}
    </span>
  );
}
