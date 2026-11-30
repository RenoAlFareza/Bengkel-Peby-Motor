"use client";

import React, { useEffect, useId, useState } from "react";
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
  const fromId = useId();
  const toId = useId();
  const branchSelectId = useId();
  const methodSelectId = useId();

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
          <h1 className="font-heading text-2xl font-bold text-[#111318]">
            Laporan Transaksi Penjualan 4 Cabang
          </h1>
          <p className="text-sm text-[#525866]">
            Rekap nota penjualan spare part berdasarkan periode, cabang, dan metode
            bayar.
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <a
            href="/api/owner/reports/export?type=transactions"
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
        onSubmit={handleFilterSubmit}
        className="rounded-lg bg-white border border-[#D8DCE3] p-4 flex flex-wrap items-end gap-3 no-print"
      >
        <div>
          <label
            htmlFor={fromId}
            className="block text-[11px] font-semibold text-[#525866] mb-1"
          >
            Dari Tanggal
          </label>
          <input
            id={fromId}
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="min-h-[44px] sm:min-h-9 px-3 rounded-md border border-[#737A87] font-mono text-base sm:text-xs bg-white"
          />
        </div>
        <div>
          <label
            htmlFor={toId}
            className="block text-[11px] font-semibold text-[#525866] mb-1"
          >
            Sampai Tanggal
          </label>
          <input
            id={toId}
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="min-h-[44px] sm:min-h-9 px-3 rounded-md border border-[#737A87] font-mono text-base sm:text-xs bg-white"
          />
        </div>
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
            htmlFor={methodSelectId}
            className="block text-[11px] font-semibold text-[#525866] mb-1"
          >
            Metode Bayar
          </label>
          <select
            id={methodSelectId}
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="min-h-[44px] sm:min-h-9 px-3 rounded-md border border-[#737A87] text-base sm:text-xs bg-white"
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#D8DCE3] border border-[#D8DCE3] rounded-lg overflow-hidden">
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            TOTAL PENJUALAN
          </p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
            {formatRupiah(summary.totalRevenue)}
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            JUMLAH NOTA
          </p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
            {summary.totalCount} Transaksi
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            RATA-RATA NOTA
          </p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
            {formatRupiah(summary.averageTicket)}
          </p>
        </div>
      </div>

      <div className="rounded-lg bg-white border border-[#D8DCE3] overflow-hidden min-w-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#ECEEF2] font-mono text-[11px] font-bold text-[#525866] uppercase">
              <tr>
                <th className="px-4 py-3 sticky left-0 z-10 bg-[#ECEEF2] whitespace-nowrap">
                  NO. NOTA
                </th>
                <th className="px-4 py-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort("date")}
                    className="inline-flex items-center gap-1 cursor-pointer min-h-[32px]"
                  >
                    TANGGAL <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3">CABANG</th>
                <th className="px-4 py-3">CUSTOMER / ITEM</th>
                <th className="px-4 py-3">METODE</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort("total")}
                    className="inline-flex items-center gap-1 cursor-pointer ml-auto min-h-[32px]"
                  >
                    TOTAL <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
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
                      {r.invoiceNo}
                    </button>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#525866] tabular-nums whitespace-nowrap">
                    {formatDateId(r.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <BranchBadge code={r.branch.code} />
                  </td>
                  <td className="px-4 py-3 text-[#111318]">
                    {r.customerName || "Umum"} ·{" "}
                    {r.items.map((it) => `${it.nameSnapshot} (${it.qty}×)`).join(", ")}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#525866]">
                    {r.paymentMethod}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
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
          <div className="bg-[#FEF8E2] border-t border-[#D8DCE3] px-4 py-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs sm:text-sm font-bold text-[#7C5A00] tabular-nums">
            <span>REKAP {rows.length} TRANSAKSI HALAMAN INI</span>
            <span className="text-[#111318]">
              Subtotal: {formatRupiah(summary.pageSubtotal)}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between font-mono text-xs text-[#525866] tabular-nums no-print">
        <span>
          Halaman {page} dari {totalPages} ({summary.totalCount} total transaksi)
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
        eyebrow="DETAIL TRANSAKSI PENJUALAN"
        title={detailData ? `Nota ${detailData.invoiceNo}` : ""}
        subtitle={
          detailData
            ? `${formatDateTimeId(detailData.createdAt)} · ${detailData.branch.name} · Kasir: ${detailData.cashier.fullName}`
            : ""
        }
      >
        {detailData && (
          <div className="space-y-4">
            <div className="rounded-md bg-[#F4F5F6] border border-[#D8DCE3] p-4 space-y-2.5 text-sm">
              {detailData.items.map((it) => (
                <div key={it.id} className="flex justify-between gap-4">
                  <span>
                    {it.qty}× {it.nameSnapshot} ({it.skuSnapshot})
                  </span>
                  <span className="font-mono font-semibold tabular-nums shrink-0">
                    {formatRupiah(it.lineTotal)}
                  </span>
                </div>
              ))}
              <div className="pt-2.5 border-t border-[#D8DCE3] flex justify-between font-bold text-base">
                <span>TOTAL ({detailData.paymentMethod})</span>
                <span className="font-mono text-[#7C5A00] tabular-nums">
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
