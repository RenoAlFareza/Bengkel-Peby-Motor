"use client";

import React, { useEffect, useId, useState } from "react";
import { AlertTriangle, Minus, Plus, Printer, Search, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatDateTimeId, formatRupiah } from "@/lib/format";

interface PosPart {
  id: string;
  sku: string;
  name: string;
  price: number;
  imageUrl: string;
  branchQty: number;
}

interface CartItem {
  part: PosPart;
  qty: number;
}

interface ReceiptData {
  invoiceNo: string;
  createdAt: string;
  paymentMethod: string;
  grandTotal: number;
  amountPaid: number;
  changeAmount: number;
  branch: { name: string; address: string };
  cashier: { fullName: string };
  items: Array<{ id: string; nameSnapshot: string; qty: number; lineTotal: number }>;
}

export default function AdminKasirPosPage() {
  const searchId = useId();
  const custNameId = useId();
  const cashInputId = useId();

  const [parts, setParts] = useState<PosPart[]>([]);
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"TUNAI" | "QRIS" | "TRANSFER">("QRIS");
  const [customerName, setCustomerName] = useState("Pelanggan Umum");
  const [cashReceived, setCashReceived] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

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

  const addToCart = (part: PosPart) => {
    setErrorMsg(null);
    if (part.branchQty <= 0) {
      setErrorMsg(`Stok ${part.name} habis (0 unit).`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.part.id === part.id);
      if (idx >= 0) {
        const nextQty = prev[idx].qty + 1;
        if (nextQty > part.branchQty) {
          setErrorMsg("Stok tidak mencukupi");
          return prev;
        }
        return prev.map((it, i) => (i === idx ? { ...it, qty: nextQty } : it));
      }
      return [...prev, { part, qty: 1 }];
    });
  };

  const updateCartQty = (partId: string, delta: number) => {
    setErrorMsg(null);
    setCart((prev) =>
      prev
        .map((it) => {
          if (it.part.id !== partId) return it;
          const next = it.qty + delta;
          if (next > it.part.branchQty) {
            setErrorMsg("Stok tidak mencukupi");
            return it;
          }
          return { ...it, qty: next };
        })
        .filter((it) => it.qty > 0)
    );
  };

  const subtotal = cart.reduce((s, it) => s + it.part.price * it.qty, 0);
  const amountPaidNum =
    paymentMethod === "TUNAI" && cashReceived
      ? Number(cashReceived)
      : subtotal;
  const changeAmount = Math.max(0, amountPaidNum - subtotal);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setErrorMsg(null);

    const res = await fetch("/api/admin/pos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        paymentMethod,
        amountPaid: amountPaidNum,
        items: cart.map((c) => ({ sparePartId: c.part.id, qty: c.qty })),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Gagal memproses transaksi");
      return;
    }

    setReceipt(data.transaction);
    setCart([]);
    setCashReceived("");
    await loadParts();
  };

  const filtered = parts.filter((p) => {
    if (!q.trim()) return true;
    const s = q.toLowerCase();
    return p.sku.toLowerCase().includes(s) || p.name.toLowerCase().includes(s);
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#111318]">
          Kasir POS — Penjualan Spare Part
        </h1>
        <p className="text-sm text-[#525866]">
          Pilih produk untuk masuk ke keranjang kasir. Stok cabang otomatis
          terpotong setelah nota lunas tersimpan.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 min-w-0 space-y-4">
          <div>
            <label
              htmlFor={searchId}
              className="block text-[11px] font-semibold text-[#525866] mb-1"
            >
              Cari Produk / Kode SKU
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#525866] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari kode SKU / nama spare part..."
                className="w-full min-h-[44px] pl-10 pr-4 rounded-md bg-white border border-[#737A87] text-base sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="rounded-lg bg-white border border-[#D8DCE3] p-3 flex flex-col justify-between gap-2.5"
              >
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  width={180}
                  height={180}
                  className="w-full aspect-square rounded-md object-cover border border-[#ECEEF2] block"
                />
                <div>
                  <p className="text-xs font-semibold text-[#111318] line-clamp-2">
                    {p.name}
                  </p>
                  <p className="font-mono text-[11px] font-bold text-[#7C5A00] tabular-nums mt-1">
                    {formatRupiah(p.price)} · Stok: {p.branchQty}
                  </p>
                </div>
                <Button
                  variant="dark"
                  size="sm"
                  fullWidth
                  disabled={p.branchQty === 0}
                  onClick={() => addToCart(p)}
                >
                  {p.branchQty === 0 ? "Stok Habis" : "+ Tambah"}
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-lg bg-white border border-[#D8DCE3] p-5 space-y-4 sticky top-20">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-[#111318]">
              Keranjang Kasir
            </h2>
            <span className="font-mono text-xs font-bold text-[#7C5A00] tabular-nums">
              {cart.length} Item
            </span>
          </div>

          <div>
            <label
              htmlFor={custNameId}
              className="block text-[11px] font-semibold text-[#525866] mb-1"
            >
              Nama Customer
            </label>
            <input
              id={custNameId}
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nama Customer"
              className="w-full min-h-[44px] sm:min-h-9 px-3 rounded-md border border-[#737A87] text-base sm:text-xs"
            />
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto divide-y divide-[#ECEEF2]">
            {cart.length === 0 ? (
              <p className="text-xs text-[#525866] py-6 text-center">
                Belum ada barang di keranjang.
              </p>
            ) : (
              cart.map((it) => (
                <div
                  key={it.part.id}
                  className="pt-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate text-[#111318]">
                      {it.part.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#525866] tabular-nums">
                      @ {formatRupiah(it.part.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Kurangi jumlah ${it.part.name}`}
                      onClick={() => updateCartQty(it.part.id, -1)}
                      className="min-w-[36px] min-h-[36px] rounded-md bg-[#ECEEF2] text-[#111318] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <span className="font-mono text-xs font-bold w-6 text-center tabular-nums">
                      {it.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tambah jumlah ${it.part.name}`}
                      onClick={() => updateCartQty(it.part.id, 1)}
                      className="min-w-[36px] min-h-[36px] rounded-md bg-[#ECEEF2] text-[#111318] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="font-mono text-xs font-bold w-20 text-right tabular-nums">
                    {formatRupiah(it.part.price * it.qty)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Hapus ${it.part.name} dari keranjang`}
                    onClick={() => updateCartQty(it.part.id, -it.qty)}
                    className="text-[#B42318] min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-[#D8DCE3] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#525866]">Subtotal</span>
              <span className="font-mono font-semibold tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="font-heading text-sm font-bold text-[#111318]">
                Grand Total (Auto Hitung)
              </span>
              <span className="font-mono text-xl font-bold text-[#7C5A00] tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(["TUNAI", "QRIS", "TRANSFER"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPaymentMethod(m)}
                className={`min-h-[44px] sm:min-h-9 rounded-md font-mono text-xs font-bold border transition-[background-color,color] duration-150 cursor-pointer ${
                  paymentMethod === m
                    ? "bg-[#101012] text-[#E5C13B] border-[#101012]"
                    : "bg-white text-[#111318] border-[#737A87]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {paymentMethod === "TUNAI" && (
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label
                  htmlFor={cashInputId}
                  className="block text-[#525866] mb-1"
                >
                  Uang Diterima
                </label>
                <input
                  id={cashInputId}
                  type="number"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  placeholder={String(subtotal)}
                  className="w-full min-h-[44px] sm:min-h-9 px-2.5 rounded-md border border-[#737A87] font-mono text-base sm:text-xs font-bold tabular-nums"
                />
              </div>
              <div>
                <span className="block text-[#525866] mb-1">Kembalian</span>
                <div className="min-h-[44px] sm:min-h-9 px-2.5 rounded-md bg-[#F4F5F6] border border-[#D8DCE3] flex items-center font-mono font-bold tabular-nums">
                  {formatRupiah(changeAmount)}
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <p
              role="alert"
              className="text-xs font-bold text-[#912018] flex items-center gap-1.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />{" "}
              {errorMsg}
            </p>
          )}

          <Button
            variant="gold"
            size="lg"
            fullWidth
            disabled={cart.length === 0}
            onClick={handleCheckout}
          >
            Selesaikan Transaksi &amp; Cetak Nota
          </Button>
          <p className="text-[11px] font-medium text-[#14532D]">
            Stok cabang otomatis terpotong setelah transaksi selesai disimpan.
          </p>
        </div>
      </div>

      <Modal
        open={!!receipt}
        onClose={() => setReceipt(null)}
        eyebrow="TRANSAKSI BERHASIL · STOK TERPOTONG"
        title={receipt ? `Struk Nota ${receipt.invoiceNo}` : ""}
        borderAccent="success"
      >
        {receipt && (
          <div className="space-y-4">
            <div className="thermal-receipt rounded-md bg-[#F4F5F6] border border-[#D8DCE3] p-4 font-mono text-xs space-y-1.5 text-[#111318]">
              <p className="font-bold">{receipt.branch.name}</p>
              <p>{receipt.branch.address}</p>
              <p className="tabular-nums">
                {formatDateTimeId(receipt.createdAt)} · Kasir:{" "}
                {receipt.cashier.fullName}
              </p>
              <p>Metode Bayar: {receipt.paymentMethod} (LUNAS)</p>
              <div className="border-t border-dashed border-[#737A87] my-2" />
              {receipt.items.map((it) => (
                <div key={it.id} className="flex justify-between gap-2 tabular-nums">
                  <span>
                    {it.qty}× {it.nameSnapshot}
                  </span>
                  <span>{formatRupiah(it.lineTotal)}</span>
                </div>
              ))}
              <div className="border-t border-dashed border-[#737A87] my-2" />
              <div className="flex justify-between font-bold text-sm tabular-nums">
                <span>GRAND TOTAL</span>
                <span>{formatRupiah(receipt.grandTotal)}</span>
              </div>
              <div className="flex justify-between tabular-nums">
                <span>Kembalian</span>
                <span>{formatRupiah(receipt.changeAmount)}</span>
              </div>
              <p className="text-center pt-2">Terima kasih · #TuntasBerkualitas</p>
            </div>
            <div className="flex gap-3 no-print">
              <Button variant="dark" fullWidth onClick={() => window.print()}>
                <Printer className="w-4 h-4" aria-hidden="true" /> Cetak Struk Thermal
              </Button>
              <Button variant="gold" fullWidth onClick={() => setReceipt(null)}>
                Selesai / Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
