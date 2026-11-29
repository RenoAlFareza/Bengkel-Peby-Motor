"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Globe,
  LogOut,
  Menu,
  Search,
  X,
} from "lucide-react";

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
    <div className="h-full flex flex-col justify-between bg-[#121317] text-white w-64 p-4">
      <div className="space-y-6">
        <div>
          <Link href="/" className="block mb-3">
            <img
              src="/assets/brand/logo-central.webp"
              alt="Peby Motor Central"
              className="h-14 w-auto object-contain rounded"
            />
          </Link>
          <p className="text-[10px] font-bold tracking-wider uppercase text-[#9CA3AF]">
            {portalTitle}
          </p>
        </div>

        <nav className="space-y-1.5">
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
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#E5C13B] text-[#111318]"
                    : "text-[#9CA3AF] hover:text-white hover:bg-[#1E2028]"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      active
                        ? "bg-[#111318] text-[#E5C13B]"
                        : "bg-[#E5C13B] text-[#111318]"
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

      <div className="space-y-3 pt-4 border-t border-[#2D313B]">
        <div className="rounded-xl bg-[#17191E] border border-[#2D313B] p-3">
          <p className="text-sm font-bold text-white truncate">{userName}</p>
          <p className="text-xs text-[#9CA3AF] truncate">{userSub}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#17191E] border border-[#2D313B] text-xs font-semibold text-[#D1D5DB] hover:border-[#E5C13B] hover:text-white cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-[#E5C13B]" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111318] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden no-print"
          onClick={() => setMobileOpen(false)}
        >
          <div className="relative h-full w-64" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded bg-[#21242B] text-white"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#E5E7EB] px-4 sm:px-7 h-16 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E5E7EB] text-[#111318]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs sm:text-sm font-medium text-[#6B7280] truncate">
              {breadcrumb}
            </span>
            {statusPill && (
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-[#ECFDF5] text-[#047857] text-xs font-semibold">
                {statusPill}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 h-9 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] text-xs text-[#6B7280] w-52">
              <Search className="w-3.5 h-3.5" />
              <span>Cari nota, resi, SKU...</span>
            </div>

            {typeof alertCount === "number" && (
              <button
                type="button"
                onClick={onAlertClick}
                className="inline-flex items-center gap-2 px-3 h-9 rounded-lg bg-[#FDF8E6] border border-[#E5C13B] text-xs font-bold text-[#856100] cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Alert Stok</span>
                <span className="px-1.5 py-0.5 rounded-full bg-[#B42318] text-white text-[10px]">
                  {alertCount}
                </span>
              </button>
            )}

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-white border border-[#E5E7EB] text-xs font-semibold text-[#111318] hover:bg-[#F9FAFB]"
            >
              <Globe className="w-3.5 h-3.5 text-[#6B7280]" />
              <span className="hidden sm:inline">Website Publik</span>
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-7 flex-1">{children}</main>
      </div>
    </div>
  );
}
