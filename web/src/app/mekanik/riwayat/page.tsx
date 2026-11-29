"use client";

import React, { useEffect, useState } from "react";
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
      <div className="bg-[#121317] text-white px-5 pt-6 pb-5 space-y-1">
        <p className="text-[11px] font-bold tracking-wider uppercase text-[#E5C13B]">
          RIWAYAT SERVIS KENDARAAN
        </p>
        <h1 className="font-heading text-2xl font-bold">
          Cek Rekam Plat Nomor
        </h1>
        <p className="text-xs text-[#9CA3AF]">
          Pencarian instan histori perbaikan, keluhan &amp; pergantian spare part
        </p>
      </div>

      <div className="px-4 space-y-3.5">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              className="w-full h-11 pl-9 pr-3 rounded-xl bg-white border border-[#D1D5DB] text-sm font-semibold uppercase"
            />
          </div>
          <Button type="submit" variant="gold">
            Cari
          </Button>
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
              className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                plate.toUpperCase() === chip
                  ? "bg-[#111318] text-[#E5C13B] border-[#111318]"
                  : "bg-white text-[#4B5563] border-[#D1D5DB]"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        {result && !result.found && (
          <div className="rounded-2xl bg-[#EFF6FF] border border-[#93C5FD] p-6 text-center space-y-2">
            <p className="font-heading text-base font-bold text-[#1D4ED8]">
              {result.message || "Pelanggan baru, riwayat kosong"}
            </p>
            <p className="text-xs text-[#1E40AF]">
              Plat nomor {result.plateNumber} belum pernah tercatat servis di
              sistem. Siap mencatat servis kunjungan pertama.
            </p>
          </div>
        )}

        {result && result.found && result.motor && (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#FDF8E6] border border-[#E5C13B] p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-heading text-lg font-bold text-[#856100]">
                  {result.plateNumber}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] text-xs font-bold">
                  {result.history.length}x Kunjungan
                </span>
              </div>
              <p className="text-xs font-semibold text-[#111318]">
                {result.motor.vehicleType} • {result.motor.customerName}
              </p>
            </div>

            {result.history.map((h) => (
              <div
                key={h.id}
                className="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-1 text-xs"
              >
                <p className="font-bold text-[#856100]">
                  {formatDateId(h.enteredAt)} • {h.branch.name}
                </p>
                <p className="font-semibold text-[#111318]">
                  {h.damageNotes || h.complaint}
                </p>
                <p className="text-[#6B7280]">
                  Mekanik: {h.mechanic?.fullName || "-"} •{" "}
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
