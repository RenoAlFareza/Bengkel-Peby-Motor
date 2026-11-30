"use client";

import React, { useEffect, useId, useState } from "react";
import { AlertTriangle, ArrowUpDown, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatDateTimeId, formatRupiah, formatShortIdr } from "@/lib/format";

interface PricePart {
  id: string;
  sku: string;
  name: string;
  price: number;
}

interface HistoryRow {
  id: string;
  oldPrice: number;
  newPrice: number;
  changePercent: number;
  branchLabel: string;
  createdAt: string;
  sparePart: { sku: string; name: string };
}

export default function AdminKelolaHargaPage() {
  const partSelectId = useId();
  const priceInputId = useId();
  const errId = useId();

  const [parts, setParts] = useState<PricePart[]>([]);
  const [histories, setHistories] = useState<HistoryRow[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [rawPrice, setRawPrice] = useState("235000");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [sortDesc, setSortDesc] = useState(true);

  const loadData = async () => {
    const res = await fetch("/api/admin/prices");
    if (res.ok) {
      const data = await res.json();
      setParts(data.parts || []);
      setHistories(data.histories || []);
      if (!selectedId && data.parts?.length > 0) {
        const def =
          data.parts.find((p: PricePart) => p.sku === "PRP-KMP-014") ||
          data.parts[0];
        setSelectedId(def.id);
        setRawPrice(String(def.price));
      }
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentPart = parts.find((p) => p.id === selectedId);

  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setOkMsg(null);

    if (!/^\d+$/.test(rawPrice.trim())) {
      setErrorMsg("Input harga harus berupa angka");
      return;
    }

    const res = await fetch("/api/admin/prices", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sparePartId: selectedId, newPrice: rawPrice }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Input harga harus berupa angka");
      return;
    }

    setOkMsg(
      `Harga ${data.part.name} diperbarui ke ${formatRupiah(data.part.price)} dan otomatis tercatat di log riwayat.`
    );
    await loadData();
  };

  const sortedHistories = [...histories].sort((a, b) => {
    const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return sortDesc ? -diff : diff;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#111318]">
          Kelola Harga Spare Part &amp; Log Riwayat
        </h1>
        <p className="text-sm text-[#525866]">
          Setiap perubahan harga jual otomatis dicatat ke log riwayat (harga
          lama, harga baru, persentase &amp; waktu ubah).
        </p>
      </div>

      <form
        onSubmit={handleSavePrice}
        className="rounded-lg bg-white border border-[#D8DCE3] p-5 space-y-3"
      >
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#7C5A00]">
          EDIT CEPAT HARGA JUAL SPARE PART
        </p>
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-64 flex-1 sm:flex-initial">
            <label
              htmlFor={partSelectId}
              className="block text-xs font-semibold text-[#111318] mb-1"
            >
              Pilih SKU Spare Part
            </label>
            <select
              id={partSelectId}
              value={selectedId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedId(id);
                const found = parts.find((p) => p.id === id);
                if (found) setRawPrice(String(found.price));
                setErrorMsg(null);
              }}
              className="w-full min-h-[44px] sm:min-h-10 px-3 rounded-md border border-[#737A87] text-base sm:text-sm bg-white"
            >
              {parts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pb-2 text-xs text-[#525866]">
            Harga Saat Ini:{" "}
            <strong className="font-mono tabular-nums text-[#111318]">
              {currentPart ? formatRupiah(currentPart.price) : "-"}
            </strong>
          </div>

          <div>
            <label
              htmlFor={priceInputId}
              className="block text-xs font-semibold text-[#111318] mb-1"
            >
              Harga Baru (Rp)
            </label>
            <input
              id={priceInputId}
              type="text"
              value={rawPrice}
              aria-invalid={!!errorMsg}
              aria-describedby={errorMsg ? errId : undefined}
              onChange={(e) => {
                setRawPrice(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="235000"
              className={`min-h-[44px] sm:min-h-10 px-3 rounded-md border font-mono text-base sm:text-sm font-bold tabular-nums w-44 ${
                errorMsg ? "bg-[#FEF2F2] border-[#B42318]" : "border-[#737A87]"
              }`}
            />
          </div>

          <Button type="submit" variant="gold">
            Simpan Harga Baru
          </Button>
        </div>

        {errorMsg ? (
          <p
            id={errId}
            role="alert"
            className="text-xs font-bold text-[#912018] flex items-center gap-1.5"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />{" "}
            {errorMsg}
          </p>
        ) : (
          <p className="text-xs text-[#525866]">
            Masukkan angka nominal saja tanpa huruf atau tanda baca (contoh:
            235000).
          </p>
        )}

        {okMsg && (
          <div className="rounded-md bg-[#ECFDF5] border border-[#147236] p-3 text-xs font-semibold text-[#14532D] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{okMsg}</span>
          </div>
        )}
      </form>

      <div className="rounded-lg bg-white border border-[#D8DCE3] overflow-hidden min-w-0">
        <div className="px-5 py-4 border-b border-[#D8DCE3] flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-[#111318]">
            Log Riwayat Perubahan Harga (Otomatis Tercatat)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#ECEEF2] font-mono text-[11px] font-bold text-[#525866] uppercase">
              <tr>
                <th className="px-4 py-3 sticky left-0 z-10 bg-[#ECEEF2] whitespace-nowrap">
                  KODE SKU
                </th>
                <th className="px-4 py-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setSortDesc((s) => !s)}
                    className="inline-flex items-center gap-1 cursor-pointer min-h-[32px]"
                  >
                    WAKTU UBAH <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3">NAMA SPARE PART</th>
                <th className="px-4 py-3">HARGA LAMA</th>
                <th className="px-4 py-3">HARGA BARU</th>
                <th className="px-4 py-3">TREN</th>
                <th className="px-4 py-3">ADMIN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8DCE3]">
              {sortedHistories.map((h) => {
                const up = h.newPrice >= h.oldPrice;
                const diff = Math.abs(h.newPrice - h.oldPrice);
                return (
                  <tr key={h.id} className="hover:bg-[#F4F5F6]">
                    <td className="px-4 py-3 sticky left-0 z-10 bg-white font-mono font-semibold text-[#7C5A00] whitespace-nowrap">
                      {h.sparePart.sku}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#525866] tabular-nums whitespace-nowrap">
                      {formatDateTimeId(h.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#111318]">
                      {h.sparePart.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#525866] tabular-nums whitespace-nowrap">
                      {formatRupiah(h.oldPrice)}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums whitespace-nowrap">
                      {formatRupiah(h.newPrice)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-sm font-mono text-[11px] font-bold tabular-nums ${
                          up
                            ? "bg-[#FEF3C7] text-[#7C5A00]"
                            : "bg-[#ECFDF5] text-[#14532D]"
                        }`}
                      >
                        {up ? "↑ +" : "↓ -"}
                        {formatShortIdr(diff)} ({h.changePercent > 0 ? "+" : ""}
                        {h.changePercent}%)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#525866]">{h.branchLabel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
