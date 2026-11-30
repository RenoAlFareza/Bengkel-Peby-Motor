import React from "react";

type Variant = "gold" | "dark" | "outline" | "danger" | "whatsapp" | "ghost";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  gold: "bg-[#E5C13B] text-[#101012] hover:bg-[#CFA924] active:bg-[#B89217] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C5A00] disabled:bg-[#E4E6EC] disabled:text-[#6B7280]",
  dark: "bg-[#16171B] text-[#F4F4F5] hover:bg-[#24262E] active:bg-[#101012] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C13B] disabled:bg-[#E4E6EC] disabled:text-[#6B7280]",
  outline:
    "bg-white text-[#111318] border border-[#737A87] hover:bg-[#F4F5F6] active:bg-[#ECEEF2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C5A00] disabled:bg-[#F4F5F6] disabled:text-[#737A87]",
  danger:
    "bg-[#B42318] text-white hover:bg-[#912018] active:bg-[#7A1B14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B42318] disabled:bg-[#FEE2E2] disabled:text-[#912018]",
  whatsapp:
    "bg-[#147236] text-white hover:bg-[#115E2D] active:bg-[#0D4A23] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C13B] disabled:bg-[#DCFCE7] disabled:text-[#147236]",
  ghost:
    "bg-transparent text-[#374151] hover:bg-[#ECEEF2] active:bg-[#D8DCE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C5A00] disabled:text-[#737A87]",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "min-h-[44px] sm:min-h-9 px-3.5 text-xs rounded-md",
  md: "min-h-[44px] sm:min-h-10 px-4 text-sm rounded-md",
  lg: "min-h-[44px] px-5 text-sm rounded-md",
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
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-px cursor-pointer disabled:cursor-not-allowed disabled:active:translate-y-0 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
