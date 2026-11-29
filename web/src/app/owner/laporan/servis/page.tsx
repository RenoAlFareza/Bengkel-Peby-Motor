"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpDown, Download, Printer } from "lucide-react";
import { BranchBadge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { formatDateTimeId, formatRupiah } from "@/lib/format";

interface ServisRow {
  id: string;
  receiptNo: string;
  status: string;
  totalCost: number;
  branch: { id: string; code: string; name: string };
  motor: { plateNumber: string; vehicleType: string; customer: { name: string } };
  mechanic: { fullName: string } | null;
}

interface DetailServisData {
  receiptNo: string;
  enteredAt: string;
  status: string;
  complaint: string;
  damageNotes: string;
  laborFee: number;
  totalCost: number;
  branch: { name: string };
  motor: { plateNumber: string; vehicleType: string; customer: { name: string } };
  mechanic: { fullName: string } | null;
  parts: Array<{ id: string; nameSnapshot: string; qty: number; lineTotal: number }>;
}

export default function OwnerLaporanServisPage() {
  const [branchId, setBranchId] = useState("all");
  const [status, setStatus] = useState("ALL");
  const [sortBy, setSortBy] = useState<"date" | "totalCost">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);
  const [rows, setRows] = useState<ServisRow[]>([]);
  const [summary, setSummary] = useState({
    totalCount: 0,
    doneCount: 0,
    totalRevenue: 0,
    pageTotalCost: 0,
  });
  const [totalPages, setTotalPages] = useState(1);
  const [detailData, setDetailData] = useState<DetailServisData | null>(null);

  const fetchServis = async (p = page) => {
    const qs = new URLSearchParams({
      branchId,
      status,
      sortBy,
      sortDir,
      page: String(p),
    });
    const res = await fetch(`/api/owner/reports/services?${qs.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setBranches(data.branches || []);
      setRows(data.rows || []);
      setSummary(data.summary);
      setTotalPages(data.pagination.totalPages);
    }
  };

  useEffect(() => {
    fetchServis(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortBy, sortDir]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchServis(1);
  };

  const openDetail = async (id: string) => {
    const res = await fetch(`/api/owner/details/service/${id}`);
    if (res.ok) {
      const json = await res.json();
      setDetailData(json.data);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">
            Laporan Rekam Servis Kendaraan
          </h1>
          <p className="text-sm text-[#6B7280]">
            Rekap seluruh kendaraan yang diservis beserta mekanik, status
            pengerjaan, dan total biaya.
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <a
            href="/api/owner/reports/export?type=services"
            className="inline-flex items-center gap-2 px-3.5 h-9 rounded-lg bg-white border border-[#D1D5DB] text-xs font-semibold hover:bg-[#F9FAFB]"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel
          </a>
          <Button variant="dark" size="sm" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" /> Cetak / PDF
          </Button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#E5E7EB] p-4 flex flex-wrap items-end gap-3 no-print"
      >
        <div>
          <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
            Cabang
          </label>
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#D1D5DB] text-xs bg-white"
          >
            <option value="all">Semua Cabang</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
            Status Pengerjaan
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#D1D5DB] text-xs bg-white"
          >
            <option value="ALL">Semua Status</option>
            <option value="ANTREAN">1. Antrean</option>
            <option value="INSPEKSI">2. Inspeksi</option>
            <option value="DIKERJAKAN">3. Sedang Dikerjakan</option>
            <option value="QC">4. Quality Check</option>
            <option value="SIAP_DIAMBIL">5. Siap Diambil</option>
          </select>
        </div>
        <Button type="submit" variant="gold" size="sm">
          Cari / Tampilkan
        </Button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            TOTAL SERVIS TERCATAT
          </p>
          <p className="font-heading text-2xl font-bold mt-1">
            {summary.totalCount} Unit
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            SELESAI / SIAP DIAMBIL
          </p>
          <p className="font-heading text-2xl font-bold mt-1 text-[#047857]">
            {summary.doneCount} Unit
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            TOTAL JASA &amp; PART SERVIS
          </p>
          <p className="font-heading text-2xl font-bold mt-1">
            {formatRupiah(summary.totalRevenue)}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F3F4F6] text-[11px] font-bold text-[#4B5563] uppercase">
              <tr>
                <th className="px-4 py-3">NO. RESI</th>
                <th className="px-4 py-3">CABANG</th>
                <th className="px-4 py-3">CUSTOMER &amp; PLAT</th>
                <th className="px-4 py-3">TIPE MOTOR</th>
                <th className="px-4 py-3">MEKANIK</th>
                <th className="px-4 py-3">STATUS</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("totalCost");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer ml-auto"
                  >
                    TOTAL BIAYA <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openDetail(r.id)}
                      className="font-semibold text-[#856100] underline cursor-pointer"
                    >
                      {r.receiptNo}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <BranchBadge code={r.branch.code} />
                  </td>
                  <td className="px-4 py-3">
                    {r.motor.customer.name} • {r.motor.plateNumber}
                  </td>
                  <td className="px-4 py-3 text-[#4B5563]">
                    {r.motor.vehicleType}
                  </td>
                  <td className="px-4 py-3 text-[#4B5563]">
                    {r.mechanic?.fullName || "Menunggu Mekanik"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatRupiah(r.totalCost)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="Tidak ada data servis"
            description="Coba ubah filter cabang atau status untuk melihat rekam servis."
          />
        ) : (
          <div className="bg-[#FDF8E6] px-4 py-3 flex items-center justify-between text-xs sm:text-sm font-bold text-[#856100]">
            <span>REKAP {rows.length} KENDARAAN HALAMAN INI</span>
            <span className="text-[#111318]">
              Total Biaya: {formatRupiah(summary.pageTotalCost)}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-[#6B7280] no-print">
        <span>
          Halaman {page} dari {totalPages}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ‹
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            ›
          </Button>
        </div>
      </div>

      <Modal
        open={!!detailData}
        onClose={() => setDetailData(null)}
        eyebrow="DETAIL REKAM SERVIS"
        title={detailData ? `${detailData.receiptNo} — ${detailData.motor.plateNumber}` : ""}
        subtitle={
          detailData
            ? `${detailData.motor.vehicleType} • ${detailData.motor.customer.name} • ${detailData.branch.name}`
            : ""
        }
      >
        {detailData && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-4 space-y-2 text-xs sm:text-sm">
              <p>
                <strong>Masuk:</strong> {formatDateTimeId(detailData.enteredAt)} •{" "}
                <strong>Mekanik:</strong>{" "}
                {detailData.mechanic?.fullName || "Belum ditugaskan"}
              </p>
              <p>
                <strong>Keluhan:</strong> {detailData.complaint}
              </p>
              {detailData.damageNotes && (
                <p>
                  <strong>Kerusakan / Temuan:</strong> {detailData.damageNotes}
                </p>
              )}
              <div className="pt-2 border-t border-[#E5E7EB] space-y-1.5">
                {detailData.parts.map((p) => (
                  <div key={p.id} className="flex justify-between">
                    <span>
                      {p.qty}× {p.nameSnapshot}
                    </span>
                    <span className="font-semibold">
                      {formatRupiah(p.lineTotal)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between text-[#6B7280]">
                  <span>Jasa Servis</span>
                  <span>{formatRupiah(detailData.laborFee)}</span>
                </div>
                <div className="flex justify-between font-bold text-base pt-2 border-t border-[#E5E7EB]">
                  <span>TOTAL BIAYA</span>
                  <span className="text-[#856100]">
                    {formatRupiah(detailData.totalCost)}
                  </span>
                </div>
              </div>
            </div>
            <Button variant="gold" fullWidth onClick={() => setDetailData(null)}>
              Tutup Detail
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
