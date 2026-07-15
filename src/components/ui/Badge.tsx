import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeStatus = "success" | "warning" | "danger" | "info" | "neutral";

const statusClasses: Record<BadgeStatus, string> = {
  success: "bg-success-bg/15 text-success",
  warning: "bg-warning-bg/15 text-warning",
  danger: "bg-danger-bg/15 text-danger",
  info: "bg-info-bg/15 text-info",
  neutral: "bg-hover-bg text-text-secondary",
};

export function Badge({
  status = "neutral",
  children,
  className,
}: {
  status?: BadgeStatus;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        statusClasses[status],
        className
      )}
    >
      {children}
    </span>
  );
}
