export function formatRupiah(amount: number): string {
  return "Rp " + Math.round(amount).toLocaleString("id-ID");
}

export function formatShortIdr(amount: number): string {
  if (amount >= 1_000_000) {
    return "Rp " + (amount / 1_000_000).toFixed(1).replace(".", ",") + "jt";
  }
  if (amount >= 1_000) {
    return "Rp " + Math.round(amount / 1_000) + "rb";
  }
  return formatRupiah(amount);
}

export function formatDateId(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTimeId(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return (
    d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) +
    ", " +
    d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }) +
    " WIB"
  );
}

export function normalizePlate(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ");
}

/**
 * Indonesian vehicle plate format: e.g., "B 4821 KXY", "D 1234 AB", "F1234AA"
 * Requires min 5 chars (excluding spaces) and both letters + digits.
 */
export function isValidIndonesianPlate(raw: string): boolean {
  const clean = normalizePlate(raw).replace(/\s/g, "");
  if (clean.length < 4 || clean.length > 10) return false;
  return /^[A-Z]{1,2}\d{1,4}[A-Z]{1,3}$/.test(clean);
}
