"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function OwnerError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#B42318] p-10 text-center space-y-4 max-w-lg mx-auto mt-10">
      <div className="w-12 h-12 mx-auto rounded-full bg-[#FEF2F2] text-[#B42318] flex items-center justify-center">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h2 className="font-heading text-xl font-bold text-[#111318]">
        Gagal Memuat Dashboard Operasional
      </h2>
      <p className="text-sm text-[#6B7280]">
        Koneksi ke server database terputus saat mengambil ringkasan 4 cabang.
        Silakan muat ulang halaman.
      </p>
      <button
        type="button"
        onClick={reset}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E5C13B] text-[#111318] text-sm font-bold cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        Coba Muat Ulang
      </button>
    </div>
  );
}
