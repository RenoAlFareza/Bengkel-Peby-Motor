"use client";

import React, { useId, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { formatRupiah } from "@/lib/format";
import { buildBookingMessage, buildWhatsAppLink } from "@/lib/whatsapp";

export interface PublicBranch {
  id: string;
  code: string;
  name: string;
  address: string;
  contact: string;
  branchType: string;
  openHours: string;
  whatsappNumber: string;
  imageUrl: string | null;
}

export interface PublicServiceItem {
  id: string;
  category: "MOTOR_CVT" | "MOBIL";
  title: string;
  description: string;
  estimatedDuration: string;
  priceLabel: string;
  iconName: string;
}

export interface PublicSparePart {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  compatibility: string;
  description: string;
  price: number;
  imageUrl: string;
  shopeeUrl: string | null;
  branchStocks: Array<{
    qty: number;
    branch: { id: string; code: string; name: string };
  }>;
}

export function shouldShowMobilSection(services: PublicServiceItem[]): boolean {
  return services.some((s) => s.category === "MOBIL");
}

const BRAND_BANNERS = [
  { brand: "JANGEBY", title: "Jangeby Racing Official", img: "/assets/shopee/banners/jangeby.webp", cat: "CVT" },
  { brand: "PROPER", title: "PROPER Racing Line", img: "/assets/shopee/banners/proper.webp", cat: "CVT" },
  { brand: "H4R", title: "H4R Hi-Force Suspension", img: "/assets/shopee/banners/h4r.webp", cat: "Suspensi" },
  { brand: "CPO", title: "CPO Cool Power Injection", img: "/assets/shopee/banners/cpo.webp", cat: "Injeksi" },
  { brand: "NIU-NIU", title: "NIU-NIU CVT & V-Belt", img: "/assets/shopee/banners/niuniu.webp", cat: "CVT" },
  { brand: "SPECTRO", title: "Spectro Performance Parts", img: "/assets/shopee/banners/spectro.webp", cat: "Pengapian" },
  { brand: "H4R", title: "Shockbreaker X-Mooth SLO Gen 2", img: "/assets/shopee/banners/xmooth.webp", cat: "Suspensi" },
  { brand: "ROKER", title: "Aki Roker-BS Series", img: "/assets/shopee/banners/aki-roker.webp", cat: "Kelistrikan" },
];

const NEW_RELEASES = [
  "/assets/shopee/releases/rel-1.webp",
  "/assets/shopee/releases/rel-2.webp",
  "/assets/shopee/releases/rel-3.webp",
  "/assets/shopee/releases/rel-4.webp",
  "/assets/shopee/releases/rel-5.webp",
  "/assets/shopee/releases/rel-6.webp",
  "/assets/shopee/releases/rel-7.webp",
  "/assets/shopee/releases/rel-8.webp",
];

export function LandingClient({
  branches,
  services,
  spareParts,
}: {
  branches: PublicBranch[];
  services: PublicServiceItem[];
  spareParts: PublicSparePart[];
}) {
  const router = useRouter();
  const trackInputId = useId();
  const branchSelectId = useId();
  const serviceNameInputId = useId();
  const plateInputId = useId();
  const scheduleInputId = useId();

  const [quickQuery, setQuickQuery] = useState("");
  const [serviceTab, setServiceTab] = useState<"MOTOR_CVT" | "MOBIL">("MOTOR_CVT");
  const [partCat, setPartCat] = useState<string>("Semua");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [quickViewPart, setQuickViewPart] = useState<PublicSparePart | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    branchName: branches[0]?.name || "Peby Motor 1 Depok (Pusat)",
    vehicleCategory: "Motor & CVT" as "Motor & CVT" | "Bengkel Mobil",
    serviceName: "Paket Upgrade & Servis CVT",
    plateNumber: "",
    schedule: "Besok, 10:00 WIB",
  });

  const motorServices = useMemo(
    () => services.filter((s) => s.category === "MOTOR_CVT"),
    [services]
  );
  const mobilServices = useMemo(
    () => services.filter((s) => s.category === "MOBIL"),
    [services]
  );
  const hasMobil = shouldShowMobilSection(services);

  const activeServices =
    serviceTab === "MOBIL" && hasMobil ? mobilServices : motorServices;

  const uniqueBrandCount = useMemo(
    () => new Set(spareParts.map((p) => p.brand.trim().toUpperCase())).size,
    [spareParts]
  );

  const filteredParts = useMemo(() => {
    if (partCat === "Semua") return spareParts;
    if (partCat === "CVT Racing") return spareParts.filter((p) => p.category === "CVT");
    return spareParts.filter(
      (p) => p.category.toLowerCase() === partCat.toLowerCase()
    );
  }, [spareParts, partCat]);

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim() || "PM-DPK-20261129-004";
    router.push(`/cek-status?q=${encodeURIComponent(q)}`);
  };

  const openBooking = (
    serviceName: string,
    cat: "Motor & CVT" | "Bengkel Mobil" = "Motor & CVT"
  ) => {
    setBookingForm((prev) => ({
      ...prev,
      serviceName,
      vehicleCategory: cat,
    }));
    setBookingOpen(true);
  };

  const submitWhatsAppBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = buildBookingMessage(bookingForm);
    window.open(buildWhatsAppLink(msg), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-[#101012] text-[#F4F4F5]">
      <header className="sticky top-0 z-40 bg-[#101012] border-b border-[#272A33]">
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
              className="h-12 w-auto object-contain rounded"
            />
          </Link>

          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#B8BCC6]"
          >
            <a
              href="#beranda"
              className="py-2 hover:text-[#E5C13B] transition-colors duration-150"
            >
              Beranda
            </a>
            <a
              href="#layanan"
              className="py-2 hover:text-[#E5C13B] transition-colors duration-150"
            >
              Layanan Bengkel
            </a>
            <a
              href="#produk"
              className="py-2 hover:text-[#E5C13B] transition-colors duration-150"
            >
              Produk Brand
            </a>
            <a
              href="#cabang"
              className="py-2 hover:text-[#E5C13B] transition-colors duration-150"
            >
              {branches.length} Cabang
            </a>
            <a
              href="#tentang"
              className="py-2 hover:text-[#E5C13B] transition-colors duration-150"
            >
              Tentang Kami
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/cek-status"
              className="inline-flex items-center min-h-[44px] sm:min-h-10 px-3.5 rounded-md bg-[#E5C13B] text-[#101012] font-bold text-xs sm:text-sm hover:bg-[#CFA924] transition-[background-color,transform] duration-150 active:translate-y-px whitespace-nowrap"
            >
              Cek Status Servis
            </Link>
            <button
              type="button"
              onClick={() => openBooking("Konsultasi / Booking Umum")}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-10 px-3.5 rounded-md bg-[#147236] text-white font-semibold text-sm hover:bg-[#115E2D] transition-[background-color,transform] duration-150 active:translate-y-px cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Chat WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={drawerOpen}
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-md bg-[#16171B] border border-[#646A76] text-[#F4F4F5] flex items-center justify-center cursor-pointer hover:border-[#E5C13B] transition-colors duration-150"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] h-[100dvh] bg-[#101012] border-r border-[#272A33] p-5 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#272A33]">
                <img
                  src="/assets/brand/logo-central.webp"
                  alt="Peby Motor Central"
                  width={120}
                  height={40}
                  className="h-10 w-auto object-contain rounded"
                />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu navigasi"
                  className="min-h-[44px] min-w-[44px] rounded-md bg-[#16171B] border border-[#646A76] text-[#F4F4F5] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="space-y-2">
                {[
                  { href: "#beranda", label: "Beranda" },
                  { href: "#layanan", label: "Layanan Motor & Mobil" },
                  { href: "#produk", label: "Produk Brand Shopee" },
                  { href: "#cabang", label: `${branches.length} Cabang Jabodetabek` },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center min-h-[44px] px-4 rounded-md bg-[#16171B] border border-[#272A33] text-sm font-semibold text-[#F4F4F5] hover:border-[#E5C13B] hover:text-[#E5C13B]"
                  >
                    {item.label}
                  </a>
                ))}
                <Link
                  href="/cek-status"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center min-h-[44px] px-4 rounded-md bg-[#1E2026] border border-[#E5C13B]/50 text-sm font-bold text-[#E5C13B]"
                >
                  Cek Status Servis
                </Link>
              </div>
            </div>
            <div className="space-y-2.5 pt-4 border-t border-[#272A33]">
              <Button
                variant="whatsapp"
                fullWidth
                onClick={() => {
                  setDrawerOpen(false);
                  openBooking("Konsultasi / Booking Umum");
                }}
              >
                Chat WhatsApp Cabang
              </Button>
              <Link
                href="/login"
                className="flex items-center justify-center w-full min-h-[44px] rounded-md bg-[#16171B] border border-[#646A76] text-sm font-semibold text-[#F4F4F5] hover:border-[#E5C13B]"
              >
                Login Portal Staff / Owner
              </Link>
            </div>
          </div>
        </div>
      )}

      <section
        id="beranda"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20"
      >
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 min-w-0 space-y-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#E5C13B] tabular-nums">
              PEBY MOTOR CENTRAL · {branches.length} CABANG JABODETABEK
            </p>

            <h1 className="font-display-italic text-[clamp(2.35rem,1.6rem+3.2vw,3.9rem)] text-[#F4F4F5]">
              JUJUR ADALAH KESEDERHANAAN YANG PALING MEWAH
            </h1>

            <p className="text-base text-[#B8BCC6] leading-relaxed prose-measure">
              Bengkel motor, upgrade CVT &amp; bengkel mobil terpercaya dengan suku
              cadang 100% original bergaransi resmi, stok lengkap siap pasang, dan
              pantauan status servis transparan real-time.
            </p>

            <form
              onSubmit={handleQuickTrack}
              className="rounded-lg bg-[#16171B] border border-[#272A33] p-4 sm:p-5 space-y-3"
            >
              <label
                htmlFor={trackInputId}
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#E5C13B]"
              >
                Lacak Status Servis (Tanpa Login)
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-[#9A9FA9] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id={trackInputId}
                    type="text"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="No. Resi / Plat Nomor (cth: B 4821 KXY)"
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-md bg-[#101012] border border-[#646A76] text-base sm:text-sm font-mono text-[#F4F4F5] placeholder-[#9A9FA9] focus:border-[#E5C13B]"
                  />
                </div>
                <Button type="submit" variant="gold" size="lg">
                  Cek Status Resi
                </Button>
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                variant="whatsapp"
                size="lg"
                onClick={() => openBooking("Konsultasi & Booking Servis")}
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Booking Jadwal via WhatsApp
              </Button>
              <a
                href="#produk"
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-md bg-[#16171B] border border-[#646A76] text-sm font-semibold text-[#F4F4F5] hover:border-[#E5C13B] transition-[border-color,background-color] duration-150"
              >
                Jelajahi {spareParts.length} Katalog Part
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 min-w-0">
            <div className="rounded-lg overflow-hidden border border-[#272A33] bg-[#16171B]">
              <img
                src="/assets/brand/facade-4-cabang.webp"
                alt="4 Cabang Peby Motor Jabodetabek"
                width={960}
                height={640}
                fetchPriority="high"
                className="w-full aspect-[3/2] object-cover block"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-px bg-[#272A33] border-t border-[#272A33]">
                {[
                  { k: `${branches.length} CABANG`, v: "Depok · Jaktim · Pamulang · Bekasi" },
                  { k: `${spareParts.length} SKU`, v: "Stok Siap Pasang Live" },
                  { k: "100% ORIGINAL", v: "Suku Cadang Resmi" },
                  { k: "5 TAHAP", v: "Pantau Resi Real-Time" },
                ].map((spec) => (
                  <div key={spec.k} className="bg-[#16171B] px-3.5 py-3">
                    <p className="font-mono text-[11px] font-bold text-[#E5C13B] tabular-nums">
                      {spec.k}
                    </p>
                    <p className="text-xs text-[#B8BCC6] mt-0.5">{spec.v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="w-full border-y border-[#272A33] bg-[#16171B]">
        <img
          src="/assets/brand/tagline-strip.webp"
          alt="Jujur Adalah Kesederhanaan Yang Paling Mewah"
          width={1920}
          height={160}
          className="w-full max-h-32 object-cover block"
        />
      </div>

      {(motorServices.length > 0 || hasMobil) && (
        <section
          id="layanan"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="space-y-3">
              <p className="font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[#E5C13B]">
                LAYANAN BENGKEL MOTOR {hasMobil ? "& MOBIL" : ""}
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5]">
                Perawatan &amp; Upgrade Performa {hasMobil ? "Motor & Mobil" : "Motor"} Terstandar
              </h2>
              <p className="text-sm sm:text-base text-[#B8BCC6] prose-measure">
                Ditangani teknisi berpengalaman dengan diagnosa transparan, estimasi
                jelas sebelum pengerjaan, dan garansi servis resmi.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setServiceTab("MOTOR_CVT")}
                className={`px-4 min-h-[44px] rounded-md text-xs sm:text-sm font-bold transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                  serviceTab === "MOTOR_CVT" || !hasMobil
                    ? "bg-[#E5C13B] text-[#101012]"
                    : "bg-[#16171B] border border-[#646A76] text-[#B8BCC6] hover:border-[#E5C13B] hover:text-[#F4F4F5]"
                }`}
              >
                Servis Motor &amp; Upgrade CVT
              </button>
              {hasMobil && (
                <button
                  type="button"
                  onClick={() => setServiceTab("MOBIL")}
                  className={`px-4 min-h-[44px] rounded-md text-xs sm:text-sm font-bold tabular-nums transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                    serviceTab === "MOBIL"
                      ? "bg-[#E5C13B] text-[#101012]"
                      : "bg-[#16171B] border border-[#646A76] text-[#B8BCC6] hover:border-[#E5C13B] hover:text-[#F4F4F5]"
                  }`}
                >
                  Bengkel Mobil ({mobilServices.length} Layanan)
                </button>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#272A33] border border-[#272A33] rounded-lg overflow-hidden">
            {activeServices.map((srv, idx) => (
              <div
                key={srv.id}
                className="bg-[#16171B] p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#272A33]">
                    <span className="font-mono text-xs font-bold text-[#E5C13B] tabular-nums">
                      {String(idx + 1).padStart(2, "0")} / SPEC
                    </span>
                    <span className="font-mono text-[11px] text-[#9A9FA9] tabular-nums">
                      {srv.estimatedDuration}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#F4F4F5]">
                    {srv.title}
                  </h3>
                  <p className="text-sm text-[#B8BCC6] leading-relaxed prose-measure">
                    {srv.description}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-[#272A33]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#9A9FA9]">Estimasi Tarif</span>
                    <span className="font-mono font-bold text-[#E5C13B] tabular-nums">
                      {srv.priceLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openBooking(
                        srv.title,
                        srv.category === "MOBIL" ? "Bengkel Mobil" : "Motor & CVT"
                      )
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-md bg-[#1E2026] border border-[#646A76] text-xs font-bold text-[#F4F4F5] hover:border-[#E5C13B] hover:text-[#E5C13B] inline-flex items-center justify-between transition-[border-color,color] duration-150 cursor-pointer"
                  >
                    <span>Booking {srv.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="w-full border-y border-[#272A33] bg-[#16171B]">
        <img
          src="/assets/brand/strip-produk-brand.webp"
          alt="Produk Brand Peby Motor Central"
          width={1920}
          height={160}
          loading="lazy"
          className="w-full max-h-36 object-cover block"
        />
      </div>

      <section
        id="produk"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 space-y-12"
      >
        <div className="space-y-4">
          <p className="font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[#E5C13B]">
            KATALOG RESMI SHOPEE · PEBY MOTOR CENTRAL
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5]">
            Produk Brand Performa &amp; Spare Part 100% Original
          </h2>
          <p className="text-sm sm:text-base text-[#B8BCC6] prose-measure">
            Tersedia lengkap dan siap pasang di seluruh {branches.length} cabang
            Jabodetabek maupun pengiriman setiap hari melalui Official Store Shopee.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {[
              "Semua",
              "CVT Racing",
              "Pengapian",
              "Suspensi",
              "Pengereman",
              "Kelistrikan",
              "Injeksi",
              "Mesin",
            ].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPartCat(cat)}
                className={`px-4 min-h-[44px] rounded-md text-xs font-bold tabular-nums transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                  partCat === cat
                    ? "bg-[#E5C13B] text-[#101012]"
                    : "bg-[#16171B] border border-[#646A76] text-[#F4F4F5] hover:border-[#E5C13B]"
                }`}
              >
                {cat === "Semua" ? `Semua (${spareParts.length})` : cat}
              </button>
            ))}
          </div>
          <p className="text-xs font-medium text-[#E5C13B]">
            Pilih kartu produk atau poster untuk melihat Quick View spesifikasi,
            kompatibilitas motor, harga &amp; stok live di {branches.length} cabang.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-px bg-[#272A33] border border-[#272A33] rounded-lg overflow-hidden">
          {filteredParts.map((part) => {
            const totalStock = part.branchStocks.reduce((s, b) => s + b.qty, 0);
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => setQuickViewPart(part)}
                className="group text-left bg-[#16171B] hover:bg-[#1E2026] transition-[background-color] duration-150 cursor-pointer flex flex-col focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E5C13B]"
              >
                <div className="aspect-square w-full bg-[#101012] overflow-hidden border-b border-[#272A33]">
                  <img
                    src={part.imageUrl}
                    alt={part.name}
                    width={400}
                    height={400}
                    loading="lazy"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 w-full">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#E5C13B]">
                      {part.brand} · {part.category}
                    </span>
                    <h3 className="font-heading text-sm font-bold text-[#F4F4F5] mt-1 line-clamp-2 group-hover:text-[#E5C13B] transition-colors duration-150">
                      {part.name}
                    </h3>
                    <p className="font-mono text-[11px] text-[#9A9FA9] mt-1 truncate">
                      SKU: {part.sku}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#272A33]">
                    <span className="font-mono text-xs sm:text-sm font-bold text-[#E5C13B] tabular-nums">
                      {formatRupiah(part.price)}
                    </span>
                    <span className="font-mono text-[11px] text-[#4ADE80] font-semibold tabular-nums shrink-0">
                      Stok: {totalStock}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="space-y-4">
          <h3 className="font-heading text-xl font-bold text-[#F4F4F5]">
            Etalase Brand Resmi ({uniqueBrandCount} Brand Performa &amp; Produk Unggulan)
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {BRAND_BANNERS.map((bn, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const match =
                    spareParts.find((p) => p.brand === bn.brand) ||
                    spareParts[0];
                  if (match) setQuickViewPart(match);
                }}
                className="rounded-lg overflow-hidden border border-[#272A33] hover:border-[#E5C13B] transition-[border-color] duration-150 cursor-pointer bg-[#16171B]"
              >
                <img
                  src={bn.img}
                  alt={bn.title}
                  width={640}
                  height={320}
                  loading="lazy"
                  className="w-full aspect-[2/1] object-cover block"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-heading text-xl font-bold text-[#F4F4F5]">
            Rilisan Produk Terbaru — Spesifikasi &amp; Teknologi Terkini
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {NEW_RELEASES.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => {
                  const match = spareParts[idx % spareParts.length];
                  if (match) setQuickViewPart(match);
                }}
                className="rounded-md overflow-hidden border border-[#272A33] hover:border-[#E5C13B] transition-[border-color] duration-150 cursor-pointer bg-[#16171B]"
              >
                <img
                  src={src}
                  alt={`Rilisan Terbaru ${idx + 1}`}
                  width={400}
                  height={400}
                  loading="lazy"
                  className="w-full aspect-square object-cover block"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#272A33] bg-[#16171B]">
        <img
          src="/assets/brand/strip-official-partner.webp"
          alt="Official Brand Partner"
          width={1920}
          height={160}
          loading="lazy"
          className="w-full max-h-36 object-cover block"
        />
        <div className="max-w-5xl mx-auto px-4 py-10">
          <img
            src="/assets/brand/partner-grid.webp"
            alt="Partner Resmi Peby Motor Central"
            width={1024}
            height={512}
            loading="lazy"
            className="w-full aspect-[2/1] object-cover rounded-lg border border-[#272A33] block"
          />
        </div>
      </section>

      <section
        id="cabang"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-8"
      >
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[#E5C13B]">
            JARINGAN BENGKEL RESMI
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] mt-1">
            Kunjungi {branches.length} Cabang Peby Motor di Jabodetabek
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-[#272A33] border border-[#272A33] rounded-lg overflow-hidden">
          {branches.map((b) => (
            <div key={b.id} className="bg-[#16171B] p-6 space-y-4">
              {b.imageUrl && (
                <div className="rounded-md overflow-hidden border border-[#272A33] bg-[#101012]">
                  <img
                    src={b.imageUrl}
                    alt={b.name}
                    width={640}
                    height={320}
                    loading="lazy"
                    className="w-full h-44 object-cover block"
                  />
                </div>
              )}
              <div className="space-y-2">
                <span className="font-mono text-[11px] font-semibold text-[#E5C13B] uppercase tracking-[0.06em]">
                  {b.code} · {b.branchType}
                </span>
                <h3 className="font-heading text-xl font-bold text-[#F4F4F5]">
                  {b.name}
                </h3>
                <p className="text-sm text-[#B8BCC6] flex items-start gap-2 prose-measure">
                  <MapPin
                    className="w-4 h-4 text-[#E5C13B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{b.address}</span>
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-xs text-[#9A9FA9] tabular-nums pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#E5C13B]" aria-hidden="true" />
                    {b.openHours}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#E5C13B]" aria-hidden="true" />
                    {b.contact}
                  </span>
                </div>
              </div>
              <div className="pt-2">
                <Button
                  variant="whatsapp"
                  size="sm"
                  onClick={() => {
                    setBookingForm((prev) => ({ ...prev, branchName: b.name }));
                    setBookingOpen(true);
                  }}
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Booking / Chat {b.name}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="tentang" className="border-t border-[#272A33] bg-[#16171B] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <img
              src="/assets/brand/logo-central.webp"
              alt="Peby Motor Central"
              width={192}
              height={64}
              loading="lazy"
              className="h-16 w-auto object-contain rounded"
            />
            <div className="grid grid-cols-3 gap-px bg-[#272A33] border border-[#272A33] rounded-md overflow-hidden">
              {[
                { v: `${branches.length} Cabang`, l: "Jabodetabek" },
                { v: `${uniqueBrandCount} Brand`, l: "Katalog Aktif" },
                { v: `${spareParts.length} SKU`, l: "100% Original" },
              ].map((st) => (
                <div key={st.v} className="bg-[#101012] p-3 text-center">
                  <p className="font-mono text-sm sm:text-base font-bold text-[#E5C13B] tabular-nums">
                    {st.v}
                  </p>
                  <p className="text-[11px] text-[#9A9FA9] mt-0.5">{st.l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[#E5C13B]">
              TENTANG PEBY MOTOR CENTRAL
            </p>
            <h2 className="font-heading text-3xl font-bold text-[#F4F4F5]">
              Kejujuran Teknis &amp; Kualitas Spare Part Tanpa Kompromi
            </h2>
            <p className="text-sm sm:text-base text-[#B8BCC6] leading-relaxed prose-measure">
              Berangkat dari prinsip{" "}
              <strong className="text-[#F4F4F5]">
                &ldquo;Jujur Adalah Kesederhanaan Yang Paling Mewah&rdquo;
              </strong>
              , Peby Motor Central berkembang melayani pengendara motor dan
              pemilik mobil di Jabodetabek melalui {branches.length} cabang
              terintegrasi: Depok, Jakarta Timur, Pamulang, dan Bekasi.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#272A33] bg-[#101012] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-heading font-bold text-[#F4F4F5]">
              PEBY MOTOR CENTRAL
            </p>
            <p className="font-mono text-xs text-[#9A9FA9]">
              © 2026 Bengkel Peby Motor Central · #TuntasBerkualitas ·{" "}
              {branches.length} Cabang Jabodetabek
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link
              href="/cek-status"
              className="inline-flex items-center min-h-[44px] px-2 text-[#E5C13B] font-semibold underline underline-offset-4"
            >
              Cek Status Servis
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center min-h-[44px] px-4 rounded-md bg-[#16171B] border border-[#646A76] text-[#F4F4F5] font-semibold hover:border-[#E5C13B] transition-colors duration-150"
            >
              Login Staff (Owner / Admin / Mekanik)
            </Link>
          </div>
        </div>
      </footer>

      <Modal
        open={!!quickViewPart}
        onClose={() => setQuickViewPart(null)}
        eyebrow={`QUICK VIEW PRODUK OFFICIAL SHOPEE · ${quickViewPart?.category || ""}`}
        title={quickViewPart?.name || ""}
        dark
        maxWidthClass="max-w-2xl"
      >
        {quickViewPart && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-12 gap-5">
              <div className="sm:col-span-5 rounded-md overflow-hidden bg-[#101012] border border-[#272A33]">
                <img
                  src={quickViewPart.imageUrl}
                  alt={quickViewPart.name}
                  width={360}
                  height={360}
                  className="w-full aspect-square object-cover block"
                />
              </div>
              <div className="sm:col-span-7 space-y-2.5">
                <p className="font-mono text-xs text-[#9A9FA9]">
                  SKU:{" "}
                  <span className="font-semibold text-[#F4F4F5]">
                    {quickViewPart.sku}
                  </span>{" "}
                  · {quickViewPart.brand} Original
                </p>
                <p className="font-mono text-2xl font-bold text-[#E5C13B] tabular-nums">
                  {formatRupiah(quickViewPart.price)}
                </p>
                <p className="text-xs text-[#B8BCC6] leading-relaxed">
                  <strong className="text-[#F4F4F5]">Kompatibel:</strong>{" "}
                  {quickViewPart.compatibility}
                </p>
                <p className="text-xs text-[#9A9FA9] leading-relaxed">
                  {quickViewPart.description}
                </p>
                <div className="pt-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#9A9FA9] mb-2">
                    Ketersediaan Stok Siap Pasang di {branches.length} Cabang:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#272A33] border border-[#272A33] rounded-md overflow-hidden">
                    {quickViewPart.branchStocks.map((bs) => (
                      <div key={bs.branch.id} className="bg-[#101012] px-2.5 py-2">
                        <p className="font-mono text-[10px] text-[#9A9FA9]">
                          {bs.branch.code}
                        </p>
                        <p
                          className={`font-mono text-xs font-bold tabular-nums ${
                            bs.qty === 0
                              ? "text-[#FCA5A5]"
                              : bs.qty < 5
                              ? "text-[#E5C13B]"
                              : "text-[#4ADE80]"
                          }`}
                        >
                          {bs.qty} unit
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              <a
                href={
                  quickViewPart.shopeeUrl ||
                  "https://shopee.co.id/pebymotorcentral"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-md bg-[#E5C13B] text-[#101012] font-bold text-sm hover:bg-[#CFA924] transition-[background-color] duration-150"
              >
                Beli di Shopee Official{" "}
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <Button
                variant="whatsapp"
                size="lg"
                fullWidth
                onClick={() => {
                  const pName = quickViewPart.name;
                  setQuickViewPart(null);
                  openBooking(`Pemasangan ${pName}`, "Motor & CVT");
                }}
              >
                Booking Pasang via WA{" "}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        eyebrow="BOOKING SERVIS & PEMASANGAN PART"
        title="Jadwalkan Kunjungan Bengkel"
        subtitle="Formulir ini otomatis terhubung ke WhatsApp Admin bengkel."
      >
        <form onSubmit={submitWhatsAppBooking} className="space-y-4">
          <fieldset>
            <legend className="block text-xs font-semibold text-[#111318] mb-1.5">
              Kategori Kendaraan
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {(["Motor & CVT", "Bengkel Mobil"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setBookingForm((prev) => ({ ...prev, vehicleCategory: cat }))
                  }
                  className={`min-h-[44px] rounded-md text-xs font-bold border transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                    bookingForm.vehicleCategory === cat
                      ? "bg-[#101012] text-[#E5C13B] border-[#101012]"
                      : "bg-[#F4F5F6] text-[#111318] border-[#737A87]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor={branchSelectId}
              className="block text-xs font-semibold text-[#111318] mb-1"
            >
              Pilih Cabang Peby Motor *
            </label>
            <select
              id={branchSelectId}
              value={bookingForm.branchName}
              onChange={(e) =>
                setBookingForm((prev) => ({ ...prev, branchName: e.target.value }))
              }
              className="w-full min-h-[44px] px-3 rounded-md border border-[#737A87] text-base sm:text-sm bg-white text-[#111318]"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={serviceNameInputId}
              className="block text-xs font-semibold text-[#111318] mb-1"
            >
              Paket Layanan / Pemasangan Part *
            </label>
            <input
              id={serviceNameInputId}
              type="text"
              required
              value={bookingForm.serviceName}
              onChange={(e) =>
                setBookingForm((prev) => ({ ...prev, serviceName: e.target.value }))
              }
              className="w-full min-h-[44px] px-3 rounded-md border border-[#737A87] text-base sm:text-sm text-[#111318]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={plateInputId}
                className="block text-xs font-semibold text-[#111318] mb-1"
              >
                Plat Nomor Kendaraan
              </label>
              <input
                id={plateInputId}
                type="text"
                placeholder="B 4821 KXY"
                value={bookingForm.plateNumber}
                onChange={(e) =>
                  setBookingForm((prev) => ({
                    ...prev,
                    plateNumber: e.target.value,
                  }))
                }
                className="w-full min-h-[44px] px-3 rounded-md border border-[#737A87] font-mono text-base sm:text-sm text-[#111318]"
              />
            </div>
            <div>
              <label
                htmlFor={scheduleInputId}
                className="block text-xs font-semibold text-[#111318] mb-1"
              >
                Rencana Waktu Kunjungan
              </label>
              <input
                id={scheduleInputId}
                type="text"
                value={bookingForm.schedule}
                onChange={(e) =>
                  setBookingForm((prev) => ({ ...prev, schedule: e.target.value }))
                }
                className="w-full min-h-[44px] px-3 rounded-md border border-[#737A87] text-base sm:text-sm text-[#111318]"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setBookingOpen(false)}
              className="w-28"
            >
              Batal
            </Button>
            <Button type="submit" variant="whatsapp" fullWidth>
              Kirim Booking ke WA Cabang →
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
