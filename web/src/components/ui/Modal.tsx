"use client";

import React, { useEffect, useId, useRef } from "react";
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
  success: "border-[#147236]",
  dark: "border-[#646A76]",
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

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
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const dialogEl = dialogRef.current;
    const focusFirst = () => {
      if (!dialogEl) return;
      const focusables = dialogEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        dialogEl.focus();
      }
    };

    const frame = window.requestAnimationFrame(focusFirst);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogEl) {
        const focusables = Array.from(
          dialogEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`w-full ${maxWidthClass} rounded-lg border ${
          BORDER_MAP[borderAccent]
        } ${
          dark ? "bg-[#16171B] text-[#F4F4F5]" : "bg-white text-[#111318]"
        } p-5 sm:p-6 shadow-xl max-h-[90dvh] overflow-y-auto focus-visible:outline-2 focus-visible:outline-[#E5C13B]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-current/12">
          <div className="min-w-0">
            {eyebrow && (
              <p
                className={`font-mono text-[11px] font-semibold uppercase tracking-[0.08em] mb-1 ${
                  borderAccent === "danger"
                    ? "text-[#B42318]"
                    : borderAccent === "success"
                    ? "text-[#147236]"
                    : dark
                    ? "text-[#E5C13B]"
                    : "text-[#7C5A00]"
                }`}
              >
                {eyebrow}
              </p>
            )}
            <h3 id={titleId} className="font-heading text-xl font-bold leading-tight">
              {title}
            </h3>
            {subtitle && (
              <p
                className={`text-xs mt-1 ${
                  dark ? "text-[#9A9FA9]" : "text-[#525866]"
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
            className={`min-h-[44px] min-w-[44px] -mt-1 -mr-1 rounded-md border flex items-center justify-center shrink-0 transition-[background-color,border-color,color] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
              dark
                ? "bg-[#1E2026] border-[#646A76] text-[#F4F4F5] hover:bg-[#272A33] focus-visible:outline-[#E5C13B]"
                : "bg-[#F4F5F6] border-[#737A87] text-[#111318] hover:bg-[#ECEEF2] focus-visible:outline-[#7C5A00]"
            }`}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4">{children}</div>

        {footer && <div className="mt-5 flex items-center gap-3">{footer}</div>}
      </div>
    </div>
  );
}
