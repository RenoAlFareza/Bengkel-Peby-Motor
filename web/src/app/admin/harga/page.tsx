"use client";

import React, { useEffect, useState } from "react";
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
        <h1 className="font-heading text-2xl font-bold">
          Kelola Harga Spare Part &amp; Log Riwayat
        </h1>
        <p className="text-sm text-[#6B7280]">
          Setiap perubahan harga jual otomatis dicatat ke log riwayat (harga
          lama, harga baru, persentase &amp; waktu ubah).
        </p>
      </div>

      {/* Quick Price Edit Card */}
      <form
        onSubmit={handleSavePrice}
        className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3"
      >
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#856100]">
          EDIT CEPAT HARGA JUAL SPARE PART
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <select
            value={selectedId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedId(id);
              const found = parts.find((p) => p.id === id);
              if (found) setRawPrice(String(found.price));
              setErrorMsg(null);
            }}
            className="h-10 px-3 rounded-lg border border-[#D1D5DB] text-sm bg-white min-w-64"
          >
            {parts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.sku} — {p.name}
              </option>
            ))}
          </select>

          <span className="text-xs text-[#4B5563]">
            Harga Saat Ini:{" "}
            <strong>
              {currentPart ? formatRupiah(currentPart.price) : "-"}
            </strong>
          </span>

          <input
            type="text"
            value={rawPrice}
            onChange={(e) => {
              setRawPrice(e.target.value);
              setErrorMsg(null);
            }}
            placeholder="235000"
            className={`h-10 px-3 rounded-lg border text-sm font-bold w-40 ${
              errorMsg ? "bg-[#FEF2F2] border-[#B42318]" : "border-[#E5C13B]"
            }`}
          />

          <Button type="submit" variant="gold">
            Simpan Harga Baru
          </Button>
        </div>

        {errorMsg ? (
          <p className="text-xs font-bold text-[#B42318] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> {errorMsg}
          </p>
        ) : (
          <p className="text-xs text-[#6B7280]">
            Masukkan angka nominal saja tanpa huruf atau tanda baca (contoh:
            235000).
          </p>
        )}

        {okMsg && (
          <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-xs font-semibold text-[#047857] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{okMsg}</span>
          </div>
        )}
      </form>

      {/* Log Riwayat Table */}
      <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold">
            Log Riwayat Perubahan Harga (Otomatis Tercatat)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F3F4F6] text-[11px] font-bold text-[#4B5563] uppercase">
              <tr>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setSortDesc((s) => !s)}
                    className="inline-flex items-center gap-1 cursor-pointer"
                  >
                    WAKTU UBAH <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3">KODE SKU</th>
                <th className="px-4 py-3">NAMA SPARE PART</th>
                <th className="px-4 py-3">HARGA LAMA</th>
                <th className="px-4 py-3">HARGA BARU</th>
                <th className="px-4 py-3">TREN</th>
                <th className="px-4 py-3">ADMIN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {sortedHistories.map((h) => {
                const up = h.newPrice >= h.oldPrice;
                const diff = Math.abs(h.newPrice - h.oldPrice);
                return (
                  <tr key={h.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3 text-[#6B7280]">
                      {formatDateTimeId(h.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#856100]">
                      {h.sparePart.sku}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {h.sparePart.name}
                    </td>
                    <td className="px-4 py-3 text-[#6B7280]">
                      {formatRupiah(h.oldPrice)}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatRupiah(h.newPrice)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          up
                            ? "bg-[#FEF3C7] text-[#92400E]"
                            : "bg-[#ECFDF5] text-[#047857]"
                        }`}
                      >
                        {up ? "↑ +" : "↓ -"}
                        {formatShortIdr(diff)} ({h.changePercent > 0 ? "+" : ""}
                        {h.changePercent}%)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#4B5563]">
                      {h.branchLabel}
                    </td>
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
