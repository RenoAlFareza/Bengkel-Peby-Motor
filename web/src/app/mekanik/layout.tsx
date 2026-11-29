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
    <div className="min-h-screen bg-[#E5E7EB] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-[#F4F5F7] flex flex-col justify-between shadow-2xl">
        <div className="flex-1 pb-20">{children}</div>

        {/* Sticky Bottom Navigation */}
        <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-[#E5E7EB] h-16 grid grid-cols-3 z-40">
          {tabs.map((tb) => {
            const active = tb.exact
              ? pathname === tb.href
              : pathname.startsWith(tb.href);
            const Icon = tb.icon;
            return (
              <Link
                key={tb.href}
                href={tb.href}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
                  active ? "text-[#856100]" : "text-[#6B7280]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tb.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
