"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  AlertTriangle,
  CheckCircle2,
  History,
  MessageCircle,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ServiceStepper } from "@/components/ui/ServiceStepper";
import { formatDateId, formatRupiah } from "@/lib/format";
import { buildReceiptShareMessage, buildWhatsAppLink } from "@/lib/whatsapp";

interface ServiceOrderFull {
  id: string;
  receiptNo: string;
  complaint: string;
  damageNotes: string;
  status: "ANTREAN" | "INSPEKSI" | "DIKERJAKAN" | "QC" | "SIAP_DIAMBIL";
  laborFee: number;
  totalCost: number;
  enteredAt: string;
  branch: { id: string; code: string; name: string };
  motor: { plateNumber: string; vehicleType: string; customer: { name: string } };
  mechanic: { id: string; fullName: string } | null;
  parts: Array<{
    id: string;
    sparePartId: string;
    nameSnapshot: string;
    qty: number;
    lineTotal: number;
  }>;
}

interface PlateHistoryResult {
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

export default function AdminManajemenServisPage() {
  const [branchName, setBranchName] = useState("Cabang 1 Depok");
  const [orders, setOrders] = useState<ServiceOrderFull[]>([]);
  const [mechanics, setMechanics] = useState<Array<{ id: string; fullName: string }>>([]);
  const [availableParts, setAvailableParts] = useState<
    Array<{ id: string; sku: string; name: string; price: number; qty: number }>
  >([]);
  const [selected, setSelected] = useState<ServiceOrderFull | null>(null);

  // Registration quick form
  const [regForm, setRegForm] = useState({
    customerName: "",
    plateNumber: "",
    vehicleType: "",
    complaint: "",
  });
  const [regError, setRegError] = useState<string | null>(null);
  const [createdQrOrder, setCreatedQrOrder] = useState<ServiceOrderFull | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  // Edit active order
  const [complaintDraft, setComplaintDraft] = useState("");
  const [damageDraft, setDamageDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState<ServiceOrderFull["status"]>("ANTREAN");
  const [mechDraft, setMechDraft] = useState("");
  const [addPartId, setAddPartId] = useState("");
  const [detailMsg, setDetailMsg] = useState<string | null>(null);
  const [detailErr, setDetailErr] = useState<string | null>(null);

  // Plate history modal
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyData, setHistoryData] = useState<PlateHistoryResult | null>(null);

  const loadServices = async (preserveId?: string) => {
    const res = await fetch("/api/services");
    if (res.ok) {
      const data = await res.json();
      setBranchName(data.branch?.name || branchName);
      setOrders(data.orders || []);
      setMechanics(data.mechanics || []);
      setAvailableParts(data.availableParts || []);
      if (data.availableParts?.length > 0 && !addPartId) {
        setAddPartId(data.availableParts[0].id);
      }
      const pickId = preserveId || selected?.id;
      const target =
        data.orders.find((o: ServiceOrderFull) => o.id === pickId) ||
        data.orders[0] ||
        null;
      if (target) {
        selectOrder(target);
      }
    }
  };

  const selectOrder = (ord: ServiceOrderFull) => {
    setSelected(ord);
    setComplaintDraft(ord.complaint);
    setDamageDraft(ord.damageNotes);
    setStatusDraft(ord.status);
    setMechDraft(ord.mechanic?.id || "");
    setDetailMsg(null);
    setDetailErr(null);
  };

  useEffect(() => {
    loadServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(regForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setRegError(data.error || "Gagal mendaftarkan servis.");
      return;
    }

    const created: ServiceOrderFull = data.order;
    const baseUrl =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const qrImg = await QRCode.toDataURL(
      `${baseUrl}/cek-status?q=${encodeURIComponent(created.receiptNo)}`
    );
    setQrDataUrl(qrImg);
    setCreatedQrOrder(created);
    setRegForm({ customerName: "", plateNumber: "", vehicleType: "", complaint: "" });
    await loadServices(created.id);
  };

  const handleSaveNotesAndStatus = async () => {
    if (!selected) return;
    setDetailMsg(null);
    setDetailErr(null);
    const res = await fetch(`/api/services/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        complaint: complaintDraft,
        damageNotes: damageDraft,
        status: statusDraft,
        mechanicId: mechDraft || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDetailErr(data.error || "Gagal memperbarui data servis");
      return;
    }
    setDetailMsg("Catatan kerusakan & status pengerjaan berhasil disimpan.");
    await loadServices(selected.id);
  };

  const handleAddPart = async () => {
    if (!selected || !addPartId) return;
    setDetailErr(null);
    setDetailMsg(null);
    const res = await fetch(`/api/services/${selected.id}/parts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sparePartId: addPartId, qty: 1 }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDetailErr(data.error || "Stok tidak mencukupi");
      return;
    }
    setDetailMsg("Spare part ditambahkan & stok cabang otomatis terpotong.");
    await loadServices(selected.id);
  };

  const handleRemovePart = async (orderPartId: string) => {
    if (!selected) return;
    setDetailErr(null);
    const res = await fetch(
      `/api/services/${selected.id}/parts?orderPartId=${encodeURIComponent(
        orderPartId
      )}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setDetailMsg("Spare part dihapus & stok cabang otomatis dikembalikan.");
      await loadServices(selected.id);
    }
  };

  const openHistoryModal = async (plate: string) => {
    const res = await fetch(
      `/api/services/history?plate=${encodeURIComponent(plate)}`
    );
    if (res.ok) {
      setHistoryData(await res.json());
      setHistoryModalOpen(true);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">
          Manajemen Servis Motor — {branchName}
        </h1>
        <p className="text-sm text-[#6B7280]">
          Pendaftaran resi + QR Code, antrean aktif, riwayat plat nomor, catatan
          keluhan &amp; kerusakan, serta update status 5 tahap.
        </p>
      </div>

      {/* Registration Strip */}
      <form
        onSubmit={handleRegister}
        className="rounded-2xl bg-white border border-[#E5C13B] p-4 space-y-3 no-print"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Nama Customer *"
            value={regForm.customerName}
            onChange={(e) =>
              setRegForm((f) => ({ ...f, customerName: e.target.value }))
            }
            className="h-10 px-3 rounded-lg border border-[#D1D5DB] text-xs"
          />
          <input
            type="text"
            required
            placeholder="Plat Nomor (cth: B 3912 EFG) *"
            value={regForm.plateNumber}
            onChange={(e) =>
              setRegForm((f) => ({ ...f, plateNumber: e.target.value }))
            }
            className="h-10 px-3 rounded-lg border border-[#D1D5DB] text-xs uppercase"
          />
          <input
            type="text"
            required
            placeholder="Tipe Motor (cth: Honda Beat) *"
            value={regForm.vehicleType}
            onChange={(e) =>
              setRegForm((f) => ({ ...f, vehicleType: e.target.value }))
            }
            className="h-10 px-3 rounded-lg border border-[#D1D5DB] text-xs"
          />
          <input
            type="text"
            placeholder="Keluhan Awal Customer"
            value={regForm.complaint}
            onChange={(e) =>
              setRegForm((f) => ({ ...f, complaint: e.target.value }))
            }
            className="h-10 px-3 rounded-lg border border-[#D1D5DB] text-xs"
          />
          <Button type="submit" variant="dark">
            Daftarkan &amp; Buat No. Resi
          </Button>
        </div>
        {regError && (
          <p className="text-xs font-bold text-[#B42318] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> {regError}
          </p>
        )}
      </form>

      {/* Queue + Detail */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-heading text-base font-bold">
            Antrean &amp; Servis Cabang ({orders.length} Unit)
          </h2>
          {orders.map((ord) => {
            const isSel = selected?.id === ord.id;
            return (
              <button
                key={ord.id}
                type="button"
                onClick={() => selectOrder(ord)}
                className={`w-full text-left rounded-xl p-4 border transition-all cursor-pointer space-y-1.5 ${
                  isSel
                    ? "bg-[#FDF8E6] border-[#E5C13B]"
                    : "bg-white border-[#E5E7EB] hover:border-[#D1D5DB]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#856100]">
                    {ord.receiptNo} • {ord.motor.plateNumber}
                  </span>
                  <StatusBadge status={ord.status} />
                </div>
                <p className="font-heading text-sm font-bold text-[#111318]">
                  {ord.motor.vehicleType} — {ord.motor.customer.name}
                </p>
                <p className="text-xs text-[#6B7280]">
                  Mekanik: {ord.mechanic?.fullName || "Menunggu Mekanik"} •{" "}
                  {formatRupiah(ord.totalCost)}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right Detail Editor */}
        {selected && (
          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#856100]">
                  {selected.receiptNo} • {selected.motor.plateNumber}
                </p>
                <h2 className="font-heading text-xl font-bold">
                  {selected.motor.vehicleType} — {selected.motor.customer.name}
                </h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openHistoryModal(selected.motor.plateNumber)}
              >
                <History className="w-3.5 h-3.5" /> Lihat Riwayat Plat
              </Button>
            </div>

            <ServiceStepper currentStatus={statusDraft} dark={false} />

            {/* Separate Keluhan & Kerusakan (SKPL Class Servis + UC #30) */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">
                  Keluhan Awal Customer
                </label>
                <textarea
                  rows={2}
                  value={complaintDraft}
                  onChange={(e) => setComplaintDraft(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#D1D5DB] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">
                  Kerusakan / Hasil Pengecekan Teknis
                </label>
                <textarea
                  rows={2}
                  value={damageDraft}
                  onChange={(e) => setDamageDraft(e.target.value)}
                  placeholder="Catat temuan kerusakan komponen..."
                  className="w-full p-2.5 rounded-lg border border-[#D1D5DB] text-xs"
                />
              </div>
            </div>

            {/* Spare Part Terhubung Stok Cabang */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#111318]">
                Rencana &amp; Pemakaian Spare Part (Terhubung Stok Cabang)
              </p>
              <div className="space-y-2">
                {selected.parts.map((pt) => (
                  <div
                    key={pt.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] text-xs"
                  >
                    <span className="font-medium">
                      {pt.qty}× {pt.nameSnapshot}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-[#856100]">
                        {formatRupiah(pt.lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePart(pt.id)}
                        className="text-[#B42318] hover:underline cursor-pointer"
                        title="Hapus & kembalikan stok"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <select
                  value={addPartId}
                  onChange={(e) => setAddPartId(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg border border-[#D1D5DB] text-xs bg-white"
                >
                  {availableParts.map((ap) => (
                    <option key={ap.id} value={ap.id}>
                      {ap.sku} — {ap.name} (Stok: {ap.qty} •{" "}
                      {formatRupiah(ap.price)})
                    </option>
                  ))}
                </select>
                <Button variant="outline" size="sm" onClick={handleAddPart}>
                  <Plus className="w-3.5 h-3.5" /> Tambah Part
                </Button>
              </div>
            </div>

            {/* Status & Mechanic Controls */}
            <div className="grid sm:grid-cols-3 gap-3 pt-3 border-t border-[#E5E7EB]">
              <select
                value={mechDraft}
                onChange={(e) => setMechDraft(e.target.value)}
                className="h-10 px-3 rounded-lg border border-[#D1D5DB] text-xs bg-white"
              >
                <option value="">-- Pilih Mekanik --</option>
                {mechanics.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName}
                  </option>
                ))}
              </select>

              <select
                value={statusDraft}
                onChange={(e) =>
                  setStatusDraft(e.target.value as ServiceOrderFull["status"])
                }
                className="h-10 px-3 rounded-lg border border-[#1D4ED8] text-xs font-bold text-[#1D4ED8] bg-[#EFF6FF]"
              >
                <option value="ANTREAN">1. Antrean</option>
                <option value="INSPEKSI">2. Inspeksi</option>
                <option value="DIKERJAKAN">3. Sedang Dikerjakan</option>
                <option value="QC">4. Quality Check</option>
                <option value="SIAP_DIAMBIL">5. Siap Diambil</option>
              </select>

              <Button variant="gold" onClick={handleSaveNotesAndStatus}>
                Simpan Catatan &amp; Status
              </Button>
            </div>

            {detailErr && (
              <p className="text-xs font-bold text-[#B42318] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> {detailErr}
              </p>
            )}
            {detailMsg && (
              <p className="text-xs font-semibold text-[#047857] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> {detailMsg}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Modal Cetak Resi Servis & QR Code */}
      <Modal
        open={!!createdQrOrder}
        onClose={() => setCreatedQrOrder(null)}
        eyebrow="✓ RESI SERVIS TERDAFTAR"
        title={createdQrOrder?.receiptNo || ""}
        borderAccent="dark"
      >
        {createdQrOrder && (
          <div className="space-y-4">
            <div className="thermal-receipt rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-4 flex items-center gap-4">
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="QR Pelacakan Resi"
                  className="w-28 h-28 rounded-lg border border-[#E5E7EB] bg-white p-1 shrink-0"
                />
              )}
              <div className="text-xs space-y-1">
                <p className="font-bold text-sm text-[#111318]">
                  {createdQrOrder.motor.customer.name} •{" "}
                  {createdQrOrder.motor.plateNumber}
                </p>
                <p className="text-[#4B5563]">
                  {createdQrOrder.motor.vehicleType}
                </p>
                <p className="text-[#6B7280]">{createdQrOrder.branch.name}</p>
                <p className="text-[#856100] font-semibold pt-1">
                  Scan QR untuk pantau progres 5 tahap tanpa login.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 no-print">
              <a
                href={buildWhatsAppLink(
                  buildReceiptShareMessage({
                    receiptNo: createdQrOrder.receiptNo,
                    customerName: createdQrOrder.motor.customer.name,
                    plateNumber: createdQrOrder.motor.plateNumber,
                    vehicleType: createdQrOrder.motor.vehicleType,
                    branchName: createdQrOrder.branch.name,
                    trackingUrl: `${
                      typeof window !== "undefined" ? window.location.origin : ""
                    }/cek-status?q=${encodeURIComponent(
                      createdQrOrder.receiptNo
                    )}`,
                  })
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 rounded-lg bg-[#16A34A] text-white text-xs font-bold"
              >
                <MessageCircle className="w-4 h-4" /> Kirim Resi via WA
              </a>
              <Button variant="dark" onClick={() => window.print()}>
                <Printer className="w-4 h-4" /> Cetak Thermal
              </Button>
              <Button variant="gold" onClick={() => setCreatedQrOrder(null)}>
                Selesai
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Riwayat Servis Plat Nomor */}
      <Modal
        open={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        eyebrow="RIWAYAT SERVIS KENDARAAN"
        title={
          historyData
            ? `Plat ${historyData.plateNumber || "-"}`
            : "Riwayat Plat"
        }
      >
        {historyData && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <Button
                variant={historyData.found ? "dark" : "outline"}
                size="sm"
                onClick={() =>
                  openHistoryModal(
                    selected?.motor.plateNumber || "B 4821 KXY"
                  )
                }
              >
                Plat Saat Ini ({selected?.motor.plateNumber || "B 4821 KXY"})
              </Button>
              <Button
                variant={!historyData.found ? "dark" : "outline"}
                size="sm"
                onClick={() => openHistoryModal("B 9999 NEW")}
              >
                Simulasi Plat Baru (B 9999 NEW)
              </Button>
            </div>

            {!historyData.found ? (
              <div className="rounded-xl bg-[#EFF6FF] border border-[#93C5FD] p-6 text-center space-y-2">
                <p className="font-heading font-bold text-[#1D4ED8] text-base">
                  {historyData.message || "Pelanggan baru, riwayat kosong"}
                </p>
                <p className="text-xs text-[#1E40AF]">
                  Nomor plat {historyData.plateNumber} belum pernah tercatat
                  servis di 4 cabang Peby Motor Central.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {historyData.history.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-xl bg-[#F3F4F6] p-3.5 text-xs space-y-1"
                  >
                    <p className="font-bold text-[#856100]">
                      {formatDateId(h.enteredAt)} ({h.branch.name}) • {h.receiptNo}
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

            <Button
              variant="gold"
              fullWidth
              onClick={() => setHistoryModalOpen(false)}
            >
              Tutup Riwayat
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
