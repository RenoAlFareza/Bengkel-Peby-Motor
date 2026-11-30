"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { AlertTriangle, ArrowUpDown, Plus, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatRupiah } from "@/lib/format";

interface SparePartRow {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  compatibility: string;
  description: string;
  price: number;
  imageUrl: string;
  branchQty: number;
}

const SHOPEE_GALLERY = [
  "/assets/products/busi-brt.jpg",
  "/assets/products/koil-brt.jpg",
  "/assets/products/kampas-proper.jpg",
  "/assets/products/tps-cpo.jpg",
  "/assets/products/pulley-jangeby.png",
  "/assets/products/waterpump-h4r.jpg",
  "/assets/products/keteng-proper.jpg",
  "/assets/products/roller-niuniu.jpg",
  "/assets/shopee/podium/pod-1-belt-niuniu.webp",
  "/assets/shopee/podium/pod-3-caliper-f1.webp",
];

export default function AdminMasterSparePartPage() {
  const searchInputId = useId();
  const skuId = useId();
  const nameId = useId();
  const brandId = useId();
  const catId = useId();
  const priceId = useId();
  const fileUploadId = useId();

  const [parts, setParts] = useState<SparePartRow[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("ALL");
  const [sortBy, setSortBy] = useState<"sku" | "qty" | "price">("sku");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SparePartRow | null>(null);
  const [form, setForm] = useState({
    sku: "",
    name: "",
    brand: "PROPER",
    category: "CVT",
    compatibility: "Yamaha NMAX, Aerox, Honda Vario 160, PCX",
    price: "85000",
    imageUrl: SHOPEE_GALLERY[0],
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SparePartRow | null>(null);

  const loadParts = async () => {
    const res = await fetch("/api/admin/spare-parts");
    if (res.ok) {
      const data = await res.json();
      setParts(data.parts || []);
    }
  };

  useEffect(() => {
    loadParts();
  }, []);

  const filtered = useMemo(() => {
    return parts
      .filter((p) => {
        if (category !== "ALL" && p.category !== category) return false;
        if (q.trim()) {
          const s = q.toLowerCase();
          return (
            p.sku.toLowerCase().includes(s) ||
            p.name.toLowerCase().includes(s) ||
            p.brand.toLowerCase().includes(s)
          );
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortBy === "qty") cmp = a.branchQty - b.branchQty;
        else if (sortBy === "price") cmp = a.price - b.price;
        else cmp = a.sku.localeCompare(b.sku);
        return sortDir === "asc" ? cmp : -cmp;
      });
  }, [parts, category, q, sortBy, sortDir]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      sku: "",
      name: "",
      brand: "PROPER",
      category: "CVT",
      compatibility: "Yamaha NMAX, Aerox, Honda Vario 160, PCX",
      price: "125000",
      imageUrl: SHOPEE_GALLERY[2],
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (p: SparePartRow) => {
    setEditing(p);
    setForm({
      sku: p.sku,
      name: p.name,
      brand: p.brand,
      category: p.category,
      compatibility: p.compatibility,
      price: String(p.price),
      imageUrl: p.imageUrl,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Gagal mengunggah gambar");
      } else {
        setForm((prev) => ({ ...prev, imageUrl: data.url }));
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const url = editing
      ? `/api/admin/spare-parts/${editing.id}`
      : "/api/admin/spare-parts";
    const method = editing ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        editing
          ? {
              name: form.name,
              brand: form.brand,
              category: form.category,
              compatibility: form.compatibility,
              imageUrl: form.imageUrl,
            }
          : {
              ...form,
              price: Number(form.price),
            }
      ),
    });

    const data = await res.json();
    if (!res.ok) {
      setFormError(data.error || "Gagal menyimpan spare part");
      return;
    }

    setModalOpen(false);
    await loadParts();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await fetch(`/api/admin/spare-parts/${deleteTarget.id}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    await loadParts();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#111318]">
            Master Spare Part &amp; Katalog SKU
          </h1>
          <p className="text-sm text-[#525866]">
            Kelola profil barang, kode SKU, kategori, dan harga dasar inventaris
            cabang.
          </p>
        </div>
        <Button variant="gold" onClick={openCreate}>
          <Plus className="w-4 h-4" aria-hidden="true" /> Tambah Spare Part Baru
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-60 max-w-sm">
          <label
            htmlFor={searchInputId}
            className="block text-[11px] font-semibold text-[#525866] mb-1"
          >
            Cari SKU / Nama Barang
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#525866] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={searchInputId}
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari kode SKU atau nama barang..."
              className="w-full min-h-[44px] sm:min-h-10 pl-9 pr-3 rounded-md bg-white border border-[#737A87] text-base sm:text-sm"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            "ALL",
            "CVT",
            "Pengapian",
            "Injeksi",
            "Mesin",
            "Suspensi",
            "Pengereman",
            "Oli",
          ].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 min-h-[44px] sm:min-h-9 rounded-md text-xs font-semibold tabular-nums border transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                category === cat
                  ? "bg-[#101012] text-[#E5C13B] border-[#101012]"
                  : "bg-white text-[#111318] border-[#737A87] hover:bg-[#ECEEF2]"
              }`}
            >
              {cat === "ALL" ? `Semua (${parts.length})` : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg bg-white border border-[#D8DCE3] overflow-hidden min-w-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#ECEEF2] font-mono text-[11px] font-bold text-[#525866] uppercase">
              <tr>
                <th className="px-4 py-3 sticky left-0 z-10 bg-[#ECEEF2] whitespace-nowrap">
                  KODE SKU
                </th>
                <th className="px-4 py-3">FOTO</th>
                <th className="px-4 py-3">NAMA SPARE PART</th>
                <th className="px-4 py-3">BRAND</th>
                <th className="px-4 py-3">KATEGORI</th>
                <th className="px-4 py-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("qty");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer min-h-[32px]"
                  >
                    STOK CABANG <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("price");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer min-h-[32px]"
                  >
                    HARGA JUAL <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8DCE3]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#F4F5F6]">
                  <td className="px-4 py-2.5 sticky left-0 z-10 bg-white font-mono font-semibold text-[#7C5A00] whitespace-nowrap">
                    {p.sku}
                  </td>
                  <td className="px-4 py-2.5">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      width={40}
                      height={40}
                      className="w-10 h-10 rounded-md object-cover border border-[#D8DCE3] block"
                    />
                  </td>
                  <td className="px-4 py-2.5 font-medium text-[#111318]">
                    {p.name}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[#525866]">
                    {p.brand}
                  </td>
                  <td className="px-4 py-2.5 text-[#525866]">{p.category}</td>
                  <td
                    className={`px-4 py-2.5 font-mono font-semibold tabular-nums whitespace-nowrap ${
                      p.branchQty === 0
                        ? "text-[#B42318]"
                        : p.branchQty < 5
                        ? "text-[#7C5A00]"
                        : "text-[#111318]"
                    }`}
                  >
                    {p.branchQty} unit
                  </td>
                  <td className="px-4 py-2.5 font-mono font-semibold tabular-nums whitespace-nowrap">
                    {formatRupiah(p.price)}
                  </td>
                  <td className="px-4 py-2.5 space-x-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="font-semibold text-[#111318] underline underline-offset-2 cursor-pointer"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="font-semibold text-[#B42318] underline underline-offset-2 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow="MODAL FORM · TAMBAH / UBAH BARANG"
        title={editing ? `Ubah Data ${editing.sku}` : "Tambah Data Spare Part"}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label
              htmlFor={skuId}
              className="block text-xs font-semibold text-[#111318] mb-1"
            >
              Kode Barang / SKU *
            </label>
            <input
              id={skuId}
              type="text"
              required
              disabled={!!editing}
              value={form.sku}
              onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
              placeholder="cth: BRT-BSI-001"
              className={`w-full min-h-[44px] sm:min-h-10 px-3 rounded-md border font-mono text-base sm:text-sm ${
                formError?.includes("Kode barang")
                  ? "bg-[#FEF2F2] border-[#B42318]"
                  : "border-[#737A87]"
              } disabled:bg-[#ECEEF2]`}
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-md bg-[#FEF2F2] border border-[#B42318] px-3 py-2 text-xs font-bold text-[#912018] flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor={nameId}
              className="block text-xs font-semibold text-[#111318] mb-1"
            >
              Nama Spare Part *
            </label>
            <input
              id={nameId}
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full min-h-[44px] sm:min-h-10 px-3 rounded-md border border-[#737A87] text-base sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={brandId}
                className="block text-xs font-semibold text-[#111318] mb-1"
              >
                Brand *
              </label>
              <input
                id={brandId}
                type="text"
                required
                value={form.brand}
                onChange={(e) =>
                  setForm((f) => ({ ...f, brand: e.target.value }))
                }
                className="w-full min-h-[44px] sm:min-h-10 px-3 rounded-md border border-[#737A87] text-base sm:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor={catId}
                className="block text-xs font-semibold text-[#111318] mb-1"
              >
                Kategori *
              </label>
              <select
                id={catId}
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value }))
                }
                className="w-full min-h-[44px] sm:min-h-10 px-3 rounded-md border border-[#737A87] text-base sm:text-sm bg-white"
              >
                {[
                  "CVT",
                  "Pengapian",
                  "Injeksi",
                  "Mesin",
                  "Suspensi",
                  "Pengereman",
                  "Kelistrikan",
                  "Oli",
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!editing && (
            <div>
              <label
                htmlFor={priceId}
                className="block text-xs font-semibold text-[#111318] mb-1"
              >
                Harga Jual Awal (Rp) *
              </label>
              <input
                id={priceId}
                type="number"
                required
                value={form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: e.target.value }))
                }
                className="w-full min-h-[44px] sm:min-h-10 px-3 rounded-md border border-[#737A87] font-mono text-base sm:text-sm tabular-nums"
              />
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#111318]">
                Foto Produk (Upload atau Pilih Galeri Shopee)
              </span>
              <label
                htmlFor={fileUploadId}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-2 text-xs font-semibold text-[#7C5A00] cursor-pointer underline underline-offset-2"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {uploading ? "Mengunggah..." : "Upload File Baru"}
                <input
                  id={fileUploadId}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleUploadFile}
                />
              </label>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {SHOPEE_GALLERY.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  aria-label={`Pilih foto galeri ${idx + 1}`}
                  onClick={() => setForm((f) => ({ ...f, imageUrl: url }))}
                  className={`w-12 h-12 rounded-md overflow-hidden border-2 shrink-0 cursor-pointer ${
                    form.imageUrl === url
                      ? "border-[#E5C13B]"
                      : "border-[#D8DCE3]"
                  }`}
                >
                  <img
                    src={url}
                    alt={`Opsi foto ${idx + 1}`}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover block"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="gold" fullWidth>
              Simpan Barang
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Data Spare Part?"
        borderAccent="danger"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="font-mono text-sm font-semibold text-[#111318]">
              {deleteTarget.sku} — {deleteTarget.name}
            </p>
            <div className="rounded-md bg-[#FEF2F2] border border-[#B42318] p-3 text-xs font-medium text-[#912018]">
              SKU ini masih memiliki{" "}
              <strong className="font-mono tabular-nums">
                {deleteTarget.branchQty} unit
              </strong>{" "}
              stok fisik di cabang Anda. Penghapusan akan mengarsipkan SKU dari
              katalog aktif &amp; POS tanpa menghapus histori nota lama.
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                fullWidth
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </Button>
              <Button variant="danger" fullWidth onClick={handleConfirmDelete}>
                Ya, Hapus SKU
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
