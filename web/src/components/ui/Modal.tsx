"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  borderAccent?: "gold" | "danger" | "success" | "dark";
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const BORDER_MAP = {
  gold: "border-[#E5C13B]",
  danger: "border-[#B42318]",
  success: "border-[#047857]",
  dark: "border-[#2D313B]",
};

export function Modal({
  open,
  onClose,
  eyebrow,
  title,
  subtitle,
  dark = false,
  borderAccent = "gold",
  maxWidthClass = "max-w-lg",
  children,
  footer,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} rounded-2xl border-[1.5px] ${
          BORDER_MAP[borderAccent]
        } ${
          dark ? "bg-[#17191E] text-[#F9FAFB]" : "bg-white text-[#111318]"
        } p-6 shadow-2xl max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            {eyebrow && (
              <p
                className={`text-[11px] font-bold uppercase tracking-wider mb-1 ${
                  borderAccent === "danger"
                    ? "text-[#B42318]"
                    : borderAccent === "success"
                    ? "text-[#047857]"
                    : dark
                    ? "text-[#E5C13B]"
                    : "text-[#856100]"
                }`}
              >
                {eyebrow}
              </p>
            )}
            <h3 className="font-heading text-xl font-bold">{title}</h3>
            {subtitle && (
              <p
                className={`text-xs mt-1 ${
                  dark ? "text-[#9CA3AF]" : "text-[#6B7280]"
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              dark
                ? "bg-[#21242B] border-[#2D313B] text-[#D1D5DB] hover:bg-[#2D313B]"
                : "bg-[#F9FAFB] border-[#E5E7EB] text-[#6B7280] hover:bg-[#F3F4F6]"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">{children}</div>

        {footer && <div className="mt-5 flex items-center gap-3">{footer}</div>}
      </div>
    </div>
  );
}
