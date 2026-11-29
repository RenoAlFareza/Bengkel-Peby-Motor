"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function PublicError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#0E0F12] text-[#F9FAFB] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-[#17191E] border border-[#B42318] p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#FEF2F2] text-[#B42318] flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h1 className="font-heading text-2xl font-bold">Koneksi Server Terganggu</h1>
        <p className="text-sm text-[#B4B9C5]">
          Sistem gagal memuat data halaman utama bengkel dari server. Pastikan
          koneksi database aktif lalu coba muat ulang.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E5C13B] text-[#111318] font-bold text-sm hover:bg-[#C9A227] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Muat Ulang Halaman
        </button>
      </div>
    </div>
  );
}
