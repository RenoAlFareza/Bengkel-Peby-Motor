"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, MessageCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { ServiceStepper } from "@/components/ui/ServiceStepper";
import { formatDateTimeId, formatRupiah } from "@/lib/format";
import { buildWhatsAppLink } from "@/lib/whatsapp";

interface ServiceOrderResult {
  id: string;
  receiptNo: string;
  status: string;
  complaint: string;
  damageNotes: string;
  laborFee: number;
  totalCost: number;
  enteredAt: string;
  estimatedDoneAt: string | null;
  branch: { name: string; address: string; code: string };
  motor: { plateNumber: string; vehicleType: string; customer: { name: string } };
  mechanic: { fullName: string } | null;
  parts: Array<{
    id: string;
    nameSnapshot: string;
    qty: number;
    lineTotal: number;
  }>;
}

export function CekStatusClient({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery || "PM-DPK-20261129-004");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<ServiceOrderResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const searchOrder = async (targetQ: string) => {
    const clean = targetQ.trim();
    if (!clean) {
      setOrder(null);
      setErrorMsg("Data tidak ditemukan");
      setHasSearched(true);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setHasSearched(true);
    try {
      const res = await fetch(
        `/api/public/cek-status?q=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setErrorMsg(data.error || "Data tidak ditemukan");
      } else {
        setOrder(data.order);
      }
    } catch {
      setOrder(null);
      setErrorMsg("Gangguan koneksi server, silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchOrder(initialQuery || "PM-DPK-20261129-004");
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchOrder(query);
  };

  const waSupportUrl = buildWhatsAppLink(
    `Halo Admin Peby Motor Central, saya ingin menanyakan status servis dengan pencarian "${query}".`
  );

  return (
    <div className="min-h-screen bg-[#0E0F12] text-[#F9FAFB]">
      {/* Unified Header matching Landing Page */}
      <header className="bg-[#121317] border-b border-[#2D313B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/assets/brand/logo-central.webp"
              alt="Peby Motor Central"
              className="h-11 w-auto object-contain rounded"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#D1D5DB]">
            <Link href="/" className="hover:text-[#E5C13B]">
              Beranda
            </Link>
            <Link href="/#layanan" className="hover:text-[#E5C13B]">
              Layanan Bengkel
            </Link>
            <Link href="/#produk" className="hover:text-[#E5C13B]">
              Produk Brand
            </Link>
            <Link href="/#cabang" className="hover:text-[#E5C13B]">
              4 Cabang
            </Link>
            <span className="text-[#E5C13B] font-semibold">
              Cek Status Servis
            </span>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-lg bg-[#17191E] border border-[#2D313B] text-xs sm:text-sm font-semibold text-[#E5E7EB] hover:border-[#E5C13B]"
            >
              Login Staff
            </Link>
            <a
              href={waSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#16A34A] text-white text-xs sm:text-sm font-semibold hover:bg-[#15803D]"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Chat WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5C13B] hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
            </Link>
            <p className="text-[11px] font-bold tracking-wider uppercase text-[#E5C13B]">
              PELACAKAN RESI &amp; PLAT NOMOR
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white mt-1">
              Cek Status Pengerjaan Servis Kendaraan
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "Contoh Resi Ditemukan", val: "PM-DPK-20261129-004" },
              { label: "Cari by Plat", val: "B 4821 KXY" },
              { label: "Simulasi Error", val: "PM-999999" },
            ].map((chip) => (
              <button
                key={chip.val}
                type="button"
                onClick={() => {
                  setQuery(chip.val);
                  searchOrder(chip.val);
                }}
                className="px-3 py-1.5 rounded-full bg-[#17191E] border border-[#2D313B] text-xs text-[#D1D5DB] hover:border-[#E5C13B] cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input */}
        <form
          onSubmit={handleSubmit}
          className={`rounded-2xl bg-[#17191E] border p-4 flex flex-col sm:flex-row gap-3 ${
            errorMsg ? "border-[#B42318]" : "border-[#E5C13B]/60"
          }`}
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Masukkan No. Resi (PM-DPK-...) atau Plat Nomor (B 4821 KXY)"
              className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#21242B] border border-[#2D313B] text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#E5C13B]"
            />
          </div>
          <Button type="submit" variant="gold" size="lg" disabled={loading}>
            {loading ? "Mencari..." : "Cari Status"}
          </Button>
        </form>

        {/* Result Found */}
        {order && (
          <div className="rounded-2xl bg-[#17191E] border border-[#2D313B] p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#E5C13B]">
                  NO. RESI: {order.receiptNo} • PLAT: {order.motor.plateNumber}
                </p>
                <h2 className="font-heading text-2xl font-bold text-white mt-1">
                  {order.motor.vehicleType} — {order.motor.customer.name}
                </h2>
              </div>
              <StatusBadge status={order.status} dark />
            </div>

            {/* Responsive 5-Stage Stepper */}
            <div className="hidden md:block">
              <ServiceStepper currentStatus={order.status} dark />
            </div>
            <div className="md:hidden rounded-xl bg-[#121317] border border-[#2D313B] p-4">
              <p className="text-[11px] font-bold uppercase text-[#E5C13B] mb-3">
                PROGRES PENGERJAAN (5 TAHAP)
              </p>
              <ServiceStepper
                currentStatus={order.status}
                orientation="vertical"
                dark
              />
            </div>

            <div className="grid md:grid-cols-12 gap-5">
              {/* Branch & Keluhan */}
              <div className="md:col-span-5 rounded-xl bg-[#121317] border border-[#2D313B] p-5 space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#E5C13B] mb-1.5">
                    LOKASI CABANG &amp; MEKANIK
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {order.branch.name}
                  </p>
                  <p className="text-xs text-[#9CA3AF] mt-0.5">
                    {order.branch.address}
                  </p>
                  <p className="text-xs text-[#D1D5DB] mt-2">
                    Mekanik:{" "}
                    <strong>
                      {order.mechanic?.fullName || "Menunggu Penugasan"}
                    </strong>
                  </p>
                  <p className="text-xs text-[#9CA3AF] mt-1">
                    Masuk: {formatDateTimeId(order.enteredAt)}
                    {order.estimatedDoneAt
                      ? ` • Est. Selesai: ${order.estimatedDoneAt}`
                      : ""}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#2D313B]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#E5C13B] mb-1">
                    CATATAN KELUHAN / TEMUAN MEKANIK
                  </p>
                  <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed">
                    {order.damageNotes || order.complaint}
                  </p>
                </div>
              </div>

              {/* Spare Part & Cost Breakdown (Clean vertical flex — Zero overlap) */}
              <div className="md:col-span-7 rounded-xl bg-[#121317] border border-[#2D313B] p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#E5C13B]">
                    RINCIAN SPARE PART &amp; JASA SERVIS
                  </p>
                  <div className="space-y-2.5 text-sm">
                    {order.parts.map((pt) => (
                      <div
                        key={pt.id}
                        className="flex items-start justify-between gap-4 text-[#E5E7EB]"
                      >
                        <span>
                          {pt.qty}× {pt.nameSnapshot}
                        </span>
                        <span className="font-semibold shrink-0">
                          {formatRupiah(pt.lineTotal)}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-start justify-between gap-4 text-[#D1D5DB]">
                      <span>Jasa Servis &amp; Pengecekan</span>
                      <span className="font-semibold shrink-0">
                        {formatRupiah(order.laborFee)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#2D313B] flex items-center justify-between gap-4">
                  <span className="font-heading text-base font-bold text-white">
                    Total Estimasi Biaya
                  </span>
                  <span className="font-heading text-2xl font-bold text-[#E5C13B]">
                    {formatRupiah(order.totalCost)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#2D313B]">
              <p className="text-xs text-[#9CA3AF]">
                Status diperbarui otomatis oleh mekanik &amp; admin{" "}
                {order.branch.name}.
              </p>
              <a
                href={buildWhatsAppLink(
                  `Halo Admin ${order.branch.name}, saya menanyakan resi ${order.receiptNo} (${order.motor.plateNumber}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-[10px] bg-[#16A34A] text-white font-semibold text-sm hover:bg-[#15803D]"
              >
                <MessageCircle className="w-4 h-4" />
                Hubungi Admin Cabang via WA
              </a>
            </div>
          </div>
        )}

        {/* Error State (SKPL UC #1 Alternate Flow: "Data tidak ditemukan") */}
        {hasSearched && !loading && !order && errorMsg && (
          <div className="rounded-2xl bg-[#17191E] border border-[#B42318] p-10 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#FEF2F2] text-[#B42318] flex items-center justify-center">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-white">
              {errorMsg}
            </h2>
            <p className="text-sm text-[#B4B9C5] max-w-lg mx-auto">
              Nomor resi &ldquo;{query}&rdquo; atau plat nomor tidak terdaftar di
              database servis kami. Pastikan format nomor resi (cth:
              PM-DPK-20261129-004) atau plat nomor (cth: B 4821 KXY) sudah
              benar.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                variant="gold"
                onClick={() => {
                  setQuery("PM-DPK-20261129-004");
                  searchOrder("PM-DPK-20261129-004");
                }}
              >
                Coba Cari Lagi
              </Button>
              <a
                href={waSupportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 h-10 rounded-lg bg-[#16A34A] text-white font-semibold text-sm hover:bg-[#15803D]"
              >
                Tanya Admin via WhatsApp
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
