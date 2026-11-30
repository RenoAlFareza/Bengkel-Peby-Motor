"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check, Filter, RotateCcw } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BranchBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatDateTimeId, formatRupiah, formatShortIdr } from "@/lib/format";

interface DashboardPayload {
  selectedBranchId: string;
  branches: Array<{ id: string; code: string; name: string }>;
  kpis: {
    totalRevenue: number;
    partRevenue: number;
    serviceRevenue: number;
    posCount: number;
    activeServiceCount: number;
    doneServiceCount: number;
    lowStockCount: number;
  };
  branchCards: Array<{
    id: string;
    code: string;
    name: string;
    revenue: number;
    monthlyTarget: number;
    targetPct: number;
    posCount: number;
    activeServices: number;
    lowStockCount: number;
    isSelected: boolean;
  }>;
  weeklyTrend: Array<{
    week: string;
    sparePart: number;
    jasaServis: number;
  }>;
  auditLogs: Array<{
    id: string;
    branchCode: string;
    time: string;
    message: string;
  }>;
}

export default function OwnerDashboardPage() {
  const [branchId, setBranchId] = useState("all");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const loadData = async (targetBranch = branchId) => {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch(
        `/api/owner/dashboard?branchId=${encodeURIComponent(targetBranch)}`
      );
      if (!res.ok) throw new Error("Gagal memuat data dashboard");
      const json = await res.json();
      setData(json);
    } catch {
      setErr("Gagal memuat dashboard operasional. Periksa koneksi database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(branchId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branchId]);

  if (err) {
    return (
      <div className="bg-white rounded-lg border border-[#B42318] p-10 text-center space-y-4 max-w-lg mx-auto">
        <AlertTriangle className="w-10 h-10 text-[#B42318] mx-auto" aria-hidden="true" />
        <h2 className="font-heading text-lg font-bold">{err}</h2>
        <Button variant="gold" onClick={() => loadData(branchId)}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" /> Muat Ulang Dashboard
        </Button>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-lg bg-white border border-[#D8DCE3] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-lg bg-white border border-[#D8DCE3] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const partPct =
    data.kpis.totalRevenue > 0
      ? Math.round((data.kpis.partRevenue / data.kpis.totalRevenue) * 100)
      : 64;
  const srvPct = 100 - partPct;

  const selectedLabel =
    branchId === "all"
      ? "Tampilkan Semua (4 Cabang)"
      : data.branches.find((b) => b.id === branchId)?.name || "Cabang";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#111318]">
            Dashboard Operasional 4 Cabang
          </h1>
          <p className="text-sm text-[#525866] mt-0.5 prose-measure">
            Ringkasan real-time transaksi spare part, posisi stok, target omzet,
            dan antrean servis.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] sm:min-h-10 rounded-md bg-white border border-[#737A87] text-xs font-bold text-[#111318] hover:bg-[#FEF8E2] hover:border-[#7C5A00] transition-[background-color,border-color] duration-150 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5 text-[#7C5A00]" aria-hidden="true" />
            <span>Cabang: {selectedLabel} ▾</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-px bg-[#D8DCE3] border border-[#D8DCE3] rounded-lg overflow-hidden">
        <div className="bg-white p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#525866]">
              TOTAL OMZET TERCATAT
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-[#ECFDF5] border border-[#147236]/40 text-[#14532D] font-mono text-[10px] font-semibold">
              Live Sync
            </span>
          </div>
          <p className="font-mono text-2xl font-bold text-[#111318] tabular-nums">
            {formatRupiah(data.kpis.totalRevenue)}
          </p>
        </div>

        <div className="bg-white p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#525866]">
              TRANSAKSI SPARE PART
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-[#ECEEF2] text-[#111318] font-mono text-[10px] font-semibold">
              POS Aktif
            </span>
          </div>
          <p className="font-mono text-2xl font-bold text-[#111318] tabular-nums">
            {data.kpis.posCount} Nota
          </p>
        </div>

        <div className="bg-white p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#525866]">
              SERVIS MOTOR AKTIF
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-[#ECEEF2] text-[#111318] font-mono text-[10px] font-semibold tabular-nums">
              {data.kpis.doneServiceCount} Selesai
            </span>
          </div>
          <p className="font-mono text-2xl font-bold text-[#111318] tabular-nums">
            {data.kpis.activeServiceCount} Unit
          </p>
        </div>

        <div className="bg-white p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#525866]">
              ALERT STOK MENIPIS
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-[#FEF3C7] text-[#7C5A00] font-mono text-[10px] font-semibold tabular-nums">
              &lt; 5 Unit
            </span>
          </div>
          <p className="font-mono text-2xl font-bold text-[#7C5A00] tabular-nums">
            {data.kpis.lowStockCount} SKU
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#111318]">
          Performa &amp; Pencapaian Target Per Cabang
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-px bg-[#D8DCE3] border border-[#D8DCE3] rounded-lg overflow-hidden">
          {data.branchCards.map((bc) => (
            <div
              key={bc.id}
              className={`bg-white p-5 flex flex-col justify-between gap-3 transition-opacity duration-150 ${
                bc.isSelected ? "opacity-100" : "opacity-60"
              }`}
            >
              <button
                type="button"
                onClick={() => setBranchId(branchId === bc.id ? "all" : bc.id)}
                className="text-left space-y-2.5 cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C5A00]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#7C5A00] truncate">
                    {bc.name}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#14532D] shrink-0">
                    Buka
                  </span>
                </div>
                <p className="font-mono text-xl font-bold text-[#111318] tabular-nums">
                  {formatRupiah(bc.revenue)}
                </p>
                <p className="font-mono text-xs text-[#525866] tabular-nums">
                  {bc.activeServices} Servis · {bc.posCount} Nota POS
                </p>
                <div className="w-full h-1.5 rounded-sm bg-[#ECEEF2] overflow-hidden">
                  <div
                    className="h-full bg-[#E5C13B]"
                    style={{ width: `${Math.max(12, bc.targetPct)}%` }}
                  />
                </div>
              </button>

              <div className="flex items-center justify-between pt-2 border-t border-[#ECEEF2] gap-2">
                <Link
                  href="/owner/laporan/stok"
                  className={`px-2 py-0.5 rounded-sm font-mono text-[11px] font-bold tabular-nums underline-offset-2 hover:underline ${
                    bc.lowStockCount > 0
                      ? "bg-[#FEF3C7] text-[#7C5A00]"
                      : "bg-[#ECFDF5] text-[#14532D]"
                  }`}
                >
                  {bc.lowStockCount > 0
                    ? `${bc.lowStockCount} SKU Menipis`
                    : "Stok Aman"}
                </Link>
                <span className="font-mono text-xs font-semibold text-[#525866] tabular-nums">
                  Target {formatShortIdr(bc.monthlyTarget)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 min-w-0 rounded-lg bg-white border border-[#D8DCE3] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#111318]">
                Tren Pendapatan Mingguan
              </h3>
              <p className="text-xs text-[#525866]">
                Data gabungan penjualan spare part &amp; jasa servis (Juta Rp)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-[#111318]">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#E5C13B]" /> Spare Part
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#111318]" /> Jasa Servis
              </span>
            </div>
          </div>

          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeklyTrend}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#D8DCE3"
                  vertical={false}
                />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#525866" }} />
                <YAxis
                  tick={{ fontSize: 12, fill: "#525866" }}
                  tickFormatter={(v) => `${v}jt`}
                />
                <Tooltip
                  formatter={(val) => [`Rp ${val} jt`, ""]}
                  contentStyle={{
                    backgroundColor: "#101012",
                    color: "#F4F4F5",
                    borderRadius: "6px",
                    border: "1px solid #272A33",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="sparePart"
                  name="Spare Part"
                  fill="#E5C13B"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="jasaServis"
                  name="Jasa Servis"
                  fill="#111318"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0 space-y-5">
          <div className="rounded-lg bg-white border border-[#D8DCE3] p-5 space-y-3">
            <h3 className="font-heading text-base font-bold text-[#111318]">
              Proporsi Pendapatan
            </h3>
            <div className="w-full h-3 rounded-sm bg-[#111318] overflow-hidden flex">
              <div
                className="h-full bg-[#E5C13B]"
                style={{ width: `${partPct}%` }}
              />
            </div>
            <p className="font-mono text-xs text-[#525866] tabular-nums">
              Spare Part: <strong className="text-[#111318]">{partPct}%</strong> (
              {formatRupiah(data.kpis.partRevenue)}) · Jasa:{" "}
              <strong className="text-[#111318]">{srvPct}%</strong> (
              {formatRupiah(data.kpis.serviceRevenue)})
            </p>
          </div>

          <div className="rounded-lg bg-white border border-[#D8DCE3] p-5 space-y-3">
            <h3 className="font-heading text-base font-bold text-[#111318]">
              Aktivitas &amp; Log Audit Lintas Cabang
            </h3>
            <div className="divide-y divide-[#ECEEF2]">
              {data.auditLogs.map((log) => (
                <div key={log.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5 text-xs">
                  <BranchBadge code={log.branchCode} />
                  <div className="min-w-0">
                    <p className="text-[#111318] font-medium">{log.message}</p>
                    <p className="font-mono text-[11px] text-[#525866] tabular-nums mt-0.5">
                      {formatDateTimeId(log.time)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        eyebrow="FILTER CABANG DASHBOARD"
        title="Pilih Cakupan Data Cabang"
      >
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              setBranchId("all");
              setFilterOpen(false);
            }}
            className={`w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 rounded-md text-sm font-semibold cursor-pointer ${
              branchId === "all"
                ? "bg-[#FEF8E2] text-[#7C5A00] border border-[#D9B126]"
                : "bg-[#F4F5F6] text-[#111318] border border-transparent hover:border-[#737A87]"
            }`}
          >
            <span>Tampilkan Semua (4 Cabang)</span>
            {branchId === "all" && <Check className="w-4 h-4" aria-hidden="true" />}
          </button>

          {data.branches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setBranchId(b.id);
                setFilterOpen(false);
              }}
              className={`w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 rounded-md text-sm font-semibold cursor-pointer ${
                branchId === b.id
                  ? "bg-[#FEF8E2] text-[#7C5A00] border border-[#D9B126]"
                  : "bg-[#F4F5F6] text-[#111318] border border-transparent hover:border-[#737A87]"
              }`}
            >
              <span>{b.name}</span>
              {branchId === b.id && <Check className="w-4 h-4" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
