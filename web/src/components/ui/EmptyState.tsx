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
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div
        className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 ${
          dark ? "bg-[#21242B] text-[#9CA3AF]" : "bg-[#F3F4F6] text-[#6B7280]"
        }`}
      >
        {icon || <FileText className="w-6 h-6" />}
      </div>
      <h4
        className={`font-heading text-lg font-bold ${
          dark ? "text-[#F9FAFB]" : "text-[#111318]"
        }`}
      >
        {title}
      </h4>
      {description && (
        <p
          className={`text-sm mt-1.5 max-w-md ${
            dark ? "text-[#9CA3AF]" : "text-[#6B7280]"
          }`}
        >
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
