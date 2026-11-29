"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  const [parts, setParts] = useState<SparePartRow[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("ALL");
  const [sortBy, setSortBy] = useState<"sku" | "qty" | "price">("sku");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  // Create/Edit modal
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

  // Delete confirm modal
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
          <h1 className="font-heading text-2xl font-bold">
            Master Spare Part &amp; Katalog SKU
          </h1>
          <p className="text-sm text-[#6B7280]">
            Kelola profil barang, kode SKU, kategori, dan harga dasar inventaris
            cabang.
          </p>
        </div>
        <Button variant="gold" onClick={openCreate}>
          <Plus className="w-4 h-4" /> Tambah Spare Part Baru
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-60 max-w-sm">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari kode SKU atau nama barang..."
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-white border border-[#D1D5DB] text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "CVT", "Pengapian", "Injeksi", "Mesin", "Suspensi", "Pengereman", "Oli"].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 h-9 rounded-lg text-xs font-semibold border cursor-pointer ${
                  category === cat
                    ? "bg-[#111318] text-white border-[#111318]"
                    : "bg-white text-[#4B5563] border-[#E5E7EB]"
                }`}
              >
                {cat === "ALL" ? `Semua (${parts.length})` : cat}
              </button>
            )
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F3F4F6] text-[11px] font-bold text-[#4B5563] uppercase">
              <tr>
                <th className="px-4 py-3">FOTO</th>
                <th className="px-4 py-3">KODE SKU</th>
                <th className="px-4 py-3">NAMA SPARE PART</th>
                <th className="px-4 py-3">BRAND</th>
                <th className="px-4 py-3">KATEGORI</th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("qty");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer"
                  >
                    STOK CABANG <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("price");
                      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer"
                  >
                    HARGA JUAL <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-2.5">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="w-10 h-10 rounded-lg object-cover border border-[#E5E7EB]"
                    />
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-[#856100]">
                    {p.sku}
                  </td>
                  <td className="px-4 py-2.5 font-medium">{p.name}</td>
                  <td className="px-4 py-2.5 text-[#6B7280]">{p.brand}</td>
                  <td className="px-4 py-2.5 text-[#6B7280]">{p.category}</td>
                  <td
                    className={`px-4 py-2.5 font-semibold ${
                      p.branchQty === 0
                        ? "text-[#B42318]"
                        : p.branchQty < 5
                        ? "text-[#92400E]"
                        : "text-[#111318]"
                    }`}
                  >
                    {p.branchQty} unit
                  </td>
                  <td className="px-4 py-2.5 font-semibold">
                    {formatRupiah(p.price)}
                  </td>
                  <td className="px-4 py-2.5 space-x-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="font-semibold text-[#B42318] hover:underline cursor-pointer"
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

      {/* Modal Tambah / Ubah Spare Part */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow="MODAL FORM • TAMBAH / UBAH BARANG"
        title={editing ? `Ubah Data ${editing.sku}` : "Tambah Data Spare Part"}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1">
              Kode Barang / SKU *
            </label>
            <input
              type="text"
              required
              disabled={!!editing}
              value={form.sku}
              onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
              placeholder="cth: BRT-BSI-001"
              className={`w-full h-10 px-3 rounded-lg border text-sm ${
                formError?.includes("Kode barang")
                  ? "bg-[#FEF2F2] border-[#B42318]"
                  : "border-[#D1D5DB]"
              } disabled:bg-[#F3F4F6]`}
            />
          </div>

          {formError && (
            <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-xs font-bold text-[#B42318] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1">
              Nama Spare Part *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1">
                Brand *
              </label>
              <input
                type="text"
                required
                value={form.brand}
                onChange={(e) =>
                  setForm((f) => ({ ...f, brand: e.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1">
                Kategori *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] text-sm bg-white"
              >
                {["CVT", "Pengapian", "Injeksi", "Mesin", "Suspensi", "Pengereman", "Kelistrikan", "Oli"].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          {!editing && (
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1">
                Harga Jual Awal (Rp) *
              </label>
              <input
                type="number"
                required
                value={form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: e.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] text-sm"
              />
            </div>
          )}

          {/* Upload File OR Pick from Shopee Gallery */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#4B5563]">
                Foto Produk (Upload atau Pilih Galeri Shopee)
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#856100] cursor-pointer hover:underline">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? "Mengunggah..." : "Upload File Baru"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUploadFile}
                />
              </label>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {SHOPEE_GALLERY.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, imageUrl: url }))}
                  className={`w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                    form.imageUrl === url
                      ? "border-[#E5C13B]"
                      : "border-[#E5E7EB]"
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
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

      {/* Modal Konfirmasi Hapus SKU */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Data Spare Part?"
        borderAccent="danger"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-[#111318]">
              {deleteTarget.sku} — {deleteTarget.name}
            </p>
            <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs font-medium text-[#B42318]">
              SKU ini masih memiliki <strong>{deleteTarget.branchQty} unit</strong>{" "}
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
