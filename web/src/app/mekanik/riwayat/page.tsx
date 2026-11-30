"use client";

import React, { useEffect, useId, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatDateId, formatRupiah } from "@/lib/format";

interface HistoryResult {
  found: boolean;
  plateNumber: string;
  message: string | null;
  motor: { vehicleType: string; customerName: string } | null;
  history: Array<{
    id: string;
    receiptNo: string;
    enteredAt: string;
    damageNotes: string;
    complaint: string;
    totalCost: number;
    branch: { name: string };
    mechanic: { fullName: string } | null;
  }>;
}

export default function MekanikRiwayatPlatPage() {
  const plateInputId = useId();
  const [plate, setPlate] = useState("B 4821 KXY");
  const [result, setResult] = useState<HistoryResult | null>(null);

  const searchPlate = async (target: string) => {
    const res = await fetch(
      `/api/services/history?plate=${encodeURIComponent(target)}`
    );
    if (res.ok) {
      setResult(await res.json());
    }
  };

  useEffect(() => {
    searchPlate("B 4821 KXY");
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchPlate(plate);
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#101012] text-[#F4F4F5] px-5 pt-6 pb-5 space-y-1 border-b border-[#272A33]">
        <p className="font-mono text-[11px] font-bold tracking-[0.06em] uppercase text-[#E5C13B]">
          RIWAYAT SERVIS KENDARAAN
        </p>
        <h1 className="font-heading text-2xl font-bold">
          Cek Rekam Plat Nomor
        </h1>
        <p className="text-xs text-[#9A9FA9]">
          Pencarian instan histori perbaikan, keluhan &amp; pergantian spare part
        </p>
      </div>

      <div className="px-4 space-y-3.5">
        <form onSubmit={handleSubmit} className="space-y-1.5">
          <label
            htmlFor={plateInputId}
            className="block text-[11px] font-semibold text-[#525866]"
          >
            Nomor Plat Kendaraan
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#525866] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id={plateInputId}
                type="text"
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                className="w-full min-h-[44px] pl-9 pr-3 rounded-md bg-white border border-[#737A87] font-mono text-base sm:text-sm font-semibold uppercase"
              />
            </div>
            <Button type="submit" variant="gold" size="lg">
              Cari
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap gap-2">
          {["B 4821 KXY", "B 6188 VTR", "B 9999 NEW"].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setPlate(chip);
                searchPlate(chip);
              }}
              className={`px-3.5 min-h-[44px] sm:min-h-9 rounded-md font-mono text-xs font-bold border transition-[background-color,color] duration-150 cursor-pointer ${
                plate.toUpperCase() === chip
                  ? "bg-[#101012] text-[#E5C13B] border-[#101012]"
                  : "bg-white text-[#111318] border-[#737A87]"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        {result && !result.found && (
          <div className="rounded-lg bg-white border border-[#737A87] p-6 text-center space-y-2">
            <p className="font-heading text-base font-bold text-[#111318]">
              {result.message || "Pelanggan baru, riwayat kosong"}
            </p>
            <p className="text-xs text-[#525866]">
              Plat nomor{" "}
              <span className="font-mono font-semibold">
                {result.plateNumber}
              </span>{" "}
              belum pernah tercatat servis di sistem. Siap mencatat servis
              kunjungan pertama.
            </p>
          </div>
        )}

        {result && result.found && result.motor && (
          <div className="space-y-3">
            <div className="rounded-lg bg-[#FEF8E2] border border-[#D9B126] p-4 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-lg font-bold text-[#7C5A00] tabular-nums">
                  {result.plateNumber}
                </span>
                <span className="px-2.5 py-0.5 rounded-sm bg-[#ECFDF5] border border-[#147236]/40 text-[#14532D] font-mono text-xs font-bold tabular-nums">
                  {result.history.length}x Kunjungan
                </span>
              </div>
              <p className="text-xs font-semibold text-[#111318]">
                {result.motor.vehicleType} · {result.motor.customerName}
              </p>
            </div>

            {result.history.map((h) => (
              <div
                key={h.id}
                className="rounded-lg bg-white border border-[#D8DCE3] p-4 space-y-1 text-xs"
              >
                <p className="font-mono font-bold text-[#7C5A00] tabular-nums">
                  {formatDateId(h.enteredAt)} · {h.branch.name}
                </p>
                <p className="font-semibold text-[#111318]">
                  {h.damageNotes || h.complaint}
                </p>
                <p className="font-mono text-[#525866] tabular-nums">
                  Mekanik: {h.mechanic?.fullName || "-"} ·{" "}
                  {formatRupiah(h.totalCost)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
