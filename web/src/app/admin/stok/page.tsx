"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, ArrowUpDown, CheckCircle2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface StockRow {
  id: string;
  sparePartId: string;
  sku: string;
  name: string;
  qty: number;
  status: string;
}

export default function AdminKelolaStokPage() {
  const [branchName, setBranchName] = useState("Peby Motor 1 Depok");
  const [summary, setSummary] = useState({ totalSku: 0, lowSku: 0, outSku: 0 });
  const [stocks, setStocks] = useState<StockRow[]>([]);
  const [selected, setSelected] = useState<StockRow | null>(null);
  const [mode, setMode] = useState<"ADD" | "SUB">("SUB");
  const [amount, setAmount] = useState("10");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const loadStocks = async () => {
    const res = await fetch("/api/admin/stocks");
    if (res.ok) {
      const data = await res.json();
      setBranchName(data.branch?.name || branchName);
      setSummary(data.summary);
      setStocks(data.stocks || []);
      if (data.stocks?.length > 0) {
        const refreshed =
          data.stocks.find((s: StockRow) => s.sparePartId === selected?.sparePartId) ||
          data.stocks[0];
        setSelected(refreshed);
      }
    }
  };

  useEffect(() => {
    loadStocks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setErrorMsg(null);
    setOkMsg(null);

    const num = Number(amount);
    if (!Number.isInteger(num) || num <= 0) {
      setErrorMsg("Masukkan jumlah unit bilangan bulat positif.");
      return;
    }

    const delta = mode === "ADD" ? num : -num;
    const res = await fetch("/api/admin/stocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sparePartId: selected.sparePartId, delta }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Stok tidak mencukupi");
      return;
    }

    setOkMsg(
      `Stok ${selected.name} diperbarui menjadi ${data.stock.qty} unit.`
    );
    await loadStocks();
  };

  const sortedStocks = [...stocks].sort((a, b) =>
    sortAsc ? a.qty - b.qty : b.qty - a.qty
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">
          Kelola Stok Spare Part — {branchName}
        </h1>
        <p className="text-sm text-[#6B7280]">
          Menampilkan stok fisik cabang Anda. Pengurangan melebihi sisa stok
          otomatis ditolak sistem.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            TOTAL SKU CABANG
          </p>
          <p className="font-heading text-2xl font-bold mt-1">
            {summary.totalSku} Item Aktif
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            STOK MENIPIS (&lt; 5)
          </p>
          <p className="font-heading text-2xl font-bold mt-1 text-[#92400E]">
            {summary.lowSku} SKU Perlu Restock
          </p>
        </div>
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold text-[#6B7280] uppercase">
            STOK HABIS (0 UNIT)
          </p>
          <p className="font-heading text-2xl font-bold mt-1 text-[#B42318]">
            {summary.outSku} SKU Kosong
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#F3F4F6] text-[11px] font-bold text-[#4B5563] uppercase">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">NAMA SPARE PART</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSortAsc((s) => !s)}
                      className="inline-flex items-center gap-1 cursor-pointer"
                    >
                      STOK CABANG <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">STATUS</th>
                  <th className="px-4 py-3">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {sortedStocks.map((st) => {
                  const isSel = selected?.id === st.id;
                  return (
                    <tr
                      key={st.id}
                      className={isSel ? "bg-[#FDF8E6]" : "hover:bg-[#F9FAFB]"}
                    >
                      <td className="px-4 py-3 font-semibold">{st.sku}</td>
                      <td className="px-4 py-3 font-medium">{st.name}</td>
                      <td className="px-4 py-3 font-semibold">{st.qty} unit</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={st.status} />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(st);
                            setErrorMsg(null);
                            setOkMsg(null);
                          }}
                          className="font-semibold text-[#856100] hover:underline cursor-pointer"
                        >
                          Sesuaikan
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Adjustment Panel */}
        <form
          onSubmit={handleAdjust}
          className={`lg:col-span-4 rounded-2xl bg-white border p-5 space-y-4 ${
            errorMsg ? "border-[#B42318]" : "border-[#E5E7EB]"
          }`}
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#856100]">
              PENYESUAIAN STOK FISIK
            </p>
            <h2 className="font-heading text-lg font-bold text-[#111318] mt-1">
              {selected ? `${selected.name} (${selected.sku})` : "Pilih Barang"}
            </h2>
            {selected && (
              <p className="text-xs text-[#6B7280] mt-0.5">
                Stok tersedia saat ini: <strong>{selected.qty} unit</strong>
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode("ADD")}
              className={`h-9 rounded-lg text-xs font-bold border cursor-pointer ${
                mode === "ADD"
                  ? "bg-[#111318] text-white border-[#111318]"
                  : "bg-white text-[#4B5563] border-[#D1D5DB]"
              }`}
            >
              + Tambah Stok
            </button>
            <button
              type="button"
              onClick={() => setMode("SUB")}
              className={`h-9 rounded-lg text-xs font-bold border cursor-pointer ${
                mode === "SUB"
                  ? "bg-[#111318] text-white border-[#111318]"
                  : "bg-white text-[#4B5563] border-[#D1D5DB]"
              }`}
            >
              − Kurangi Stok
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "+1", m: "ADD" as const, v: "1" },
              { label: "+5", m: "ADD" as const, v: "5" },
              { label: "+10", m: "ADD" as const, v: "10" },
              { label: "−1", m: "SUB" as const, v: "1" },
              { label: "−10", m: "SUB" as const, v: "10" },
            ].map((pr) => (
              <button
                key={pr.label}
                type="button"
                onClick={() => {
                  setMode(pr.m);
                  setAmount(pr.v);
                  setErrorMsg(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#F3F4F6] text-xs font-semibold text-[#111318] hover:bg-[#E5E7EB] cursor-pointer"
              >
                {pr.label}
              </button>
            ))}
          </div>

          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setErrorMsg(null);
            }}
            className={`w-full h-11 px-3 rounded-lg border text-sm font-bold ${
              errorMsg
                ? "bg-[#FEF2F2] border-[#B42318] text-[#B42318]"
                : "border-[#D1D5DB]"
            }`}
          />

          {errorMsg && (
            <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#B42318] space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                {errorMsg}
              </p>
              <p>
                Pengurangan {amount} unit melebihi sisa stok (
                {selected?.qty ?? 0} unit). Validasi sistem mencegah stok menjadi
                minus.
              </p>
            </div>
          )}

          {okMsg && (
            <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-xs font-semibold text-[#047857] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{okMsg}</span>
            </div>
          )}

          <Button type="submit" variant="gold" size="lg" fullWidth disabled={!selected}>
            Simpan Penyesuaian
          </Button>
        </form>
      </div>
    </div>
  );
}
