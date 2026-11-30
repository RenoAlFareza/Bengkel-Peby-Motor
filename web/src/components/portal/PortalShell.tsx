"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Globe, LogOut, Menu, X } from "lucide-react";

export interface PortalNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export function PortalShell({
  portalTitle,
  breadcrumb,
  navItems,
  userName,
  userSub,
  statusPill,
  alertCount,
  onAlertClick,
  children,
}: {
  portalTitle: string;
  breadcrumb: string;
  navItems: PortalNavItem[];
  userName: string;
  userSub: string;
  statusPill?: string;
  alertCount?: number;
  onAlertClick?: () => void;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-[#101012] text-[#F4F4F5] w-64 p-4 border-r border-[#272A33]">
      <div className="space-y-6">
        <div className="pb-4 border-b border-[#272A33]">
          <Link
            href="/"
            className="inline-block mb-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C13B]"
          >
            <img
              src="/assets/brand/logo-central.webp"
              alt="Peby Motor Central"
              width={140}
              height={56}
              className="h-12 w-auto object-contain rounded"
            />
          </Link>
          <p className="font-mono text-[10px] font-semibold tracking-[0.08em] uppercase text-[#9A9FA9]">
            {portalTitle}
          </p>
        </div>

        <nav aria-label={portalTitle} className="space-y-1">
          {navItems.map((item) => {
            const active =
              item.href === "/owner"
                ? pathname === "/owner"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between min-h-[44px] px-3 py-2 rounded-md text-sm font-semibold transition-[background-color,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C13B] ${
                  active
                    ? "bg-[#E5C13B] text-[#101012]"
                    : "text-[#B8BCC6] hover:text-[#F4F4F5] hover:bg-[#1E2026]"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span
                    className={`min-w-5 h-5 px-1.5 rounded-sm font-mono text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0 ${
                      active
                        ? "bg-[#101012] text-[#E5C13B]"
                        : "bg-[#E5C13B] text-[#101012]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#272A33]">
        <div className="rounded-md bg-[#16171B] border border-[#272A33] p-3">
          <p className="text-sm font-bold text-[#F4F4F5] truncate">{userName}</p>
          <p className="font-mono text-xs text-[#9A9FA9] truncate">{userSub}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2 rounded-md bg-[#16171B] border border-[#646A76] text-xs font-semibold text-[#F4F4F5] hover:border-[#E5C13B] hover:bg-[#1E2026] transition-[background-color,border-color] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C13B]"
        >
          <LogOut className="w-4 h-4 text-[#E5C13B]" aria-hidden="true" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#F4F5F6] text-[#111318] flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-[100dvh] no-print">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 lg:hidden no-print"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="relative h-[100dvh] w-64"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu sidebar"
              className="absolute top-3 right-3 min-h-[44px] min-w-[44px] rounded-md bg-[#1E2026] border border-[#646A76] text-[#F4F4F5] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C13B]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#D8DCE3] px-4 sm:px-7 min-h-16 flex items-center justify-between gap-3 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi portal"
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-md border border-[#737A87] text-[#111318] flex items-center justify-center hover:bg-[#ECEEF2] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C5A00]"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="font-mono text-xs sm:text-[13px] font-medium text-[#525866] truncate">
              {breadcrumb}
            </span>
            {statusPill && (
              <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-sm bg-[#ECFDF5] border border-[#147236]/40 text-[#14532D] font-mono text-[11px] font-semibold shrink-0">
                {statusPill}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {typeof alertCount === "number" && (
              <button
                type="button"
                onClick={onAlertClick}
                className="inline-flex items-center gap-2 px-3 min-h-[44px] sm:min-h-9 rounded-md bg-[#FEF8E2] border border-[#D9B126] text-xs font-bold text-[#7C5A00] hover:bg-[#FDF1C2] transition-[background-color] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C5A00]"
              >
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Alert Stok</span>
                <span className="px-1.5 py-0.5 rounded-sm bg-[#B42318] text-white font-mono text-[10px] tabular-nums">
                  {alertCount}
                </span>
              </button>
            )}

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-9 rounded-md bg-white border border-[#737A87] text-xs font-semibold text-[#111318] hover:bg-[#F4F5F6] transition-[background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C5A00]"
            >
              <Globe className="w-3.5 h-3.5 text-[#525866]" aria-hidden="true" />
              <span className="hidden sm:inline">Website Publik</span>
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-7 flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
