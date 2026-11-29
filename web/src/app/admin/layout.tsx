"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  DollarSign,
  Layers,
  Package,
  ShoppingCart,
  Wrench,
} from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [userName, setUserName] = useState("Nadia (Admin Depok)");
  const [userSub, setUserSub] = useState("ID: ADM-DPK-01 • Shift Pagi");
  const [branchPill, setBranchPill] = useState(
    "● Cabang 1 Depok • Buka 08.00–18.00"
  );
  const [queueBadge, setQueueBadge] = useState<number>(4);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          setUserName(d.user.fullName);
          setUserSub(`${d.user.employeeCode} • ${d.user.shiftLabel}`);
          if (d.user.branch) {
            setBranchPill(
              `● ${d.user.branch.name} • Buka ${d.user.branch.openHours}`
            );
          }
        }
      })
      .catch(() => {});

    fetch("/api/services")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.orders)) {
          const active = d.orders.filter(
            (o: { status: string }) => o.status !== "SIAP_DIAMBIL"
          ).length;
          setQueueBadge(active);
        }
      })
      .catch(() => {});
  }, [pathname]);

  const crumbMap: Record<string, string> = {
    "/admin/master": "Admin Cabang / Master Spare Part",
    "/admin/stok": "Admin Cabang / Kelola Stok Cabang",
    "/admin/harga": "Admin Cabang / Kelola Harga & Riwayat",
    "/admin/kasir": "Admin Cabang / Kasir POS Penjualan",
    "/admin/servis": "Admin Cabang / Manajemen Servis",
  };

  return (
    <PortalShell
      portalTitle="ADMIN • OPERASIONAL CABANG"
      breadcrumb={crumbMap[pathname] || "Admin Cabang"}
      statusPill={branchPill}
      userName={userName}
      userSub={userSub}
      navItems={[
        {
          href: "/admin/master",
          label: "Master Spare Part",
          icon: <Layers className="w-4 h-4" />,
        },
        {
          href: "/admin/stok",
          label: "Kelola Stok",
          icon: <Package className="w-4 h-4" />,
        },
        {
          href: "/admin/harga",
          label: "Kelola Harga & Riwayat",
          icon: <DollarSign className="w-4 h-4" />,
        },
        {
          href: "/admin/kasir",
          label: "Kasir POS Penjualan",
          icon: <ShoppingCart className="w-4 h-4" />,
        },
        {
          href: "/admin/servis",
          label: "Manajemen Servis",
          icon: <Wrench className="w-4 h-4" />,
          badge: queueBadge,
        },
      ]}
    >
      {children}
    </PortalShell>
  );
}
