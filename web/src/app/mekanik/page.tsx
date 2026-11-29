"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Plus, Search, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface MekanikOrder {
  id: string;
  receiptNo: string;
  complaint: string;
  damageNotes: string;
  status: "ANTREAN" | "INSPEKSI" | "DIKERJAKAN" | "QC" | "SIAP_DIAMBIL";
  motor: { plateNumber: string; vehicleType: string; customer: { name: string } };
  parts: Array<{ id: string; nameSnapshot: string; qty: number }>;
}

export default function MekanikWorkbenchPage() {
  const [userName, setUserName] = useState("Rian Saputra");
  const [branchName, setBranchName] = useState("Cabang 1 Depok");
  const [orders, setOrders] = useState<MekanikOrder[]>([]);
  const [availableParts, setAvailableParts] = useState<
    Array<{ id: string; sku: string; name: string; qty: number }>
  >([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [damageDraft, setDamageDraft] = useState("");
  const [addPartId, setAddPartId] = useState("");
  const [banner, setBanner] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const loadData = async (keepId?: string) => {
    const [meRes, srvRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/services"),
    ]);
    if (meRes.ok) {
      const m = await meRes.json();
      if (m?.user) {
        setUserName(m.user.fullName);
        if (m.user.branch?.name) setBranchName(m.user.branch.name);
      }
    }
    if (srvRes.ok) {
      const s = await srvRes.json();
      const list: MekanikOrder[] = s.orders || [];
      setOrders(list);
      setAvailableParts(s.availableParts || []);
      if (s.availableParts?.length > 0 && !addPartId) {
        setAddPartId(s.availableParts[0].id);
      }
      const idx = keepId ? list.findIndex((o) => o.id === keepId) : 0;
      const pickedIdx = idx >= 0 ? idx : 0;
      setActiveIdx(pickedIdx);
      if (list[pickedIdx]) {
        setDamageDraft(list[pickedIdx].damageNotes || list[pickedIdx].complaint);
      }
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = orders[activeIdx];

  const handleSaveNotes = async () => {
    if (!current) return;
    setBanner(null);
    setErrMsg(null);
    const res = await fetch(`/api/services/${current.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ damageNotes: damageDraft }),
    });
    if (res.ok) {
      setBanner("Catatan kerusakan berhasil disimpan.");
      await loadData(current.id);
    }
  };

  const handleStatusChange = async (nextStatus: MekanikOrder["status"]) => {
    if (!current) return;
    setBanner(null);
    setErrMsg(null);
    const res = await fetch(`/api/services/${current.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setBanner(
        `Status ${current.motor.plateNumber} diperbarui ke ${nextStatus} — otomatis terlihat di Cek Status Customer.`
      );
      await loadData(current.id);
    }
  };

  const handleAddPart = async () => {
    if (!current || !addPartId) return;
    setErrMsg(null);
    const res = await fetch(`/api/services/${current.id}/parts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sparePartId: addPartId, qty: 1 }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrMsg(data.error || "Stok tidak mencukupi");
      return;
    }
    setBanner("Spare part ditambahkan & stok cabang terpotong.");
    await loadData(current.id);
  };

  const handleRemovePart = async (orderPartId: string) => {
    if (!current) return;
    const res = await fetch(
      `/api/services/${current.id}/parts?orderPartId=${encodeURIComponent(
        orderPartId
      )}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setBanner("Spare part dihapus & stok dikembalikan.");
      await loadData(current.id);
    }
  };

  return (
    <div className="space-y-4">
      {/* Dark Header */}
      <div className="bg-[#121317] text-white px-5 pt-6 pb-5 space-y-1">
        <p className="text-[11px] font-bold tracking-wider uppercase text-[#E5C13B]">
          MEKANIK WORKBENCH • {branchName.toUpperCase()}
        </p>
        <h1 className="font-heading text-2xl font-bold">Halo, {userName}</h1>
        <p className="text-xs text-[#9CA3AF]">
          {orders.filter((o) => o.status !== "SIAP_DIAMBIL").length} Motor
          antrean aktif hari ini
        </p>
      </div>

      <div className="px-4 space-y-3.5">
        {banner && (
          <div className="rounded-xl bg-[#ECFDF5] border border-[#16A34A] p-3 text-xs font-semibold text-[#047857] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{banner}</span>
          </div>
        )}

        {/* Quick Search Link to Riwayat Plat */}
        <Link
          href={`/mekanik/riwayat${
            current ? `?plate=${encodeURIComponent(current.motor.plateNumber)}` : ""
          }`}
          className="flex items-center gap-2.5 px-3.5 h-11 rounded-xl bg-white border border-[#D1D5DB] text-xs text-[#6B7280]"
        >
          <Search className="w-4 h-4" />
          <span>
            Cari riwayat servis by plat nomor (
            {current?.motor.plateNumber || "B 4821 KXY"})
          </span>
        </Link>

        {/* Queue Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {orders.map((ord, idx) => (
            <button
              key={ord.id}
              type="button"
              onClick={() => {
                setActiveIdx(idx);
                setDamageDraft(ord.damageNotes || ord.complaint);
                setBanner(null);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border cursor-pointer ${
                idx === activeIdx
                  ? "bg-[#111318] text-[#E5C13B] border-[#111318]"
                  : "bg-white text-[#4B5563] border-[#D1D5DB]"
              }`}
            >
              {ord.motor.plateNumber}
            </button>
          ))}
        </div>

        {/* Active Card */}
        {current && (
          <div
            className={`rounded-2xl bg-white border-[1.5px] p-4 space-y-4 ${
              current.status === "QC" || current.status === "SIAP_DIAMBIL"
                ? "border-[#16A34A]"
                : "border-[#E5C13B]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-xl font-bold text-[#856100]">
                {current.motor.plateNumber}
              </span>
              <StatusBadge status={current.status} />
            </div>

            <div>
              <p className="font-heading text-sm font-bold text-[#111318]">
                {current.motor.vehicleType} • {current.motor.customer.name}
              </p>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Resi: {current.receiptNo}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111318]">
                Catatan Keluhan / Temuan Kerusakan:
              </label>
              <textarea
                rows={3}
                value={damageDraft}
                onChange={(e) => setDamageDraft(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] text-xs text-[#111318]"
              />
              <Button variant="outline" size="sm" onClick={handleSaveNotes}>
                Simpan Catatan
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#111318]">
                Spare Part Diperlukan:
              </p>
              {current.parts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-xs bg-[#F9FAFB] px-3 py-2 rounded-lg"
                >
                  <span>
                    • {p.nameSnapshot} ({p.qty}×)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemovePart(p.id)}
                    className="text-[#B42318]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <div className="flex gap-2">
                <select
                  value={addPartId}
                  onChange={(e) => setAddPartId(e.target.value)}
                  className="flex-1 h-9 px-2.5 rounded-lg border border-[#D1D5DB] text-xs bg-white"
                >
                  {availableParts.map((ap) => (
                    <option key={ap.id} value={ap.id}>
                      {ap.name} (Stok: {ap.qty})
                    </option>
                  ))}
                </select>
                <Button variant="outline" size="sm" onClick={handleAddPart}>
                  <Plus className="w-3.5 h-3.5" /> Tambah
                </Button>
              </div>
              {errMsg && (
                <p className="text-xs font-bold text-[#B42318]">{errMsg}</p>
              )}
            </div>

            <div className="pt-2 space-y-2">
              <p className="text-[11px] font-bold uppercase text-[#856100]">
                PERBARUI STATUS PENGERJAAN (5 TAHAP):
              </p>
              {current.status !== "QC" && current.status !== "SIAP_DIAMBIL" && (
                <Button
                  variant="gold"
                  fullWidth
                  onClick={() => handleStatusChange("QC")}
                >
                  Lanjut ke Tahap 4: Quality Check →
                </Button>
              )}
              {current.status !== "SIAP_DIAMBIL" && (
                <Button
                  variant="dark"
                  fullWidth
                  onClick={() => handleStatusChange("SIAP_DIAMBIL")}
                >
                  Tandai Tahap 5: Siap Diambil ✓
                </Button>
              )}
              {current.status === "QC" && (
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => handleStatusChange("DIKERJAKAN")}
                >
                  ← Kembali ke Sedang Dikerjakan
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
