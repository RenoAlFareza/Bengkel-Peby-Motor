import React from "react";

type Variant = "gold" | "dark" | "outline" | "danger" | "whatsapp" | "ghost";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  gold: "bg-[#E5C13B] text-[#111318] hover:bg-[#C9A227] active:bg-[#A88414] focus-visible:ring-2 focus-visible:ring-[#856100] disabled:bg-[#F3F4F6] disabled:text-[#9CA3AF]",
  dark: "bg-[#111318] text-white hover:bg-[#272B35] active:bg-[#0A0B0E] focus-visible:ring-2 focus-visible:ring-[#E5C13B] disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF]",
  outline:
    "bg-white text-[#111318] border border-[#D1D5DB] hover:bg-[#F9FAFB] active:bg-[#F3F4F6] focus-visible:ring-2 focus-visible:ring-[#E5C13B] disabled:bg-[#F9FAFB] disabled:text-[#D1D5DB]",
  danger:
    "bg-[#B42318] text-white hover:bg-[#912018] active:bg-[#7A1B14] focus-visible:ring-2 focus-visible:ring-[#FCA5A5] disabled:bg-[#FEE2E2] disabled:text-[#FCA5A5]",
  whatsapp:
    "bg-[#16A34A] text-white hover:bg-[#15803D] active:bg-[#166534] focus-visible:ring-2 focus-visible:ring-[#86EFAC] disabled:bg-[#DCFCE7] disabled:text-[#86EFAC]",
  ghost:
    "bg-transparent text-[#4B5563] hover:bg-[#F3F4F6] active:bg-[#E5E7EB] disabled:text-[#9CA3AF]",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "h-8 px-3 text-xs rounded-md",
  md: "h-10 px-4 text-sm rounded-lg",
  lg: "h-11 px-5 text-sm rounded-[10px]",
};

export function Button({
  variant = "gold",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed outline-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
