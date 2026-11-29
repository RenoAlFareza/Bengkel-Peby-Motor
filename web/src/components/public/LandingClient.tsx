"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Cog,
  Disc,
  Droplet,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  Wrench,
  X,
  Zap,
  MapPin,
  Clock,
  Phone,
  ArrowRight,
  ExternalLink,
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

function ServiceIcon({ name }: { name: string }) {
  const cls = "w-5 h-5 text-[#E5C13B]";
  switch (name) {
    case "zap":
      return <Zap className={cls} />;
    case "droplet":
      return <Droplet className={cls} />;
    case "disc":
      return <Disc className={cls} />;
    case "wrench":
      return <Wrench className={cls} />;
    case "shield":
      return <ShieldCheck className={cls} />;
    default:
      return <Cog className={cls} />;
  }
}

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
    <div className="min-h-screen bg-[#0E0F12] text-[#F9FAFB]">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-[#121317]/95 backdrop-blur border-b border-[#2D313B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/assets/brand/logo-central.webp"
              alt="Peby Motor Central"
              className="h-12 w-auto object-contain rounded"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#D1D5DB]">
            <a href="#beranda" className="hover:text-[#E5C13B] transition-colors">
              Beranda
            </a>
            <a href="#layanan" className="hover:text-[#E5C13B] transition-colors">
              Layanan Bengkel
            </a>
            <a href="#produk" className="hover:text-[#E5C13B] transition-colors">
              Produk Brand
            </a>
            <a href="#cabang" className="hover:text-[#E5C13B] transition-colors">
              4 Cabang
            </a>
            <a href="#tentang" className="hover:text-[#E5C13B] transition-colors">
              Tentang Kami
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/cek-status"
              className="px-3.5 py-2 rounded-lg bg-[#E5C13B] text-[#111318] font-bold text-xs sm:text-sm hover:bg-[#C9A227] transition-colors whitespace-nowrap"
            >
              Cek Status Servis
            </Link>
            <button
              type="button"
              onClick={() => openBooking("Konsultasi / Booking Umum")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#16A34A] text-white font-semibold text-sm hover:bg-[#15803D] transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              Chat WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 rounded-lg bg-[#17191E] border border-[#2D313B] text-[#F9FAFB] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] h-full bg-[#121317] border-r border-[#2D313B] p-5 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <img
                  src="/assets/brand/logo-central.webp"
                  alt="Peby Motor Central"
                  className="h-10 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-lg bg-[#17191E] border border-[#2D313B] text-[#E5E7EB]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {[
                  { href: "#beranda", label: "Beranda" },
                  { href: "#layanan", label: "Layanan Motor & Mobil" },
                  { href: "#produk", label: "Produk Brand Shopee" },
                  { href: "#cabang", label: "4 Cabang Jabodetabek" },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className="block px-4 py-3 rounded-lg bg-[#17191E] text-sm font-semibold text-[#F9FAFB] hover:text-[#E5C13B]"
                  >
                    {item.label}
                  </a>
                ))}
                <Link
                  href="/cek-status"
                  className="block px-4 py-3 rounded-lg bg-[#21242B] text-sm font-bold text-[#E5C13B]"
                >
                  Cek Status Servis
                </Link>
              </div>
            </div>
            <div className="space-y-2.5 pt-4 border-t border-[#2D313B]">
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
                className="block w-full text-center py-2.5 rounded-lg bg-[#17191E] border border-[#2D313B] text-sm font-semibold text-[#D1D5DB]"
              >
                Login Portal Staff / Owner
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section id="beranda" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#17191E] border border-[#2D313B] text-[11px] font-bold tracking-wider text-[#E5C13B]">
              #TUNTASBERKUALITAS • 4 CABANG JABODETABEK
            </span>

            <h1 className="font-display-italic text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-white">
              JUJUR ADALAH KESEDERHANAAN YANG PALING MEWAH
            </h1>

            <p className="text-base text-[#B4B9C5] leading-relaxed">
              Bengkel motor, upgrade CVT &amp; bengkel mobil terpercaya dengan suku
              cadang 100% original bergaransi resmi, stok lengkap siap pasang, dan
              pantauan status servis transparan real-time.
            </p>

            {/* Quick Check Box */}
            <form
              onSubmit={handleQuickTrack}
              className="rounded-xl bg-[#17191E] border border-[#E5C13B]/50 p-4 space-y-3"
            >
              <p className="text-[11px] font-bold tracking-wider text-[#E5C13B]">
                CEK STATUS SERVIS REAL-TIME (TANPA LOGIN)
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="No. Resi / Plat Nomor (cth: B 4821 KXY)"
                    className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#21242B] border border-[#2D313B] text-sm text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#E5C13B]"
                  />
                </div>
                <Button type="submit" variant="gold" size="lg">
                  Cek Status
                </Button>
              </div>
            </form>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="whatsapp"
                size="lg"
                onClick={() => openBooking("Konsultasi & Booking Servis")}
              >
                <MessageCircle className="w-4 h-4" />
                Konsultasi / Booking WhatsApp
              </Button>
              <a
                href="#produk"
                className="inline-flex items-center gap-2 px-5 h-11 rounded-[10px] bg-[#17191E] border border-[#2D313B] text-sm font-semibold text-white hover:border-[#E5C13B] transition-colors"
              >
                Lihat Produk Brand
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-[#2D313B] bg-[#17191E] shadow-2xl">
              <img
                src="/assets/brand/facade-4-cabang.webp"
                alt="4 Cabang Peby Motor Jabodetabek"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { t: "100% Original", s: "Produk Resmi" },
                { t: "Ready Stock", s: "Siap Pasang" },
                { t: "Kirim Tiap Hari", s: "Jabodetabek & ID" },
                { t: "Tim Ahli", s: "Berpengalaman" },
              ].map((vp) => (
                <div
                  key={vp.t}
                  className="rounded-xl bg-[#17191E] border border-[#2D313B] px-3.5 py-3"
                >
                  <p className="text-xs font-bold text-[#E5C13B]">{vp.t}</p>
                  <p className="text-xs text-[#D1D5DB] mt-0.5">{vp.s}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Official Tagline Strip */}
      <div className="w-full border-y border-[#2D313B] bg-[#121317]">
        <img
          src="/assets/brand/tagline-strip.webp"
          alt="Jujur Adalah Kesederhanaan Yang Paling Mewah"
          className="w-full max-h-32 object-cover"
        />
      </div>

      {/* Layanan Section (DB-Driven, auto-hides Mobil tab/segment if MOBIL rows empty per UC #3) */}
      {(motorServices.length > 0 || hasMobil) && (
        <section id="layanan" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="space-y-4 mb-8">
            <p className="text-xs font-bold tracking-wider uppercase text-[#E5C13B]">
              LAYANAN BENGKEL MOTOR {hasMobil ? "& MOBIL" : ""}
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white">
              Perawatan &amp; Upgrade Performa {hasMobil ? "Motor & Mobil" : "Motor"} Terstandar
            </h2>
            <p className="text-sm sm:text-base text-[#B4B9C5] max-w-2xl">
              Ditangani teknisi berpengalaman dengan diagnosa transparan, estimasi
              jelas sebelum pengerjaan, dan garansi servis resmi.
            </p>

            {/* Tab Switcher */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setServiceTab("MOTOR_CVT")}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  serviceTab === "MOTOR_CVT" || !hasMobil
                    ? "bg-[#E5C13B] text-[#111318]"
                    : "bg-[#17191E] border border-[#2D313B] text-[#B4B9C5] hover:border-[#E5C13B]"
                }`}
              >
                Servis Motor &amp; Upgrade CVT
              </button>
              {hasMobil && (
                <button
                  type="button"
                  onClick={() => setServiceTab("MOBIL")}
                  className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    serviceTab === "MOBIL"
                      ? "bg-[#E5C13B] text-[#111318]"
                      : "bg-[#17191E] border border-[#2D313B] text-[#B4B9C5] hover:border-[#E5C13B]"
                  }`}
                >
                  Bengkel Mobil ({mobilServices.length} Layanan)
                </button>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeServices.map((srv) => (
              <div
                key={srv.id}
                className="rounded-2xl bg-[#17191E] border border-[#2D313B] p-6 flex flex-col justify-between gap-5 hover:border-[#E5C13B]/60 transition-colors"
              >
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-[#21242B] border border-[#2D313B] flex items-center justify-center">
                    <ServiceIcon name={srv.iconName} />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-white">
                    {srv.title}
                  </h3>
                  <p className="text-sm text-[#B4B9C5] leading-relaxed">
                    {srv.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#2D313B]">
                  <p className="text-xs font-semibold text-[#E5C13B]">
                    {srv.estimatedDuration} • {srv.priceLabel}
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#9CA3AF]">Estimasi &amp; Booking Jadwal</span>
                    <button
                      type="button"
                      onClick={() =>
                        openBooking(
                          srv.title,
                          srv.category === "MOBIL" ? "Bengkel Mobil" : "Motor & CVT"
                        )
                      }
                      className="font-bold text-[#E5C13B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      Booking Layanan <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Official Strip PRODUK BRAND */}
      <div className="w-full border-y border-[#2D313B]">
        <img
          src="/assets/brand/strip-produk-brand.webp"
          alt="Produk Brand Peby Motor Central"
          className="w-full max-h-36 object-cover"
        />
      </div>

      {/* Produk Brand & Katalog Shopee */}
      <section id="produk" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="space-y-4">
          <p className="text-xs font-bold tracking-wider uppercase text-[#E5C13B]">
            KATALOG RESMI SHOPEE • PEBY MOTOR CENTRAL
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white">
            Produk Brand Performa &amp; Spare Part 100% Original
          </h2>
          <p className="text-sm sm:text-base text-[#B4B9C5] max-w-2xl">
            Tersedia lengkap dan siap pasang di seluruh 4 cabang Jabodetabek
            maupun pengiriman setiap hari melalui Official Store Shopee.
          </p>

          {/* Filter Chips */}
          <div className="flex flex-wrap gap-2.5 pt-2">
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
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  partCat === cat
                    ? "bg-[#E5C13B] text-[#111318]"
                    : "bg-[#17191E] border border-[#2D313B] text-[#D1D5DB] hover:border-[#E5C13B]"
                }`}
              >
                {cat === "Semua" ? `Semua (${spareParts.length})` : cat}
              </button>
            ))}
          </div>
          <p className="text-xs font-medium text-[#E5C13B]">
            Klik kartu produk atau poster di bawah untuk melihat Quick View
            spesifikasi, harga &amp; ketersediaan stok live di 4 cabang.
          </p>
        </div>

        {/* Interactive SKU Catalog Grid (DB-Driven + Real Shopee Images) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredParts.map((part) => {
            const totalStock = part.branchStocks.reduce((s, b) => s + b.qty, 0);
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => setQuickViewPart(part)}
                className="group text-left rounded-2xl bg-[#17191E] border border-[#2D313B] overflow-hidden hover:border-[#E5C13B] transition-all cursor-pointer flex flex-col"
              >
                <div className="aspect-square w-full bg-[#121317] overflow-hidden">
                  <img
                    src={part.imageUrl}
                    alt={part.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2 w-full">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#E5C13B]">
                      {part.brand} • {part.category}
                    </span>
                    <h3 className="font-heading text-sm font-bold text-white mt-0.5 line-clamp-2">
                      {part.name}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#2D313B]">
                    <span className="text-sm font-bold text-[#E5C13B]">
                      {formatRupiah(part.price)}
                    </span>
                    <span className="text-[11px] text-[#34D399] font-semibold">
                      Stok: {totalStock}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 8 Etalase Brand Banners */}
        <div className="space-y-4">
          <h3 className="font-heading text-xl font-bold text-white">
            Etalase Brand Resmi (6 Brand Performa &amp; Produk Unggulan)
          </h3>
          <div className="grid sm:grid-cols-2 gap-5">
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
                className="rounded-2xl overflow-hidden border border-[#2D313B] hover:border-[#E5C13B] transition-colors cursor-pointer"
              >
                <img
                  src={bn.img}
                  alt={bn.title}
                  className="w-full h-auto object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* 8 New Product Releases */}
        <div className="space-y-4">
          <h3 className="font-heading text-xl font-bold text-white">
            Rilisan Produk Terbaru — Spesifikasi &amp; Teknologi Terkini
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {NEW_RELEASES.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => {
                  const match = spareParts[idx % spareParts.length];
                  if (match) setQuickViewPart(match);
                }}
                className="rounded-xl overflow-hidden border border-[#2D313B] hover:border-[#E5C13B] transition-colors cursor-pointer"
              >
                <img
                  src={src}
                  alt={`Rilisan Terbaru ${idx + 1}`}
                  className="w-full h-auto object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Official Brand Partner */}
      <section className="border-y border-[#2D313B] bg-[#121317]">
        <img
          src="/assets/brand/strip-official-partner.webp"
          alt="Official Brand Partner"
          className="w-full max-h-36 object-cover"
        />
        <div className="max-w-5xl mx-auto px-4 py-10">
          <img
            src="/assets/brand/partner-grid.webp"
            alt="Partner Resmi Peby Motor Central"
            className="w-full rounded-2xl border border-[#2D313B]"
          />
        </div>
      </section>

      {/* 4 Cabang Jabodetabek (DB-Driven) */}
      <section id="cabang" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#E5C13B]">
            JARINGAN BENGKEL RESMI
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white mt-1">
            Kunjungi 4 Cabang Peby Motor di Jabodetabek
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {branches.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl bg-[#17191E] border border-[#2D313B] p-6 space-y-4"
            >
              {b.imageUrl && (
                <div className="rounded-xl overflow-hidden border border-[#2D313B] h-40 bg-[#121317]">
                  <img
                    src={b.imageUrl}
                    alt={b.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-[#E5C13B] uppercase">
                  {b.branchType}
                </span>
                <h3 className="font-heading text-xl font-bold text-white">
                  {b.name}
                </h3>
                <p className="text-sm text-[#B4B9C5] flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#E5C13B] shrink-0 mt-0.5" />
                  {b.address}
                </p>
                <p className="text-xs text-[#9CA3AF] flex items-center gap-4 pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#E5C13B]" />
                    {b.openHours}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#E5C13B]" />
                    {b.contact}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <Button
                  variant="whatsapp"
                  size="sm"
                  onClick={() => {
                    setBookingForm((prev) => ({ ...prev, branchName: b.name }));
                    setBookingOpen(true);
                  }}
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Booking / Chat Cabang
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tentang Kami */}
      <section id="tentang" className="border-t border-[#2D313B] bg-[#121317] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <img
              src="/assets/brand/logo-central.webp"
              alt="Peby Motor Central"
              className="h-16 w-auto object-contain"
            />
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { v: `${branches.length} Cabang`, l: "Jabodetabek" },
                { v: "20+ Brand", l: "Part Resmi" },
                { v: "100%", l: "Original" },
              ].map((st) => (
                <div
                  key={st.v}
                  className="rounded-xl bg-[#17191E] border border-[#2D313B] p-3 text-center"
                >
                  <p className="font-heading text-lg font-bold text-[#E5C13B]">
                    {st.v}
                  </p>
                  <p className="text-xs text-[#9CA3AF]">{st.l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-bold tracking-wider uppercase text-[#E5C13B]">
              TENTANG PEBY MOTOR CENTRAL
            </p>
            <h2 className="font-heading text-3xl font-bold text-white">
              Kejujuran Teknis &amp; Kualitas Spare Part Tanpa Kompromi
            </h2>
            <p className="text-sm sm:text-base text-[#B4B9C5] leading-relaxed">
              Berangkat dari prinsip{" "}
              <strong className="text-white">
                &ldquo;Jujur Adalah Kesederhanaan Yang Paling Mewah&rdquo;
              </strong>
              , Peby Motor Central berkembang melayani pengendara motor dan
              pemilik mobil di Jabodetabek melalui 4 cabang terintegrasi: Depok,
              Jakarta Timur, Pamulang, dan Bekasi.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2D313B] bg-[#0B0C0F] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-heading font-bold text-white">
              PEBY MOTOR CENTRAL
            </p>
            <p className="text-xs text-[#9CA3AF]">
              © 2026 Bengkel Peby Motor Central • #TuntasBerkualitas • 4 Cabang
              Jabodetabek
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link href="/cek-status" className="text-[#E5C13B] font-semibold hover:underline">
              Cek Status Servis
            </Link>
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-lg bg-[#17191E] border border-[#2D313B] text-[#D1D5DB] hover:border-[#E5C13B]"
            >
              Login Staff (Owner / Admin / Mekanik)
            </Link>
          </div>
        </div>
      </footer>

      {/* Modal 1: Quick View Produk */}
      <Modal
        open={!!quickViewPart}
        onClose={() => setQuickViewPart(null)}
        eyebrow={`QUICK VIEW PRODUK OFFICIAL SHOPEE • ${quickViewPart?.category || ""}`}
        title={quickViewPart?.name || ""}
        dark
        maxWidthClass="max-w-2xl"
      >
        {quickViewPart && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-12 gap-5">
              <div className="sm:col-span-5 rounded-xl overflow-hidden bg-[#121317] border border-[#2D313B]">
                <img
                  src={quickViewPart.imageUrl}
                  alt={quickViewPart.name}
                  className="w-full h-52 object-cover"
                />
              </div>
              <div className="sm:col-span-7 space-y-2.5">
                <p className="text-xs text-[#9CA3AF]">
                  SKU: <span className="font-semibold text-white">{quickViewPart.sku}</span> •{" "}
                  {quickViewPart.brand} Original
                </p>
                <p className="font-heading text-2xl font-bold text-[#E5C13B]">
                  {formatRupiah(quickViewPart.price)}
                </p>
                <p className="text-xs text-[#D1D5DB] leading-relaxed">
                  <strong>Kompatibel:</strong> {quickViewPart.compatibility}
                </p>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  {quickViewPart.description}
                </p>
                <div className="pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-2">
                    Ketersediaan Stok Siap Pasang di 4 Cabang:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {quickViewPart.branchStocks.map((bs) => (
                      <div
                        key={bs.branch.id}
                        className="rounded-lg bg-[#21242B] border border-[#2D313B] px-2.5 py-2"
                      >
                        <p className="text-[10px] text-[#9CA3AF]">
                          {bs.branch.code}
                        </p>
                        <p
                          className={`text-xs font-bold ${
                            bs.qty === 0
                              ? "text-[#F87171]"
                              : bs.qty < 5
                              ? "text-[#FBBF24]"
                              : "text-[#34D399]"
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
                href={quickViewPart.shopeeUrl || "https://shopee.co.id/pebymotorcentral"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-11 rounded-[10px] bg-[#E5C13B] text-[#111318] font-bold text-sm hover:bg-[#C9A227]"
              >
                Beli di Shopee Official <ExternalLink className="w-4 h-4" />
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
                Booking Pasang via WA <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal 2: Booking Servis via WhatsApp */}
      <Modal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        eyebrow="BOOKING SERVIS & PEMASANGAN PART"
        title="Jadwalkan Kunjungan Bengkel"
        subtitle="Formulir ini otomatis terhubung ke WhatsApp Admin bengkel."
      >
        <form onSubmit={submitWhatsAppBooking} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(["Motor & CVT", "Bengkel Mobil"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  setBookingForm((prev) => ({ ...prev, vehicleCategory: cat }))
                }
                className={`h-10 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  bookingForm.vehicleCategory === cat
                    ? "bg-[#111318] text-[#E5C13B] border-[#111318]"
                    : "bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Pilih Cabang Peby Motor *
            </label>
            <select
              value={bookingForm.branchName}
              onChange={(e) =>
                setBookingForm((prev) => ({ ...prev, branchName: e.target.value }))
              }
              className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] text-sm bg-white"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1">
              Paket Layanan / Pemasangan Part *
            </label>
            <input
              type="text"
              required
              value={bookingForm.serviceName}
              onChange={(e) =>
                setBookingForm((prev) => ({ ...prev, serviceName: e.target.value }))
              }
              className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1">
                Plat Nomor Kendaraan
              </label>
              <input
                type="text"
                placeholder="B 4821 KXY"
                value={bookingForm.plateNumber}
                onChange={(e) =>
                  setBookingForm((prev) => ({ ...prev, plateNumber: e.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1">
                Rencana Waktu Kunjungan
              </label>
              <input
                type="text"
                value={bookingForm.schedule}
                onChange={(e) =>
                  setBookingForm((prev) => ({ ...prev, schedule: e.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] text-sm"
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
