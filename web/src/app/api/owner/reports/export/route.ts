import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(["OWNER"]);
    if ("error" in auth) return auth.error;

    const type = req.nextUrl.searchParams.get("type") || "transactions";
    const wb = new ExcelJS.Workbook();
    wb.creator = "Bengkel Peby Motor Central";

    if (type === "stock") {
      const ws = wb.addWorksheet("Laporan Stok 4 Cabang");
      ws.addRow(["Kode SKU", "Nama Spare Part", "Kategori", "Cabang", "Sisa Stok", "Status", "Harga Jual"]);
      const stocks = await prisma.branchStock.findMany({
        where: { sparePart: { deletedAt: null } },
        include: { branch: true, sparePart: true },
        orderBy: [{ qty: "asc" }],
      });
      for (const s of stocks) {
        const status = s.qty === 0 ? "Stok Habis" : s.qty < s.minThreshold ? "Stok Menipis" : "Stok Aman";
        ws.addRow([s.sparePart.sku, s.sparePart.name, s.sparePart.category, s.branch.name, s.qty, status, s.sparePart.price]);
      }
    } else if (type === "services") {
      const ws = wb.addWorksheet("Laporan Servis 4 Cabang");
      ws.addRow(["No. Resi", "Cabang", "Customer", "Plat Nomor", "Tipe Motor", "Mekanik", "Status", "Total Biaya"]);
      const orders = await prisma.serviceOrder.findMany({
        include: { branch: true, motor: { include: { customer: true } }, mechanic: true },
        orderBy: { enteredAt: "desc" },
      });
      for (const o of orders) {
        ws.addRow([
          o.receiptNo,
          o.branch.name,
          o.motor.customer.name,
          o.motor.plateNumber,
          o.motor.vehicleType,
          o.mechanic?.fullName || "Menunggu Mekanik",
          o.status,
          o.totalCost,
        ]);
      }
    } else {
      const ws = wb.addWorksheet("Laporan Transaksi 4 Cabang");
      ws.addRow(["No. Nota", "Tanggal", "Cabang", "Customer", "Metode", "Grand Total"]);
      const txs = await prisma.posTransaction.findMany({
        include: { branch: true },
        orderBy: { createdAt: "desc" },
      });
      for (const t of txs) {
        ws.addRow([
          t.invoiceNo,
          t.createdAt.toISOString(),
          t.branch.name,
          t.customerName || "Pelanggan Umum",
          t.paymentMethod,
          t.grandTotal,
        ]);
      }
    }

    const buffer = await wb.xlsx.writeBuffer();
    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="pebymotor-laporan-${type}.xlsx"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
