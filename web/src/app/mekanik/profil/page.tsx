"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface MeData {
  fullName: string;
  employeeCode: string;
  shiftLabel: string;
  specialization: string | null;
  branch: { name: string } | null;
}

export default function MekanikProfilPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeData | null>(null);
  const [activeCount, setActiveCount] = useState(3);
  const [doneCount, setDoneCount] = useState(3);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setMe(d.user);
      });
    fetch("/api/services")
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (Array.isArray(s?.orders)) {
          setActiveCount(
            s.orders.filter(
              (o: { status: string }) => o.status !== "SIAP_DIAMBIL"
            ).length
          );
          setDoneCount(
            s.orders.filter(
              (o: { status: string }) => o.status === "SIAP_DIAMBIL"
            ).length
          );
        }
      });
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const initials = (me?.fullName || "RS")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-4">
      <div className="bg-[#121317] text-white px-5 py-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#E5C13B] text-[#111318] font-heading text-xl font-bold flex items-center justify-center shrink-0">
          {initials}
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">
            {me?.fullName || "Rian Saputra"}
          </h1>
          <p className="text-xs font-medium text-[#E5C13B]">
            Mekanik • ID {me?.employeeCode || "MEK-DPK-04"}
          </p>
          <p className="text-xs text-[#9CA3AF]">
            {me?.branch?.name || "Peby Motor 1 Depok (Pusat)"}
          </p>
        </div>
      </div>

      <div className="px-4 space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-white border border-[#E5E7EB] p-3 text-center">
            <p className="font-heading text-xl font-bold text-[#856100]">
              {activeCount}
            </p>
            <p className="text-[11px] text-[#6B7280]">Antrean Aktif</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5E7EB] p-3 text-center">
            <p className="font-heading text-xl font-bold text-[#047857]">
              {doneCount}
            </p>
            <p className="text-[11px] text-[#6B7280]">Selesai</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5E7EB] p-3 text-center">
            <p className="font-heading text-xl font-bold text-[#1D4ED8]">
              48 mnt
            </p>
            <p className="text-[11px] text-[#6B7280]">Rata-rata</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3 text-xs">
          <p className="text-[11px] font-bold uppercase text-[#856100]">
            JADWAL SHIFT &amp; PENUGASAN
          </p>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Cabang Penugasan</span>
            <span className="font-semibold">
              {me?.branch?.name || "Peby Motor 1 Depok"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Shift Kerja</span>
            <span className="font-semibold">
              {me?.shiftLabel || "Shift Pagi • 08.00 – 17.00 WIB"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Status Hadir</span>
            <span className="font-semibold text-[#047857]">● Aktif Bertugas</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#6B7280]">Spesialisasi</span>
            <span className="font-semibold text-right">
              {me?.specialization || "CVT Racing, Injeksi, Tune Up"}
            </span>
          </div>
        </div>

        <Button
          variant="outline"
          fullWidth
          onClick={handleLogout}
          className="border-[#FCA5A5] bg-[#FEF2F2] text-[#B42318]"
        >
          <LogOut className="w-4 h-4" /> Keluar Akun
        </Button>
      </div>
    </div>
  );
}
