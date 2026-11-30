"use client";

import React, { useEffect, useId, useState } from "react";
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
  const inputId = useId();
  const errorId = useId();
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
    <div className="min-h-screen bg-[#101012] text-[#F4F4F5]">
      <header className="bg-[#101012] border-b border-[#272A33]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-20 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C13B]"
          >
            <img
              src="/assets/brand/logo-central.webp"
              alt="Peby Motor Central"
              width={144}
              height={48}
              className="h-11 w-auto object-contain rounded"
            />
          </Link>

          <nav
            aria-label="Navigasi Publik"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#B8BCC6]"
          >
            <Link href="/" className="py-2 hover:text-[#E5C13B]">
              Beranda
            </Link>
            <Link href="/#layanan" className="py-2 hover:text-[#E5C13B]">
              Layanan Bengkel
            </Link>
            <Link href="/#produk" className="py-2 hover:text-[#E5C13B]">
              Produk Brand
            </Link>
            <Link href="/#cabang" className="py-2 hover:text-[#E5C13B]">
              4 Cabang
            </Link>
            <span className="text-[#E5C13B] font-semibold">
              Cek Status Servis
            </span>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="inline-flex items-center px-3.5 min-h-[44px] sm:min-h-10 rounded-md bg-[#16171B] border border-[#646A76] text-xs sm:text-sm font-semibold text-[#F4F4F5] hover:border-[#E5C13B]"
            >
              Login Staff
            </Link>
            <a
              href={waSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-10 rounded-md bg-[#147236] text-white text-xs sm:text-sm font-semibold hover:bg-[#115E2D] transition-[background-color] duration-150"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Chat WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold text-[#E5C13B] underline underline-offset-4 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Kembali ke Beranda
            </Link>
            <p className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[#E5C13B]">
              PELACAKAN RESI &amp; PLAT NOMOR
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#F4F4F5] mt-1">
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
                className="px-3.5 min-h-[44px] sm:min-h-10 rounded-md bg-[#16171B] border border-[#646A76] text-xs font-semibold text-[#F4F4F5] hover:border-[#E5C13B] transition-[border-color] duration-150 cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className={`rounded-lg bg-[#16171B] border p-4 sm:p-5 space-y-2.5 ${
            errorMsg ? "border-[#B42318]" : "border-[#272A33]"
          }`}
        >
          <label
            htmlFor={inputId}
            className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#B8BCC6]"
          >
            Nomor Resi atau Plat Nomor Kendaraan
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[#9A9FA9] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id={inputId}
                type="text"
                value={query}
                aria-invalid={!!errorMsg}
                aria-describedby={errorMsg ? errorId : undefined}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Masukkan No. Resi (PM-DPK-...) atau Plat Nomor (B 4821 KXY)"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-md bg-[#101012] border border-[#646A76] text-base sm:text-sm font-mono text-[#F4F4F5] placeholder-[#9A9FA9] focus:border-[#E5C13B]"
              />
            </div>
            <Button type="submit" variant="gold" size="lg" disabled={loading}>
              {loading ? "Mencari..." : "Cari Status Resi"}
            </Button>
          </div>
        </form>

        {order && (
          <div className="rounded-lg bg-[#16171B] border border-[#272A33] p-5 sm:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#272A33]">
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold text-[#E5C13B] tabular-nums break-words">
                  RESI: {order.receiptNo} · PLAT: {order.motor.plateNumber}
                </p>
                <h2 className="font-heading text-2xl font-bold text-[#F4F4F5] mt-1">
                  {order.motor.vehicleType} — {order.motor.customer.name}
                </h2>
              </div>
              <StatusBadge status={order.status} dark />
            </div>

            <div className="hidden md:block">
              <ServiceStepper currentStatus={order.status} dark />
            </div>
            <div className="md:hidden rounded-md bg-[#101012] border border-[#272A33] p-4">
              <p className="font-mono text-[11px] font-bold uppercase text-[#E5C13B] mb-3">
                PROGRES PENGERJAAN (5 TAHAP)
              </p>
              <ServiceStepper
                currentStatus={order.status}
                orientation="vertical"
                dark
              />
            </div>

            <div className="grid md:grid-cols-12 gap-px bg-[#272A33] border border-[#272A33] rounded-md overflow-hidden">
              <div className="md:col-span-5 bg-[#101012] p-5 space-y-4">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#E5C13B] mb-1.5">
                    LOKASI CABANG &amp; MEKANIK
                  </p>
                  <p className="text-sm font-semibold text-[#F4F4F5]">
                    {order.branch.name}
                  </p>
                  <p className="text-xs text-[#9A9FA9] mt-0.5">
                    {order.branch.address}
                  </p>
                  <p className="text-xs text-[#B8BCC6] mt-2">
                    Mekanik:{" "}
                    <strong className="text-[#F4F4F5]">
                      {order.mechanic?.fullName || "Menunggu Penugasan"}
                    </strong>
                  </p>
                  <p className="font-mono text-xs text-[#9A9FA9] tabular-nums mt-1">
                    Masuk: {formatDateTimeId(order.enteredAt)}
                    {order.estimatedDoneAt
                      ? ` · Est. Selesai: ${order.estimatedDoneAt}`
                      : ""}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#272A33]">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#E5C13B] mb-1">
                    CATATAN KELUHAN / TEMUAN MEKANIK
                  </p>
                  <p className="text-xs sm:text-sm text-[#B8BCC6] leading-relaxed">
                    {order.damageNotes || order.complaint}
                  </p>
                </div>
              </div>

              <div className="md:col-span-7 bg-[#101012] p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#E5C13B]">
                    RINCIAN SPARE PART &amp; JASA SERVIS
                  </p>
                  <div className="divide-y divide-[#272A33] text-sm">
                    {order.parts.map((pt) => (
                      <div
                        key={pt.id}
                        className="py-2 flex items-start justify-between gap-4 text-[#F4F4F5]"
                      >
                        <span className="tabular-nums">
                          {pt.qty}× {pt.nameSnapshot}
                        </span>
                        <span className="font-mono font-semibold tabular-nums shrink-0">
                          {formatRupiah(pt.lineTotal)}
                        </span>
                      </div>
                    ))}
                    <div className="py-2 flex items-start justify-between gap-4 text-[#B8BCC6]">
                      <span>Jasa Servis &amp; Pengecekan</span>
                      <span className="font-mono font-semibold tabular-nums shrink-0">
                        {formatRupiah(order.laborFee)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#272A33] flex items-center justify-between gap-4">
                  <span className="font-heading text-base font-bold text-[#F4F4F5]">
                    Total Estimasi Biaya
                  </span>
                  <span className="font-mono text-2xl font-bold text-[#E5C13B] tabular-nums">
                    {formatRupiah(order.totalCost)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <p className="text-xs text-[#9A9FA9]">
                Status diperbarui otomatis oleh mekanik &amp; admin{" "}
                {order.branch.name}.
              </p>
              <a
                href={buildWhatsAppLink(
                  `Halo Admin ${order.branch.name}, saya menanyakan resi ${order.receiptNo} (${order.motor.plateNumber}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md bg-[#147236] text-white font-semibold text-sm hover:bg-[#115E2D] transition-[background-color] duration-150"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Hubungi Admin Cabang via WA
              </a>
            </div>
          </div>
        )}

        {hasSearched && !loading && !order && errorMsg && (
          <div
            id={errorId}
            role="alert"
            className="rounded-lg bg-[#16171B] border border-[#B42318] p-8 sm:p-10 text-center space-y-4"
          >
            <div className="w-12 h-12 mx-auto rounded-md bg-[#FEF2F2] text-[#B42318] flex items-center justify-center">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-[#F4F4F5]">
              {errorMsg}
            </h2>
            <p className="text-sm text-[#B8BCC6] max-w-lg mx-auto prose-measure">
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
                Coba Resi Contoh
              </Button>
              <a
                href={waSupportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-md bg-[#147236] text-white font-semibold text-sm hover:bg-[#115E2D] transition-[background-color] duration-150"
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
