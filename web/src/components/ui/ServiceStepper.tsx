import React from "react";
import { Check } from "lucide-react";
import type { ServiceStatus } from "@prisma/client";

const STAGES: Array<{ key: ServiceStatus; short: string; label: string }> = [
  { key: "ANTREAN", short: "Antrean", label: "1. Antrean Terdaftar" },
  { key: "INSPEKSI", short: "Inspeksi", label: "2. Inspeksi Mekanik" },
  { key: "DIKERJAKAN", short: "Dikerjakan", label: "3. Sedang Dikerjakan" },
  { key: "QC", short: "Quality Check", label: "4. Quality Check" },
  { key: "SIAP_DIAMBIL", short: "Siap Diambil", label: "5. Siap Diambil" },
];

export function ServiceStepper({
  currentStatus,
  orientation = "horizontal",
  dark = true,
  timestamps = {},
}: {
  currentStatus: ServiceStatus | string;
  orientation?: "horizontal" | "vertical";
  dark?: boolean;
  timestamps?: Partial<Record<ServiceStatus, string>>;
}) {
  const currentIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.key === currentStatus)
  );

  if (orientation === "vertical") {
    return (
      <div className="space-y-3.5">
        {STAGES.map((st, idx) => {
          const isDone = idx < currentIdx || (idx === 4 && currentIdx === 4);
          const isActive = idx === currentIdx && !(idx === 4 && currentIdx === 4);
          return (
            <div key={st.key} className="flex items-start gap-3">
              <div
                className={`w-7 h-7 rounded-md font-mono tabular-nums flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                  isDone
                    ? "bg-[#147236] text-white"
                    : isActive
                    ? "bg-[#E5C13B] text-[#101012]"
                    : dark
                    ? "bg-[#1E2026] text-[#9A9FA9] border border-[#646A76]"
                    : "bg-[#ECEEF2] text-[#525866] border border-[#737A87]"
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : idx + 1}
              </div>
              <div className="min-w-0">
                <p
                  className={`text-sm font-semibold ${
                    isActive
                      ? dark
                        ? "text-[#E5C13B]"
                        : "text-[#7C5A00]"
                      : dark
                      ? "text-[#F4F4F5]"
                      : "text-[#111318]"
                  }`}
                >
                  {st.label}
                </p>
                <p
                  className={`font-mono text-xs tabular-nums ${
                    dark ? "text-[#9A9FA9]" : "text-[#525866]"
                  }`}
                >
                  {timestamps[st.key]
                    ? timestamps[st.key]
                    : isActive
                    ? "Aktif Sekarang"
                    : isDone
                    ? "Selesai"
                    : "Menunggu"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`rounded-md px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 ${
        dark
          ? "bg-[#101012] border border-[#272A33]"
          : "bg-[#F4F5F6] border border-[#D8DCE3]"
      }`}
    >
      {STAGES.map((st, idx) => {
        const isDone = idx < currentIdx || (idx === 4 && currentIdx === 4);
        const isActive = idx === currentIdx && !(idx === 4 && currentIdx === 4);
        return (
          <React.Fragment key={st.key}>
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-md font-mono tabular-nums flex items-center justify-center text-xs font-bold shrink-0 ${
                  isDone
                    ? "bg-[#147236] text-white"
                    : isActive
                    ? "bg-[#E5C13B] text-[#101012]"
                    : dark
                    ? "bg-[#1E2026] text-[#9A9FA9] border border-[#646A76]"
                    : "bg-[#ECEEF2] text-[#525866] border border-[#737A87]"
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : idx + 1}
              </div>
              <span
                className={`text-xs font-semibold tabular-nums whitespace-nowrap ${
                  isActive
                    ? dark
                      ? "text-[#E5C13B]"
                      : "text-[#7C5A00]"
                    : isDone
                    ? dark
                      ? "text-[#F4F4F5]"
                      : "text-[#14532D]"
                    : dark
                    ? "text-[#9A9FA9]"
                    : "text-[#525866]"
                }`}
              >
                {idx + 1}. {st.short}
              </span>
            </div>
            {idx < STAGES.length - 1 && (
              <div
                className={`hidden md:block h-px flex-1 min-w-4 max-w-10 ${
                  idx < currentIdx
                    ? "bg-[#E5C13B]"
                    : dark
                    ? "bg-[#272A33]"
                    : "bg-[#D8DCE3]"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
