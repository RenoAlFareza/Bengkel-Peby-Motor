"use client";

import React, { useEffect, useId, useState } from "react";
import { ArrowUpDown, Download, Printer } from "lucide-react";
import { BranchBadge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatRupiah } from "@/lib/format";

interface StockRow {
  id: string;
  branchCode: string;
  branchName: string;
  sku: string;
  name: string;
  category: string;
  qty: number;
  price: number;
  status: string;
}

export default function OwnerLaporanStokPage() {
  const branchSelectId = useId();
  const catSelectId = useId();
  const statusSelectId = useId();

  const [branchId, setBranchId] = useState("all");
  const [category, setCategory] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"qty" | "price">("qty");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);
  const [rows, setRows] = useState<StockRow[]>([]);
  const [summary, setSummary] = useState({
    totalActiveSkus: 0,
    lowCount: 0,
    outCount: 0,
    pageUnits: 0,
    pageAssetValue: 0,
  });
  const [totalPages, setTotalPages] = useState(1);

  const fetchStok = async (p = page) => {
    const qs = new URLSearchParams({
      branchId,
      category,
      status: statusFilter,
      sortBy,
      sortDir,
      page: String(p),
    });
    const res = await fetch(`/api/owner/reports/stock?${qs.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setBranches(data.branches || []);
      setRows(data.rows || []);
      setSummary(data.summary);
      setTotalPages(data.pagination.totalPages);
    }
  };

  useEffect(() => {
    fetchStok(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortBy, sortDir]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchStok(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#111318]">
            Laporan Stok Spare Part 4 Cabang
          </h1>
          <p className="text-sm text-[#525866]">
            Pantau posisi stok inventaris dan peringatan SKU menipis (&lt; 5 unit)
            lintas cabang.
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <a
            href="/api/owner/reports/export?type=stock"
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
            htmlFor={catSelectId}
            className="block text-[11px] font-semibold text-[#525866] mb-1"
          >
            Kategori
          </label>
          <select
            id={catSelectId}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-[44px] sm:min-h-9 px-3 rounded-md border border-[#737A87] text-base sm:text-xs bg-white"
          >
            <option value="ALL">Semua Kategori</option>
            <option value="CVT">CVT</option>
            <option value="Pengapian">Pengapian</option>
            <option value="Injeksi">Injeksi</option>
            <option value="Mesin">Mesin</option>
            <option value="Suspensi">Suspensi</option>
            <option value="Pengereman">Pengereman</option>
            <option value="Oli">Oli</option>
          </select>
        </div>
        <div>
          <label
            htmlFor={statusSelectId}
            className="block text-[11px] font-semibold text-[#525866] mb-1"
          >
            Status Stok
          </label>
          <select
            id={statusSelectId}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] sm:min-h-9 px-3 rounded-md border border-[#737A87] text-base sm:text-xs bg-white"
          >
            <option value="ALL">Semua Status</option>
            <option value="MENIPIS">Stok Menipis (&lt; 5)</option>
            <option value="HABIS">Stok Habis (0)</option>
            <option value="AMAN">Stok Aman</option>
          </select>
        </div>
        <Button type="submit" variant="gold" size="sm">
          Tampilkan
        </Button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#D8DCE3] border border-[#D8DCE3] rounded-lg overflow-hidden">
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            TOTAL SKU AKTIF
          </p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
            {summary.totalActiveSkus} Item Master
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            STOK MENIPIS (&lt; 5)
          </p>
          <p className="font-mono text-2xl font-bold mt-1 text-[#7C5A00] tabular-nums">
            {summary.lowCount} SKU Peringatan
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            STOK HABIS (0)
          </p>
          <p className="font-mono text-2xl font-bold mt-1 text-[#B42318] tabular-nums">
            {summary.outCount} SKU Perlu Restock
          </p>
        </div>
      </div>

      <div className="rounded-lg bg-white border border-[#D8DCE3] overflow-hidden min-w-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#ECEEF2] font-mono text-[11px] font-bold text-[#525866] uppercase">
              <tr>
                <th className="px-4 py-3 sticky left-0 z-10 bg-[#ECEEF2] whitespace-nowrap">
                  KODE SKU
                </th>
                <th className="px-4 py-3">NAMA SPARE PART</th>
                <th className="px-4 py-3">KATEGORI</th>
                <th className="px-4 py-3">CABANG</th>
                <th className="px-4 py-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("qty");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer min-h-[32px]"
                  >
                    SISA STOK <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3">STATUS</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("price");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer ml-auto min-h-[32px]"
                  >
                    HARGA JUAL <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8DCE3]">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-[#F4F5F6]">
                  <td className="px-4 py-3 sticky left-0 z-10 bg-white font-mono font-semibold text-[#7C5A00] whitespace-nowrap">
                    {r.sku}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#111318]">{r.name}</td>
                  <td className="px-4 py-3 text-[#525866]">{r.category}</td>
                  <td className="px-4 py-3">
                    <BranchBadge code={r.branchCode} />
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold tabular-nums whitespace-nowrap">
                    {r.qty} unit
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                    {formatRupiah(r.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="Tidak ada data stok"
            description="Coba ubah filter kategori atau status stok untuk melihat inventaris cabang."
          />
        ) : (
          <div className="bg-[#FEF8E2] border-t border-[#D8DCE3] px-4 py-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs sm:text-sm font-bold text-[#7C5A00] tabular-nums">
            <span>TOTAL UNIT HALAMAN INI</span>
            <span className="text-[#111318]">
              {summary.pageUnits} Unit · Nilai Aset{" "}
              {formatRupiah(summary.pageAssetValue)}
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
    </div>
  );
}
