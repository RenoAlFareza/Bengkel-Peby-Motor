"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Lock, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";

type DemoRole = "OWNER" | "ADMIN" | "MEKANIK";

const DEMO_CREDS: Record<
  DemoRole,
  { username: string; password: string; label: string }
> = {
  OWNER: {
    username: "owner.pebymotor",
    password: "owner123",
    label: "Owner",
  },
  ADMIN: {
    username: "admin.depok",
    password: "admin123",
    label: "Admin Cabang",
  },
  MEKANIK: {
    username: "mekanik.rian",
    password: "mekanik123",
    label: "Mekanik",
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [roleTab, setRoleTab] = useState<DemoRole>("OWNER");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const applyDemo = (role: DemoRole) => {
    setRoleTab(role);
    setUsername(DEMO_CREDS[role].username);
    setPassword(DEMO_CREDS[role].password);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error || "Username atau kata sandi salah. Silakan periksa kembali."
        );
      } else {
        router.push(data.redirectTo || "/owner");
        router.refresh();
      }
    } catch {
      setErrorMsg("Gangguan koneksi ke server. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="lg:col-span-5 bg-[#121317] text-white p-8 sm:p-12 flex flex-col justify-between gap-10">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#17191E] border border-[#2D313B] text-xs font-semibold text-[#D1D5DB] hover:border-[#E5C13B]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Website Publik
          </Link>
        </div>

        <div className="space-y-6">
          <img
            src="/assets/brand/logo-central.webp"
            alt="Peby Motor Central"
            className="h-20 w-auto object-contain rounded-lg"
          />
          <h1 className="font-display-italic text-3xl sm:text-4xl leading-tight text-white">
            JUJUR ADALAH KESEDERHANAAN YANG PALING MEWAH
          </h1>
          <p className="text-sm text-[#B4B9C5] leading-relaxed">
            Portal Operasional Terpusat Peby Motor Central untuk Owner, Admin
            Cabang, dan Mekanik di seluruh 4 cabang Jabodetabek.
          </p>
          <div className="flex flex-wrap gap-2">
            {["1. Depok", "2. Jakarta Timur", "3. Pamulang", "4. Bekasi"].map(
              (c) => (
                <span
                  key={c}
                  className="px-3 py-1 rounded-full bg-[#17191E] border border-[#E5C13B]/40 text-xs font-semibold text-[#E5C13B]"
                >
                  {c}
                </span>
              )
            )}
          </div>
        </div>

        <p className="text-xs text-[#6B7280]">
          #TuntasBerkualitas • Sistem Terintegrasi 4 Cabang
        </p>
      </div>

      {/* Right Login Card */}
      <div className="lg:col-span-7 bg-[#F4F5F7] flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5E7EB] shadow-xl p-8 space-y-6">
          <div>
            <p className="text-[11px] font-bold tracking-wider uppercase text-[#856100]">
              MASUK PORTAL INTERNAL
            </p>
            <h2 className="font-heading text-2xl font-bold text-[#111318] mt-1">
              Selamat Datang Kembali
            </h2>
          </div>

          {/* Role Tabs */}
          <div>
            <p className="text-xs font-medium text-[#4B5563] mb-2">
              Pilih Peran Akses
            </p>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F3F4F6]">
              {(["OWNER", "ADMIN", "MEKANIK"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleTab(r)}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    roleTab === r
                      ? "bg-white text-[#111318] shadow-xs"
                      : "text-[#6B7280] hover:text-[#111318]"
                  }`}
                >
                  {DEMO_CREDS[r].label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                Username / ID Pegawai
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="cth: owner.pebymotor"
                  className={`w-full h-11 pl-10 pr-4 rounded-lg border text-sm text-[#111318] focus:outline-none ${
                    errorMsg
                      ? "bg-[#FEF2F2] border-[#B42318]"
                      : "bg-white border-[#D1D5DB] focus:border-[#E5C13B]"
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full h-11 pl-10 pr-4 rounded-lg border text-sm text-[#111318] focus:outline-none ${
                    errorMsg
                      ? "bg-[#FEF2F2] border-[#B42318]"
                      : "bg-white border-[#D1D5DB] focus:border-[#E5C13B]"
                  }`}
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-lg bg-[#FEF2F2] border border-[#F87171] px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-medium text-[#B42318]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="gold"
              size="lg"
              fullWidth
              disabled={loading}
            >
              {loading
                ? "Memverifikasi..."
                : `Masuk sebagai ${DEMO_CREDS[roleTab].label}`}
            </Button>
          </form>

          {/* 3 Quick-Fill Demo Account Buttons for Sidang / Presentation */}
          <div className="pt-4 border-t border-[#E5E7EB] space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              Isi Cepat Akun Demo (Presentasi / Uji Coba):
            </p>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => applyDemo("OWNER")}
              >
                Owner
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => applyDemo("ADMIN")}
              >
                Admin Depok
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => applyDemo("MEKANIK")}
              >
                Mekanik
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-[#6B7280]">
              Lupa kata sandi? Hubungi IT Pusat
            </span>
            <span className="font-semibold text-[#856100]">
              SSO 4 Cabang Aktif
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
