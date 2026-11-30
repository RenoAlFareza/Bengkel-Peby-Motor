"use client";

import React, { useEffect, useId, useState } from "react";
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
  const notesId = useId();
  const partSelectId = useId();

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
      <div className="bg-[#101012] text-[#F4F4F5] px-5 pt-6 pb-5 space-y-1 border-b border-[#272A33]">
        <p className="font-mono text-[11px] font-bold tracking-[0.06em] uppercase text-[#E5C13B]">
          MEKANIK WORKBENCH · {branchName.toUpperCase()}
        </p>
        <h1 className="font-heading text-2xl font-bold">Halo, {userName}</h1>
        <p className="font-mono text-xs text-[#9A9FA9] tabular-nums">
          {orders.filter((o) => o.status !== "SIAP_DIAMBIL").length} Motor
          antrean aktif hari ini
        </p>
      </div>

      <div className="px-4 space-y-3.5">
        {banner && (
          <div className="rounded-md bg-[#ECFDF5] border border-[#147236] p-3 text-xs font-semibold text-[#14532D] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{banner}</span>
          </div>
        )}

        <Link
          href={`/mekanik/riwayat${
            current ? `?plate=${encodeURIComponent(current.motor.plateNumber)}` : ""
          }`}
          className="flex items-center gap-2.5 px-3.5 min-h-[44px] rounded-md bg-white border border-[#737A87] text-xs font-medium text-[#111318] hover:border-[#7C5A00]"
        >
          <Search className="w-4 h-4 text-[#525866]" aria-hidden="true" />
          <span>
            Cari riwayat servis plat (
            <span className="font-mono font-semibold">
              {current?.motor.plateNumber || "B 4821 KXY"}
            </span>
            )
          </span>
        </Link>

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
              className={`px-3.5 min-h-[44px] rounded-md font-mono text-xs font-bold whitespace-nowrap border transition-[background-color,color] duration-150 cursor-pointer ${
                idx === activeIdx
                  ? "bg-[#101012] text-[#E5C13B] border-[#101012]"
                  : "bg-white text-[#111318] border-[#737A87]"
              }`}
            >
              {ord.motor.plateNumber}
            </button>
          ))}
        </div>

        {current && (
          <div
            className={`rounded-lg bg-white border p-4 space-y-4 ${
              current.status === "QC" || current.status === "SIAP_DIAMBIL"
                ? "border-[#147236]"
                : "border-[#D9B126]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ECEEF2]">
              <span className="font-mono text-lg font-bold text-[#7C5A00] tabular-nums">
                {current.motor.plateNumber}
              </span>
              <StatusBadge status={current.status} />
            </div>

            <div>
              <p className="font-heading text-sm font-bold text-[#111318]">
                {current.motor.vehicleType} · {current.motor.customer.name}
              </p>
              <p className="font-mono text-xs text-[#525866] tabular-nums mt-0.5">
                Resi: {current.receiptNo}
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor={notesId}
                className="block text-xs font-bold text-[#111318]"
              >
                Catatan Keluhan / Temuan Kerusakan:
              </label>
              <textarea
                id={notesId}
                rows={3}
                value={damageDraft}
                onChange={(e) => setDamageDraft(e.target.value)}
                className="w-full p-3 rounded-md bg-[#F4F5F6] border border-[#737A87] text-base sm:text-xs text-[#111318]"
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
                  className="flex items-center justify-between text-xs bg-[#F4F5F6] border border-[#D8DCE3] px-3 py-2 rounded-md"
                >
                  <span className="font-medium text-[#111318]">
                    {p.nameSnapshot}{" "}
                    <span className="font-mono tabular-nums">({p.qty}×)</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Hapus ${p.nameSnapshot}`}
                    onClick={() => handleRemovePart(p.id)}
                    className="text-[#B42318] min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
              <div className="flex gap-2 items-end">
                <div className="flex-1 min-w-0">
                  <label htmlFor={partSelectId} className="sr-only">
                    Pilih Spare Part Cabang
                  </label>
                  <select
                    id={partSelectId}
                    value={addPartId}
                    onChange={(e) => setAddPartId(e.target.value)}
                    className="w-full min-h-[44px] px-2.5 rounded-md border border-[#737A87] text-base sm:text-xs bg-white"
                  >
                    {availableParts.map((ap) => (
                      <option key={ap.id} value={ap.id}>
                        {ap.name} (Stok: {ap.qty})
                      </option>
                    ))}
                  </select>
                </div>
                <Button variant="outline" size="sm" onClick={handleAddPart}>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Tambah
                </Button>
              </div>
              {errMsg && (
                <p role="alert" className="text-xs font-bold text-[#912018]">
                  {errMsg}
                </p>
              )}
            </div>

            <div className="pt-2 space-y-2">
              <p className="font-mono text-[11px] font-bold uppercase text-[#7C5A00]">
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
