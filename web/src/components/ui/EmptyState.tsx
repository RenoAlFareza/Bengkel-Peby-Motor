import React from "react";
import { FileText } from "lucide-react";

export function EmptyState({
  title,
  description,
  icon,
  action,
  dark = false,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div
        className={`w-12 h-12 rounded-md border flex items-center justify-center mb-3 ${
          dark
            ? "bg-[#1E2026] border-[#646A76] text-[#9A9FA9]"
            : "bg-[#F4F5F6] border-[#D8DCE3] text-[#525866]"
        }`}
      >
        {icon || <FileText className="w-5 h-5" aria-hidden="true" />}
      </div>
      <h4
        className={`font-heading text-lg font-bold ${
          dark ? "text-[#F4F4F5]" : "text-[#111318]"
        }`}
      >
        {title}
      </h4>
      {description && (
        <p
          className={`text-sm mt-1.5 max-w-md prose-measure ${
            dark ? "text-[#B8BCC6]" : "text-[#525866]"
          }`}
        >
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
