"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  Check,
  Filter,
  Package,
  Receipt,
  RotateCcw,
  Wrench,
} from "lucide-react";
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
      <div className="bg-white rounded-2xl border border-[#B42318] p-10 text-center space-y-4 max-w-lg mx-auto">
        <AlertTriangle className="w-10 h-10 text-[#B42318] mx-auto" />
        <h2 className="font-heading text-lg font-bold">{err}</h2>
        <Button variant="gold" onClick={() => loadData(branchId)}>
          <RotateCcw className="w-4 h-4" /> Muat Ulang Dashboard
        </Button>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-2xl bg-white animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white animate-pulse" />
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
      {/* Header + Filter Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#111318]">
            Dashboard Operasional 4 Cabang
          </h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            Ringkasan real-time transaksi spare part, posisi stok, target omzet,
            dan antrean servis.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-white border border-[#E5C13B] text-xs font-bold text-[#111318] hover:bg-[#FDF8E6] cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5 text-[#856100]" />
            <span>Cabang: {selectedLabel} ▾</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-lg bg-[#FDF8E6] text-[#856100] flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] text-xs font-bold">
              Live Sync
            </span>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              TOTAL OMZET TERCATAT
            </p>
            <p className="font-heading text-2xl font-bold text-[#111318] mt-1">
              {formatRupiah(data.kpis.totalRevenue)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] text-xs font-bold">
              POS Aktif
            </span>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              TRANSAKSI SPARE PART
            </p>
            <p className="font-heading text-2xl font-bold text-[#111318] mt-1">
              {data.kpis.posCount} Nota
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-lg bg-[#ECFDF5] text-[#047857] flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">
              {data.kpis.doneServiceCount} Selesai
            </span>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              SERVIS MOTOR AKTIF
            </p>
            <p className="font-heading text-2xl font-bold text-[#111318] mt-1">
              {data.kpis.activeServiceCount} Unit
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-lg bg-[#FEF3C7] text-[#92400E] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold">
              &lt; 5 Unit
            </span>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              ALERT STOK MENIPIS
            </p>
            <p className="font-heading text-2xl font-bold text-[#111318] mt-1">
              {data.kpis.lowStockCount} SKU
            </p>
          </div>
        </div>
      </div>

      {/* Performa 4 Cabang */}
      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#111318]">
          Performa &amp; Pencapaian Target Per Cabang
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {data.branchCards.map((bc) => (
            <div
              key={bc.id}
              onClick={() => setBranchId(branchId === bc.id ? "all" : bc.id)}
              className={`rounded-2xl bg-white border p-5 space-y-3 cursor-pointer transition-all ${
                bc.isSelected
                  ? "border-[#E5E7EB] hover:border-[#E5C13B]"
                  : "border-[#E5E7EB] opacity-55"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#856100] truncate">
                  {bc.name}
                </p>
                <span className="text-[11px] font-bold text-[#047857] shrink-0">
                  ● Buka
                </span>
              </div>
              <p className="font-heading text-xl font-bold text-[#111318]">
                {formatRupiah(bc.revenue)}
              </p>
              <p className="text-xs text-[#6B7280]">
                {bc.activeServices} Servis Aktif • {bc.posCount} Nota POS
              </p>
              <div className="w-full h-2 rounded-full bg-[#F3F4F6] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#E5C13B]"
                  style={{ width: `${Math.max(12, bc.targetPct)}%` }}
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <Link
                  href="/owner/laporan/stok"
                  onClick={(e) => e.stopPropagation()}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    bc.lowStockCount > 0
                      ? "bg-[#FEF3C7] text-[#92400E]"
                      : "bg-[#ECFDF5] text-[#047857]"
                  }`}
                >
                  {bc.lowStockCount > 0
                    ? `${bc.lowStockCount} SKU Menipis`
                    : "Stok Aman"}
                </Link>
                <span className="text-xs font-semibold text-[#4B5563]">
                  Target {formatShortIdr(bc.monthlyTarget)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart + Right Summary */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#111318]">
                Tren Pendapatan Mingguan
              </h3>
              <p className="text-xs text-[#6B7280]">
                Data gabungan penjualan spare part &amp; jasa servis (Juta Rp)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#E5C13B]" /> Spare Part
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#111318]" /> Jasa Servis
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#6B7280" }} />
                <YAxis
                  tick={{ fontSize: 12, fill: "#6B7280" }}
                  tickFormatter={(v) => `${v}jt`}
                />
                <Tooltip
                  formatter={(val) => [`Rp ${val} jt`, ""]}
                  contentStyle={{
                    backgroundColor: "#111318",
                    color: "#FFFFFF",
                    borderRadius: "8px",
                    border: "none",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="sparePart" name="Spare Part" fill="#E5C13B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="jasaServis" name="Jasa Servis" fill="#111318" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {/* Proporsi */}
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
            <h3 className="font-heading text-base font-bold text-[#111318]">
              Proporsi Pendapatan
            </h3>
            <div className="w-full h-3 rounded-full bg-[#111318] overflow-hidden flex">
              <div
                className="h-full bg-[#E5C13B]"
                style={{ width: `${partPct}%` }}
              />
            </div>
            <p className="text-xs text-[#4B5563]">
              Spare Part: <strong>{partPct}%</strong> ({formatRupiah(data.kpis.partRevenue)})
              {" • "}Jasa &amp; Servis: <strong>{srvPct}%</strong> (
              {formatRupiah(data.kpis.serviceRevenue)})
            </p>
          </div>

          {/* Audit Logs */}
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
            <h3 className="font-heading text-base font-bold text-[#111318]">
              Aktivitas &amp; Log Audit Lintas Cabang
            </h3>
            <div className="space-y-3">
              {data.auditLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-2.5 text-xs">
                  <BranchBadge code={log.branchCode} />
                  <div>
                    <p className="text-[#111318] font-medium">{log.message}</p>
                    <p className="text-[11px] text-[#9CA3AF]">
                      {formatDateTimeId(log.time)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Filter Cabang (UC #8 incl. Tampilkan Semua) */}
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
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold cursor-pointer ${
              branchId === "all"
                ? "bg-[#FDF8E6] text-[#856100] border border-[#E5C13B]"
                : "bg-[#F3F4F6] text-[#111318]"
            }`}
          >
            <span>Tampilkan Semua (4 Cabang)</span>
            {branchId === "all" && <Check className="w-4 h-4" />}
          </button>

          {data.branches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setBranchId(b.id);
                setFilterOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold cursor-pointer ${
                branchId === b.id
                  ? "bg-[#FDF8E6] text-[#856100] border border-[#E5C13B]"
                  : "bg-[#F3F4F6] text-[#111318]"
              }`}
            >
              <span>{b.name}</span>
              {branchId === b.id && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
