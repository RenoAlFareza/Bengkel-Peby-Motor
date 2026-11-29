export function getDemoWhatsAppNumber(): string {
  return (
    process.env.NEXT_PUBLIC_DEMO_WHATSAPP_NUMBER || "6281234567890"
  ).replace(/[^\d]/g, "");
}

export function buildWhatsAppLink(message: string, phoneOverride?: string): string {
  const num = (phoneOverride || getDemoWhatsAppNumber()).replace(/[^\d]/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export function buildBookingMessage(params: {
  branchName: string;
  vehicleCategory: "Motor & CVT" | "Bengkel Mobil";
  serviceName: string;
  plateNumber: string;
  schedule: string;
}): string {
  return [
    `Halo Admin *${params.branchName}*,`,
    `Saya ingin booking jadwal bengkel melalui website Peby Motor Central:`,
    `• Jenis: ${params.vehicleCategory}`,
    `• Layanan / Pemasangan: ${params.serviceName}`,
    `• Plat Nomor: ${params.plateNumber || "-"}`,
    `• Rencana Kunjungan: ${params.schedule || "Secepatnya"}`,
    ``,
    `Mohon konfirmasi antreannya ya. Terima kasih! #TuntasBerkualitas`,
  ].join("\n");
}

export function buildReceiptShareMessage(params: {
  receiptNo: string;
  customerName: string;
  plateNumber: string;
  vehicleType: string;
  branchName: string;
  trackingUrl: string;
}): string {
  return [
    `Halo Kak *${params.customerName}*,`,
    `Kendaraan *${params.vehicleType}* (${params.plateNumber}) telah terdaftar di *${params.branchName}*.`,
    `Nomor Resi: *${params.receiptNo}*`,
    ``,
    `Pantau progres servis 5 tahap secara real-time di tautan berikut:`,
    params.trackingUrl,
    ``,
    `Terima kasih telah mempercayakan kendaraan di Peby Motor Central!`,
  ].join("\n");
}
