"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpDown, Download, Printer } from "lucide-react";
import { BranchBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { formatDateId, formatDateTimeId, formatRupiah } from "@/lib/format";

interface TxRow {
  id: string;
  invoiceNo: string;
  createdAt: string;
  customerName: string | null;
  paymentMethod: string;
  grandTotal: number;
  branch: { id: string; code: string; name: string };
  items: Array<{ id: string; nameSnapshot: string; qty: number; lineTotal: number }>;
}

interface DetailPosData {
  invoiceNo: string;
  createdAt: string;
  customerName: string | null;
  paymentMethod: string;
  grandTotal: number;
  branch: { name: string };
  cashier: { fullName: string };
  items: Array<{
    id: string;
    skuSnapshot: string;
    nameSnapshot: string;
    qty: number;
    lineTotal: number;
  }>;
}

export default function OwnerLaporanTransaksiPage() {
  const [branchId, setBranchId] = useState("all");
  const [method, setMethod] = useState("ALL");
  const [from, setFrom] = useState("2026-11-01");
  const [to, setTo] = useState("2026-12-31");
  const [sortBy, setSortBy] = useState<"date" | "total">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);
  const [rows, setRows] = useState<TxRow[]>([]);
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalCount: 0,
    averageTicket: 0,
    pageSubtotal: 0,
  });
  const [totalPages, setTotalPages] = useState(1);
  const [emptyMessage, setEmptyMessage] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<DetailPosData | null>(null);

  const fetchReport = async (p = page) => {
    const qs = new URLSearchParams({
      branchId,
      method,
      from,
      to,
      sortBy,
      sortDir,
      page: String(p),
    });
    const res = await fetch(`/api/owner/reports/transactions?${qs.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setBranches(data.branches || []);
      setRows(data.rows || []);
      setSummary(data.summary);
      setTotalPages(data.pagination.totalPages);
      setEmptyMessage(data.emptyMessage);
    }
  };

  useEffect(() => {
    fetchReport(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortBy, sortDir]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchReport(1);
  };

  const handleResetFilter = () => {
    setBranchId("all");
    setMethod("ALL");
    setFrom("2026-11-01");
    setTo("2026-12-31");
    setPage(1);
    setTimeout(() => fetchReport(1), 0);
  };

  const openDetail = async (id: string) => {
    const res = await fetch(`/api/owner/details/pos/${id}`);
    if (res.ok) {
      const json = await res.json();
      setDetailData(json.data);
    }
  };

  const toggleSort = (col: "date" | "total") => {
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">
            Laporan Transaksi Penjualan 4 Cabang
          </h1>
          <p className="text-sm text-[#6B7280]">
            Rekap nota penjualan spare part berdasarkan periode, cabang, dan metode
            bayar.
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <a
            href="/api/owner/reports/export?type=transactions"
            className="inline-flex items-center gap-2 px-3.5 h-9 rounded-lg bg-white border border-[#D1D5DB] text-xs font-semibold hover:bg-[#F9FAFB]"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel
          </a>
          <Button variant="dark" size="sm" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" /> Cetak / PDF
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleFilterSubmit}
        className="rounded-2xl bg-white border border-[#E5E7EB] p-4 flex flex-wrap items-end gap-3 no-print"
      >
        <div>
          <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
            Dari Tanggal
          </label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#D1D5DB] text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
            Sampai Tanggal
          </label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#D1D5DB] text-xs"
          />
        </div>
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
            Metode Bayar
          </label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#D1D5DB] text-xs bg-white"
          >
            <option value="ALL">Semua Metode</option>
            <option value="TUNAI">Tunai</option>
            <option value="QRIS">QRIS</option>
            <option value="TRANSFER">Transfer</option>
          </select>
        </div>
        <Button type="submit" variant="gold" size="sm">
          Tampilkan
        </Button>
      </form>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            TOTAL PENJUALAN
          </p>
          <p className="font-heading text-2xl font-bold mt-1">
            {formatRupiah(summary.totalRevenue)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            JUMLAH NOTA
          </p>
          <p className="font-heading text-2xl font-bold mt-1">
            {summary.totalCount} Transaksi
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            RATA-RATA NOTA
          </p>
          <p className="font-heading text-2xl font-bold mt-1">
            {formatRupiah(summary.averageTicket)}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F3F4F6] text-[11px] font-bold text-[#4B5563] uppercase">
              <tr>
                <th className="px-4 py-3">NO. NOTA</th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("date")}
                    className="inline-flex items-center gap-1 cursor-pointer"
                  >
                    TANGGAL <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3">CABANG</th>
                <th className="px-4 py-3">CUSTOMER / ITEM</th>
                <th className="px-4 py-3">METODE</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("total")}
                    className="inline-flex items-center gap-1 cursor-pointer ml-auto"
                  >
                    TOTAL <ArrowUpDown className="w-3 h-3" />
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
                      {r.invoiceNo}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-[#4B5563]">
                    {formatDateId(r.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <BranchBadge code={r.branch.code} />
                  </td>
                  <td className="px-4 py-3 text-[#111318]">
                    {r.customerName || "Umum"} •{" "}
                    {r.items.map((it) => `${it.nameSnapshot} (${it.qty}×)`).join(", ")}
                  </td>
                  <td className="px-4 py-3 text-[#4B5563]">{r.paymentMethod}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatRupiah(r.grandTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title={emptyMessage || "Tidak ada data transaksi"}
            description="Belum ada nota penjualan tercatat pada rentang filter yang dipilih."
            action={
              <Button variant="gold" onClick={handleResetFilter}>
                Reset Filter
              </Button>
            }
          />
        ) : (
          <div className="bg-[#FDF8E6] px-4 py-3 flex items-center justify-between text-xs sm:text-sm font-bold text-[#856100]">
            <span>REKAP {rows.length} TRANSAKSI HALAMAN INI</span>
            <span className="text-[#111318]">
              Subtotal: {formatRupiah(summary.pageSubtotal)}
            </span>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-[#6B7280] no-print">
        <span>
          Halaman {page} dari {totalPages} ({summary.totalCount} total transaksi)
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

      {/* Detail Nota Modal */}
      <Modal
        open={!!detailData}
        onClose={() => setDetailData(null)}
        eyebrow="DETAIL TRANSAKSI PENJUALAN"
        title={detailData ? `Nota ${detailData.invoiceNo}` : ""}
        subtitle={
          detailData
            ? `${formatDateTimeId(detailData.createdAt)} • ${detailData.branch.name} • Kasir: ${detailData.cashier.fullName}`
            : ""
        }
      >
        {detailData && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-4 space-y-2.5 text-sm">
              {detailData.items.map((it) => (
                <div key={it.id} className="flex justify-between gap-4">
                  <span>
                    {it.qty}× {it.nameSnapshot} ({it.skuSnapshot})
                  </span>
                  <span className="font-semibold">
                    {formatRupiah(it.lineTotal)}
                  </span>
                </div>
              ))}
              <div className="pt-2.5 border-t border-[#E5E7EB] flex justify-between font-bold text-base">
                <span>TOTAL ({detailData.paymentMethod})</span>
                <span className="text-[#856100]">
                  {formatRupiah(detailData.grandTotal)}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => window.print()}>
                Cetak Salinan
              </Button>
              <Button variant="gold" fullWidth onClick={() => setDetailData(null)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
