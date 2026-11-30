"use client";

import React, { useEffect, useId, useState } from "react";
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
  const amountId = useId();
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
        <h1 className="font-heading text-2xl font-bold text-[#111318]">
          Kelola Stok Spare Part — {branchName}
        </h1>
        <p className="text-sm text-[#525866]">
          Menampilkan stok fisik cabang Anda. Pengurangan melebihi sisa stok
          otomatis ditolak sistem.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#D8DCE3] border border-[#D8DCE3] rounded-lg overflow-hidden">
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            TOTAL SKU CABANG
          </p>
          <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
            {summary.totalSku} Item Aktif
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            STOK MENIPIS (&lt; 5)
          </p>
          <p className="font-mono text-2xl font-bold mt-1 text-[#7C5A00] tabular-nums">
            {summary.lowSku} SKU Perlu Restock
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="font-mono text-[11px] font-bold text-[#525866] uppercase">
            STOK HABIS (0 UNIT)
          </p>
          <p className="font-mono text-2xl font-bold mt-1 text-[#B42318] tabular-nums">
            {summary.outSku} SKU Kosong
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 min-w-0 rounded-lg bg-white border border-[#D8DCE3] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#ECEEF2] font-mono text-[11px] font-bold text-[#525866] uppercase">
                <tr>
                  <th className="px-4 py-3 sticky left-0 z-10 bg-[#ECEEF2] whitespace-nowrap">
                    SKU
                  </th>
                  <th className="px-4 py-3">NAMA SPARE PART</th>
                  <th className="px-4 py-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSortAsc((s) => !s)}
                      className="inline-flex items-center gap-1 cursor-pointer min-h-[32px]"
                    >
                      STOK CABANG <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">STATUS</th>
                  <th className="px-4 py-3">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8DCE3]">
                {sortedStocks.map((st) => {
                  const isSel = selected?.id === st.id;
                  return (
                    <tr
                      key={st.id}
                      className={isSel ? "bg-[#FEF8E2]" : "hover:bg-[#F4F5F6]"}
                    >
                      <td
                        className={`px-4 py-3 sticky left-0 z-10 font-mono font-semibold text-[#7C5A00] whitespace-nowrap ${
                          isSel ? "bg-[#FEF8E2]" : "bg-white"
                        }`}
                      >
                        {st.sku}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#111318]">
                        {st.name}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold tabular-nums whitespace-nowrap">
                        {st.qty} unit
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={st.status} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(st);
                            setErrorMsg(null);
                            setOkMsg(null);
                          }}
                          className="font-semibold text-[#7C5A00] underline underline-offset-2 cursor-pointer"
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

        <form
          onSubmit={handleAdjust}
          className={`lg:col-span-4 rounded-lg bg-white border p-5 space-y-4 ${
            errorMsg ? "border-[#B42318]" : "border-[#D8DCE3]"
          }`}
        >
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#7C5A00]">
              PENYESUAIAN STOK FISIK
            </p>
            <h2 className="font-heading text-lg font-bold text-[#111318] mt-1">
              {selected ? `${selected.name} (${selected.sku})` : "Pilih Barang"}
            </h2>
            {selected && (
              <p className="text-xs text-[#525866] mt-0.5">
                Stok tersedia saat ini:{" "}
                <strong className="font-mono tabular-nums text-[#111318]">
                  {selected.qty} unit
                </strong>
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode("ADD")}
              className={`min-h-[44px] sm:min-h-9 rounded-md text-xs font-bold border transition-[background-color,color] duration-150 cursor-pointer ${
                mode === "ADD"
                  ? "bg-[#101012] text-[#E5C13B] border-[#101012]"
                  : "bg-white text-[#111318] border-[#737A87]"
              }`}
            >
              + Tambah Stok
            </button>
            <button
              type="button"
              onClick={() => setMode("SUB")}
              className={`min-h-[44px] sm:min-h-9 rounded-md text-xs font-bold border transition-[background-color,color] duration-150 cursor-pointer ${
                mode === "SUB"
                  ? "bg-[#101012] text-[#E5C13B] border-[#101012]"
                  : "bg-white text-[#111318] border-[#737A87]"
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
                className="min-h-[44px] sm:min-h-9 px-3.5 rounded-md bg-[#ECEEF2] font-mono text-xs font-semibold tabular-nums text-[#111318] hover:bg-[#D8DCE3] cursor-pointer"
              >
                {pr.label}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor={amountId}
              className="block text-xs font-semibold text-[#111318] mb-1"
            >
              Jumlah Penyesuaian Unit *
            </label>
            <input
              id={amountId}
              type="number"
              min={1}
              value={amount}
              aria-invalid={!!errorMsg}
              onChange={(e) => {
                setAmount(e.target.value);
                setErrorMsg(null);
              }}
              className={`w-full min-h-[44px] px-3 rounded-md border font-mono text-base sm:text-sm font-bold tabular-nums ${
                errorMsg
                  ? "bg-[#FEF2F2] border-[#B42318] text-[#912018]"
                  : "border-[#737A87]"
              }`}
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-md bg-[#FEF2F2] border border-[#B42318] p-3 text-xs text-[#912018] space-y-1"
            >
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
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
            <div className="rounded-md bg-[#ECFDF5] border border-[#147236] p-3 text-xs font-semibold text-[#14532D] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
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
