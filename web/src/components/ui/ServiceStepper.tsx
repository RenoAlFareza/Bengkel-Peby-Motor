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
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                  isDone
                    ? "bg-[#16A34A] text-white"
                    : isActive
                    ? "bg-[#E5C13B] text-[#111318]"
                    : dark
                    ? "bg-[#21242B] text-[#9CA3AF] border border-[#2D313B]"
                    : "bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]"
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <div>
                <p
                  className={`text-sm font-semibold ${
                    isActive
                      ? "text-[#E5C13B]"
                      : dark
                      ? "text-[#F9FAFB]"
                      : "text-[#111318]"
                  }`}
                >
                  {st.label}
                </p>
                <p className="text-xs text-[#9CA3AF]">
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
      className={`rounded-xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 ${
        dark
          ? "bg-[#121317] border border-[#2D313B]"
          : "bg-[#F9FAFB] border border-[#E5E7EB]"
      }`}
    >
      {STAGES.map((st, idx) => {
        const isDone = idx < currentIdx || (idx === 4 && currentIdx === 4);
        const isActive = idx === currentIdx && !(idx === 4 && currentIdx === 4);
        return (
          <React.Fragment key={st.key}>
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  isDone
                    ? "bg-[#16A34A] text-white"
                    : isActive
                    ? "bg-[#E5C13B] text-[#111318]"
                    : dark
                    ? "bg-[#21242B] text-[#9CA3AF]"
                    : "bg-[#E5E7EB] text-[#6B7280]"
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <span
                className={`text-xs font-semibold whitespace-nowrap ${
                  isActive
                    ? dark
                      ? "text-[#E5C13B]"
                      : "text-[#856100]"
                    : isDone
                    ? dark
                      ? "text-[#D1D5DB]"
                      : "text-[#047857]"
                    : "text-[#6B7280]"
                }`}
              >
                {idx + 1}. {st.short}
              </span>
            </div>
            {idx < STAGES.length - 1 && (
              <div
                className={`hidden md:block h-0.5 flex-1 min-w-4 max-w-10 ${
                  idx < currentIdx
                    ? "bg-[#E5C13B]"
                    : dark
                    ? "bg-[#2D313B]"
                    : "bg-[#E5E7EB]"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
