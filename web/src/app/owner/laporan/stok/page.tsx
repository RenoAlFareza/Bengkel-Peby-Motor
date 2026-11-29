"use client";

import React, { useEffect, useState } from "react";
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
          <h1 className="font-heading text-2xl font-bold">
            Laporan Stok Spare Part 4 Cabang
          </h1>
          <p className="text-sm text-[#6B7280]">
            Pantau posisi stok inventaris dan peringatan SKU menipis (&lt; 5 unit)
            lintas cabang.
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <a
            href="/api/owner/reports/export?type=stock"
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
            Kategori
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#D1D5DB] text-xs bg-white"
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
          <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">
            Status Stok
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#D1D5DB] text-xs bg-white"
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            TOTAL SKU AKTIF
          </p>
          <p className="font-heading text-2xl font-bold mt-1">
            {summary.totalActiveSkus} Item Master
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            STOK MENIPIS (&lt; 5)
          </p>
          <p className="font-heading text-2xl font-bold mt-1 text-[#92400E]">
            {summary.lowCount} SKU Peringatan
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            STOK HABIS (0)
          </p>
          <p className="font-heading text-2xl font-bold mt-1 text-[#B42318]">
            {summary.outCount} SKU Perlu Restock
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F3F4F6] text-[11px] font-bold text-[#4B5563] uppercase">
              <tr>
                <th className="px-4 py-3">KODE SKU</th>
                <th className="px-4 py-3">NAMA SPARE PART</th>
                <th className="px-4 py-3">KATEGORI</th>
                <th className="px-4 py-3">CABANG</th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("qty");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer"
                  >
                    SISA STOK <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3">STATUS</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("price");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer ml-auto"
                  >
                    HARGA JUAL <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-3 font-semibold text-[#856100]">
                    {r.sku}
                  </td>
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3 text-[#6B7280]">{r.category}</td>
                  <td className="px-4 py-3">
                    <BranchBadge code={r.branchCode} />
                  </td>
                  <td className="px-4 py-3 font-semibold">{r.qty} unit</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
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
          <div className="bg-[#FDF8E6] px-4 py-3 flex items-center justify-between text-xs sm:text-sm font-bold text-[#856100]">
            <span>TOTAL UNIT HALAMAN INI</span>
            <span className="text-[#111318]">
              {summary.pageUnits} Unit • Nilai Aset{" "}
              {formatRupiah(summary.pageAssetValue)}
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
    </div>
  );
}
