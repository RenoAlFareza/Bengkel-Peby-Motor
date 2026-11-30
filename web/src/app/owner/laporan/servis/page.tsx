"use client";

import React, { useEffect, useId, useState } from "react";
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
  const branchSelectId = useId();
  const statusSelectId = useId();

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
          <h1 className="font-heading text-2xl font-bold text-[#111318]">
            Laporan Rekam Servis Kendaraan
          </h1>
          <p className="text-sm text-[#525866]">
            Rekap seluruh kendaraan yang diservis beserta mekanik, status
            pengerjaan, dan total biaya.
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <a
            href="/api/owner/reports/export?type=services"
            className="inline-flex items-center gap-2 px-3.5 min-h-[44px] sm:min-h-9 rounded-md bg-white border border-[#737A87] text-xs font-semibold text-[#111318] hover:bg-[#F4F5F6]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" /> Export Excel
          </a>
          <Button variant="dark" size="sm" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" aria-hidden="true" /> Cetak / PDF
          </Button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg bg-white border border-[#D8DCE3] p-4 flex flex-wrap items-end gap-3 no-print"
      >
        <div>
          <label
            htmlFor={branchSelectId}
            className="block text-[11px] font-semibold text-[#525866] mb-1"
          >
            Cabang
          </label>
          <select
            id={branchSelectId}
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="min-h-[44px] sm:min-h-9 px-3 rounded-md border border-[#737A87] text-base sm:text-xs bg-white"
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
          <label
            htmlFor={statusSelectId}
            className="block text-[11px] font-semibold text-[#525866] mb-1"
          >
            Status Pengerjaan
          </label>
          <select
            id={statusSelectId}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="min-h-[44px] sm:min-h-9 px-3 rounded-md border border-[#737A87] text-base sm:text-xs bg-white"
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#D8DCE3] border border-[#D8DCE3] rounded-lg overflow-hidden">
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            TOTAL SERVIS TERCATAT
          </p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
            {summary.totalCount} Unit
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            SELESAI / SIAP DIAMBIL
          </p>
          <p className="font-mono text-2xl font-bold mt-1 text-[#14532D] tabular-nums">
            {summary.doneCount} Unit
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            TOTAL JASA &amp; PART SERVIS
          </p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
            {formatRupiah(summary.totalRevenue)}
          </p>
        </div>
      </div>

      <div className="rounded-lg bg-white border border-[#D8DCE3] overflow-hidden min-w-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#ECEEF2] font-mono text-[11px] font-bold text-[#525866] uppercase">
              <tr>
                <th className="px-4 py-3 sticky left-0 z-10 bg-[#ECEEF2] whitespace-nowrap">
                  NO. RESI
                </th>
                <th className="px-4 py-3">CABANG</th>
                <th className="px-4 py-3">CUSTOMER &amp; PLAT</th>
                <th className="px-4 py-3">TIPE MOTOR</th>
                <th className="px-4 py-3">MEKANIK</th>
                <th className="px-4 py-3">STATUS</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("totalCost");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer ml-auto min-h-[32px]"
                  >
                    TOTAL BIAYA <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8DCE3]">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-[#F4F5F6]">
                  <td className="px-4 py-3 sticky left-0 z-10 bg-white whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openDetail(r.id)}
                      className="font-mono font-semibold text-[#7C5A00] underline underline-offset-2 cursor-pointer"
                    >
                      {r.receiptNo}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <BranchBadge code={r.branch.code} />
                  </td>
                  <td className="px-4 py-3">
                    {r.motor.customer.name} ·{" "}
                    <span className="font-mono">{r.motor.plateNumber}</span>
                  </td>
                  <td className="px-4 py-3 text-[#525866]">
                    {r.motor.vehicleType}
                  </td>
                  <td className="px-4 py-3 text-[#525866]">
                    {r.mechanic?.fullName || "Menunggu Mekanik"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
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
          <div className="bg-[#FEF8E2] border-t border-[#D8DCE3] px-4 py-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs sm:text-sm font-bold text-[#7C5A00] tabular-nums">
            <span>REKAP {rows.length} KENDARAAN HALAMAN INI</span>
            <span className="text-[#111318]">
              Total Biaya: {formatRupiah(summary.pageTotalCost)}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between font-mono text-xs text-[#525866] tabular-nums no-print">
        <span>
          Halaman {page} dari {totalPages}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            aria-label="Halaman sebelumnya"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ‹
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-label="Halaman berikutnya"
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
            ? `${detailData.motor.vehicleType} · ${detailData.motor.customer.name} · ${detailData.branch.name}`
            : ""
        }
      >
        {detailData && (
          <div className="space-y-4">
            <div className="rounded-md bg-[#F4F5F6] border border-[#D8DCE3] p-4 space-y-2 text-xs sm:text-sm">
              <p>
                <strong>Masuk:</strong>{" "}
                <span className="font-mono tabular-nums">
                  {formatDateTimeId(detailData.enteredAt)}
                </span>{" "}
                · <strong>Mekanik:</strong>{" "}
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
              <div className="pt-2 border-t border-[#D8DCE3] space-y-1.5">
                {detailData.parts.map((p) => (
                  <div key={p.id} className="flex justify-between gap-4">
                    <span>
                      {p.qty}× {p.nameSnapshot}
                    </span>
                    <span className="font-mono font-semibold tabular-nums shrink-0">
                      {formatRupiah(p.lineTotal)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between text-[#525866]">
                  <span>Jasa Servis</span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(detailData.laborFee)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base pt-2 border-t border-[#D8DCE3]">
                  <span>TOTAL BIAYA</span>
                  <span className="font-mono text-[#7C5A00] tabular-nums">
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
