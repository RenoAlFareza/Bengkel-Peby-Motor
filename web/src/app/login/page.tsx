"use client";

import React, { useId, useState } from "react";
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
  const userInputId = useId();
  const passInputId = useId();
  const errBoxId = useId();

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
    <div className="min-h-[100dvh] grid lg:grid-cols-12">
      <div className="lg:col-span-5 bg-[#101012] text-[#F4F4F5] p-6 sm:p-12 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-[#272A33]">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-md bg-[#16171B] border border-[#646A76] text-xs font-semibold text-[#F4F4F5] hover:border-[#E5C13B] transition-[border-color] duration-150"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Kembali ke Website Publik
          </Link>
        </div>

        <div className="space-y-6">
          <img
            src="/assets/brand/logo-central.webp"
            alt="Peby Motor Central"
            width={180}
            height={72}
            className="h-18 w-auto object-contain rounded"
          />
          <h1 className="font-display-italic text-[clamp(2rem,1.6rem+2vw,2.75rem)] text-[#F4F4F5]">
            JUJUR ADALAH KESEDERHANAAN YANG PALING MEWAH
          </h1>
          <p className="text-sm text-[#B8BCC6] leading-relaxed prose-measure">
            Portal Operasional Terpusat Peby Motor Central untuk Owner, Admin
            Cabang, dan Mekanik di seluruh 4 cabang Jabodetabek.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-px bg-[#272A33] border border-[#272A33] rounded-md overflow-hidden">
            {["1. Depok", "2. Jakarta Timur", "3. Pamulang", "4. Bekasi"].map(
              (c) => (
                <span
                  key={c}
                  className="bg-[#16171B] px-3 py-2 font-mono text-xs font-semibold text-[#E5C13B] tabular-nums"
                >
                  {c}
                </span>
              )
            )}
          </div>
        </div>

        <p className="font-mono text-xs text-[#9A9FA9]">
          #TuntasBerkualitas · Sistem Terintegrasi 4 Cabang
        </p>
      </div>

      <div className="lg:col-span-7 bg-[#F4F5F6] flex items-center justify-center p-5 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-lg border border-[#D8DCE3] p-6 sm:p-8 space-y-6">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.08em] uppercase text-[#7C5A00]">
              MASUK PORTAL INTERNAL
            </p>
            <h2 className="font-heading text-2xl font-bold text-[#111318] mt-1">
              Selamat Datang Kembali
            </h2>
          </div>

          <fieldset>
            <legend className="block text-xs font-semibold text-[#525866] mb-2">
              Pilih Peran Akses
            </legend>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[#ECEEF2] border border-[#D8DCE3]">
              {(["OWNER", "ADMIN", "MEKANIK"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleTab(r)}
                  className={`min-h-[44px] sm:min-h-9 rounded-sm text-xs font-semibold transition-[background-color,color] duration-150 cursor-pointer ${
                    roleTab === r
                      ? "bg-[#101012] text-[#E5C13B]"
                      : "text-[#525866] hover:text-[#111318]"
                  }`}
                >
                  {DEMO_CREDS[r].label}
                </button>
              ))}
            </div>
          </fieldset>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor={userInputId}
                className="block text-xs font-semibold text-[#111318] mb-1.5"
              >
                Username / ID Pegawai
              </label>
              <div className="relative">
                <UserIcon
                  className="w-4 h-4 text-[#525866] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id={userInputId}
                  type="text"
                  required
                  value={username}
                  aria-invalid={!!errorMsg}
                  aria-describedby={errorMsg ? errBoxId : undefined}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="cth: owner.pebymotor"
                  className={`w-full min-h-[44px] pl-10 pr-4 rounded-md border text-base sm:text-sm font-mono text-[#111318] focus:border-[#7C5A00] ${
                    errorMsg
                      ? "bg-[#FEF2F2] border-[#B42318]"
                      : "bg-white border-[#737A87]"
                  }`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={passInputId}
                className="block text-xs font-semibold text-[#111318] mb-1.5"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#525866] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id={passInputId}
                  type="password"
                  required
                  value={password}
                  aria-invalid={!!errorMsg}
                  aria-describedby={errorMsg ? errBoxId : undefined}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full min-h-[44px] pl-10 pr-4 rounded-md border text-base sm:text-sm text-[#111318] focus:border-[#7C5A00] ${
                    errorMsg
                      ? "bg-[#FEF2F2] border-[#B42318]"
                      : "bg-white border-[#737A87]"
                  }`}
                />
              </div>
            </div>

            {errorMsg && (
              <div
                id={errBoxId}
                role="alert"
                className="rounded-md bg-[#FEF2F2] border border-[#B42318] px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-[#912018]"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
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

          <div className="pt-4 border-t border-[#D8DCE3] space-y-2.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#525866]">
              Isi Cepat Akun Demo:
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

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
            <span className="text-[#525866]">
              Lupa kata sandi? Hubungi IT Pusat
            </span>
            <span className="font-mono font-semibold text-[#7C5A00]">
              SSO 4 Cabang Aktif
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
