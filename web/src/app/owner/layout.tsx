"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FileText, Package, Wrench } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface LowStockAlertItem {
  id: string;
  branchCode: string;
  branchName: string;
  sku: string;
  name: string;
  qty: number;
}

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [alertOpen, setAlertOpen] = useState(false);
  const [alerts, setAlerts] = useState<LowStockAlertItem[]>([]);

  useEffect(() => {
    fetch("/api/owner/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.lowStocks) setAlerts(d.lowStocks);
      })
      .catch(() => {});
  }, [pathname]);

  const crumbMap: Record<string, string> = {
    "/owner": "Owner Portal / Dashboard Operasional",
    "/owner/laporan/transaksi": "Owner Portal / Laporan Transaksi",
    "/owner/laporan/stok": "Owner Portal / Laporan Stok",
    "/owner/laporan/servis": "Owner Portal / Laporan Servis",
  };

  return (
    <PortalShell
      portalTitle="OWNER PORTAL • PUSAT"
      breadcrumb={crumbMap[pathname] || "Owner Portal"}
      userName="Peby (Owner)"
      userSub="Akses 4 Cabang Jabodetabek"
      alertCount={alerts.length}
      onAlertClick={() => setAlertOpen(true)}
      navItems={[
        {
          href: "/owner",
          label: "Dashboard Operasional",
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          href: "/owner/laporan/transaksi",
          label: "Laporan Transaksi",
          icon: <FileText className="w-4 h-4" />,
        },
        {
          href: "/owner/laporan/stok",
          label: "Laporan Stok",
          icon: <Package className="w-4 h-4" />,
        },
        {
          href: "/owner/laporan/servis",
          label: "Laporan Servis",
          icon: <Wrench className="w-4 h-4" />,
        },
      ]}
    >
      {children}

      <Modal
        open={alertOpen}
        onClose={() => setAlertOpen(false)}
        eyebrow="NOTIFIKASI STOK MENIPIS & HABIS"
        title={`${alerts.length} SKU Membutuhkan Restock`}
        borderAccent="danger"
      >
        <div className="space-y-2.5 max-h-80 overflow-y-auto">
          {alerts.map((al) => (
            <div
              key={al.id}
              className={`rounded-lg p-3 border ${
                al.qty === 0
                  ? "bg-[#FEF2F2] border-[#FECACA]"
                  : "bg-[#FDF8E6] border-[#FDE68A]"
              }`}
            >
              <p className="text-xs font-semibold text-[#111318]">
                {al.branchName} • {al.name} ({al.sku})
              </p>
              <p
                className={`text-xs font-bold mt-0.5 ${
                  al.qty === 0 ? "text-[#B42318]" : "text-[#92400E]"
                }`}
              >
                Sisa stok: {al.qty} unit {al.qty === 0 ? "(Habis)" : "(Menipis < 5)"}
              </p>
            </div>
          ))}
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="outline" onClick={() => setAlertOpen(false)}>
            Tutup
          </Button>
          <Button
            variant="gold"
            fullWidth
            onClick={() => {
              setAlertOpen(false);
              router.push("/owner/laporan/stok?status=MENIPIS");
            }}
          >
            Buka Laporan Stok →
          </Button>
        </div>
      </Modal>
    </PortalShell>
  );
}
