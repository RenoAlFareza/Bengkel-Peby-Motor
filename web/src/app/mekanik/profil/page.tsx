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
  const [activeCount, setActiveCount] = useState(0);
  const [doneCount, setDoneCount] = useState(0);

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
      <div className="bg-[#101012] text-[#F4F4F5] px-5 py-6 flex items-center gap-4 border-b border-[#272A33]">
        <div className="w-14 h-14 rounded-md bg-[#E5C13B] text-[#101012] font-mono text-xl font-bold flex items-center justify-center shrink-0">
          {initials}
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">
            {me?.fullName || "Rian Saputra"}
          </h1>
          <p className="font-mono text-xs font-semibold text-[#E5C13B] tabular-nums">
            Mekanik · ID {me?.employeeCode || "MEK-DPK-04"}
          </p>
          <p className="text-xs text-[#9A9FA9]">
            {me?.branch?.name || "Peby Motor 1 Depok (Pusat)"}
          </p>
        </div>
      </div>

      <div className="px-4 space-y-4">
        <div className="grid grid-cols-3 gap-px bg-[#D8DCE3] border border-[#D8DCE3] rounded-lg overflow-hidden">
          <div className="bg-white p-3 text-center">
            <p className="font-mono text-xl font-bold text-[#7C5A00] tabular-nums">
              {activeCount}
            </p>
            <p className="text-[11px] text-[#525866]">Antrean Aktif</p>
          </div>
          <div className="bg-white p-3 text-center">
            <p className="font-mono text-xl font-bold text-[#14532D] tabular-nums">
              {doneCount}
            </p>
            <p className="text-[11px] text-[#525866]">Siap Diambil</p>
          </div>
          <div className="bg-white p-3 text-center">
            <p className="font-mono text-xl font-bold text-[#111318] tabular-nums">
              {activeCount + doneCount}
            </p>
            <p className="text-[11px] text-[#525866]">Total Order</p>
          </div>
        </div>

        <div className="rounded-lg bg-white border border-[#D8DCE3] p-4 space-y-3 text-xs">
          <p className="font-mono text-[11px] font-bold uppercase text-[#7C5A00]">
            JADWAL SHIFT &amp; PENUGASAN
          </p>
          <div className="flex justify-between gap-4">
            <span className="text-[#525866]">Cabang Penugasan</span>
            <span className="font-semibold text-right">
              {me?.branch?.name || "Peby Motor 1 Depok"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#525866]">Shift Kerja</span>
            <span className="font-mono font-semibold text-right tabular-nums">
              {me?.shiftLabel || "Shift Pagi · 08.00 – 17.00 WIB"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#525866]">Status Hadir</span>
            <span className="font-semibold text-[#14532D]">Aktif Bertugas</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#525866]">Spesialisasi</span>
            <span className="font-semibold text-right">
              {me?.specialization || "CVT Racing, Injeksi, Tune Up"}
            </span>
          </div>
        </div>

        <Button
          variant="danger"
          fullWidth
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" aria-hidden="true" /> Keluar Akun
        </Button>
      </div>
    </div>
  );
}
