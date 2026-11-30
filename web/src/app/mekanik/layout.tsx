"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, User, Wrench } from "lucide-react";

export default function MekanikLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const tabs = [
    { href: "/mekanik", label: "Antrean", icon: Wrench, exact: true },
    { href: "/mekanik/riwayat", label: "Riwayat Plat", icon: Clock, exact: false },
    { href: "/mekanik/profil", label: "Profil", icon: User, exact: false },
  ];

  return (
    <div className="min-h-[100dvh] bg-[#ECEEF2] flex justify-center">
      <div className="w-full max-w-md min-h-[100dvh] bg-[#F4F5F6] flex flex-col justify-between border-x border-[#D8DCE3]">
        <div className="flex-1 pb-[calc(4.75rem+env(safe-area-inset-bottom))]">
          {children}
        </div>

        <nav
          aria-label="Navigasi Mekanik"
          className="fixed bottom-0 w-full max-w-md bg-white border-t border-[#D8DCE3] pb-[env(safe-area-inset-bottom)] grid grid-cols-3 z-40"
        >
          {tabs.map((tb) => {
            const active = tb.exact
              ? pathname === tb.href
              : pathname.startsWith(tb.href);
            const Icon = tb.icon;
            return (
              <Link
                key={tb.href}
                href={tb.href}
                className={`flex flex-col items-center justify-center gap-1 min-h-16 text-[11px] font-semibold transition-colors duration-150 ${
                  active
                    ? "text-[#7C5A00] bg-[#FEF8E2]/60"
                    : "text-[#525866] hover:text-[#111318]"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tb.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
